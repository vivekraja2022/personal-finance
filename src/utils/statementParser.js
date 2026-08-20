import { categorizeExpense, isLikelySalary, isLikelyTransfer } from '../data/categoryKeywords'

// Matches a leading date like "8/14", "08/14/26" or "08/14/2026" at the start of a line.
const DATE_RE = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s+/
// A single dollar amount token, e.g. "1,234.56", "4200.00", "-45.00", "(45.00)" or "45.00-"
const AMOUNT_TOKEN_RE = /-?\(?\$?-?\d+(?:,\d{3})*\.\d{2}\)?-?/
// Matches a run of 1-3 whitespace-separated amount tokens trailing the line — statements
// often print "... Amount Balance" or "... Debit Credit Balance" as the final columns.
const TRAILING_AMOUNTS_RE = new RegExp(`(?:\\s+${AMOUNT_TOKEN_RE.source}){1,3}\\s*$`)

function parseAmount(raw) {
  const negative = /^\(|-\)?$|^-/.test(raw)
  const numeric = Number(raw.replace(/[^0-9.]/g, ''))
  if (!Number.isFinite(numeric)) return null
  return { amount: numeric, negative }
}

// Splits the trailing numeric columns off a line. Most bank statement rows end in
// "Amount  Balance" (a running total) — the last number is the balance, not the
// transaction amount, so when 2+ trailing numbers are present we take the one
// before the last rather than the last.
function extractAmountColumn(line) {
  const match = line.match(TRAILING_AMOUNTS_RE)
  if (!match) return null
  const tokens = match[0].match(new RegExp(AMOUNT_TOKEN_RE.source, 'g')) || []
  if (tokens.length === 0) return null
  const description = line.slice(0, line.length - match[0].length).trim()
  const amountToken = tokens.length >= 2 ? tokens[tokens.length - 2] : tokens[0]
  return { description, amountToken }
}

function pad2(n) {
  return String(n).padStart(2, '0')
}

function resolveDate(month, day, rawYear, statementYear, statementMonth) {
  let year
  if (rawYear) {
    year = rawYear.length === 2 ? 2000 + Number(rawYear) : Number(rawYear)
  } else {
    year = statementYear
    // Statements often list a few trailing/leading days from the adjacent month.
    if (statementMonth === 1 && month === 12) year = statementYear - 1
    else if (statementMonth === 12 && month === 1) year = statementYear + 1
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return `${year}-${pad2(month)}-${pad2(day)}`
}

// statementType: 'credit' | 'bank'. Determines the default sign interpretation:
//  - credit card: unsigned amounts are charges (expenses); negative/paren amounts are
//    payments or credits (defaulted to excluded so they aren't double-counted).
//  - bank account: unsigned amounts are deposits (income); negative/paren amounts are
//    withdrawals/debits (expenses).
export function parseTransactions(lines, { statementType, statementMonth, statementYear, sourceName }) {
  const transactions = []

  lines.forEach((line, idx) => {
    const dateMatch = line.match(DATE_RE)
    if (!dateMatch) return
    const rest = line.slice(dateMatch[0].length)
    const extracted = extractAmountColumn(rest)
    if (!extracted) return

    const { description, amountToken } = extracted
    if (!description || /^\d+$/.test(description)) return

    const parsedAmount = parseAmount(amountToken)
    if (!parsedAmount || parsedAmount.amount === 0) return

    const date = resolveDate(
      Number(dateMatch[1]),
      Number(dateMatch[2]),
      dateMatch[3],
      statementYear,
      statementMonth
    )
    if (!date) return

    const { amount, negative } = parsedAmount

    let type
    let category
    if (isLikelyTransfer(description)) {
      type = 'exclude'
      category = null
    } else if (statementType === 'credit') {
      type = negative ? 'exclude' : 'expense'
      category = negative ? null : categorizeExpense(description)
    } else {
      type = negative ? 'expense' : 'income'
      category = negative ? categorizeExpense(description) : isLikelySalary(description) ? 'salary' : 'otherIncome'
    }

    transactions.push({
      id: `${sourceName}-${idx}-${date}-${amount}`,
      date,
      month: date.slice(0, 7),
      description,
      amount,
      type,
      category,
      source: sourceName,
    })
  })

  return transactions
}

export function groupTransactionsByMonth(transactions) {
  const groups = new Map()
  for (const tx of transactions) {
    if (!groups.has(tx.month)) groups.set(tx.month, [])
    groups.get(tx.month).push(tx)
  }
  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, txs]) => ({ month, transactions: txs.sort((a, b) => a.date.localeCompare(b.date)) }))
}

// Reduces a flat transaction list (post-review, with any manual edits applied) into
// per-month deltas ready to merge into the finance records.
export function computeMonthlyDeltas(transactions) {
  const deltas = {}
  for (const tx of transactions) {
    if (tx.type === 'exclude') continue
    if (!deltas[tx.month]) {
      deltas[tx.month] = { expenses: {}, salary: 0, otherIncome: 0 }
    }
    const delta = deltas[tx.month]
    if (tx.type === 'expense') {
      delta.expenses[tx.category] = (delta.expenses[tx.category] || 0) + tx.amount
    } else if (tx.type === 'income') {
      if (tx.category === 'salary') delta.salary += tx.amount
      else delta.otherIncome += tx.amount
    }
  }
  return deltas
}
