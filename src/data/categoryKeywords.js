// Keyword heuristics used to auto-categorize imported statement transactions.
// Matching is case-insensitive substring matching against the transaction description.
export const EXPENSE_KEYWORDS = {
  housing: ['rent', 'mortgage', 'landlord', 'apartments', 'property mgmt', 'realty', 'hoa fee'],
  utilities: [
    'electric', 'power co', 'water dept', 'gas company', 'comcast', 'xfinity', 'verizon',
    'at&t', 'att*', 'internet', 'utility', 'pg&e', 'con edison', 'spectrum', 't-mobile', 'utilities',
  ],
  groceries: [
    'grocery', 'supermarket', 'whole foods', 'trader joe', 'safeway', 'kroger', 'costco wholesale',
    'aldi', 'publix', 'wegmans', 'sprouts', 'stop & shop', 'food lion', 'h-e-b',
  ],
  transportation: [
    'uber', 'lyft', 'shell oil', 'chevron', 'exxon', 'gas station', 'parking', 'transit',
    'metro', 'dmv', 'auto repair', 'car wash', 'valero', 'bp#', '76 gas', 'toll',
  ],
  insurance: ['insurance', 'geico', 'progressive', 'allstate', 'state farm', 'metlife', 'liberty mutual'],
  healthcare: [
    'pharmacy', 'cvs', 'walgreens', 'medical', 'dental', 'clinic', 'hospital', 'doctor',
    'health', 'urgent care', 'optometry', 'rite aid',
  ],
  dining: [
    'restaurant', 'starbucks', 'mcdonald', 'chipotle', 'doordash', 'grubhub', 'uber eats',
    'netflix', 'spotify', 'hulu', 'disney+', 'bar & grill', 'cafe', 'pizza', 'cinema',
    'coffee', 'brewing', 'bistro', 'diner',
  ],
  shopping: [
    'amazon', 'amzn', 'target', 'best buy', 'ebay', 'macy', 'nike', 'apple.com/bill',
    'nordstrom', 'ikea', 'walmart', 'etsy', 'home depot', 'lowes', 'tj maxx',
  ],
  travel: [
    'airlines', 'airway', 'delta air', 'united air', 'southwest', 'hotel', 'marriott',
    'hilton', 'airbnb', 'expedia', 'booking.com', 'rental car', 'hertz', 'avis', 'jetblue',
  ],
  education: ['tuition', 'university', 'college', 'school', 'coursera', 'udemy', 'edx'],
  creditCardPayment: [
    'credit card payment', 'credit card pmt', 'card payment', 'cc payment', 'cc pmt',
    'amex payment', 'visa payment', 'discover payment', 'capital one payment', 'chase card payment',
    'citi card payment', 'card pymt',
  ],
  loanPayment: [
    'loan payment', 'loan pymt', 'loan pmt', 'student loan', 'auto loan', 'car loan',
    'mortgage payment', 'personal loan', 'sallie mae', 'navient', 'nelnet',
  ],
}

export const INCOME_KEYWORDS = {
  salary: ['payroll', 'direct dep', 'salary', 'ext dividend', 'gusto pay', 'adp payroll', 'paychex'],
}

// Genuine internal transfers between the user's own accounts, and the "payment
// received/thank you" lines that appear on a credit card's OWN statement when a bill
// is paid (a credit against the balance, not new spend). Deliberately narrow: broader
// terms like "autopay" or "online payment" are left uncategorized as expenses so
// automated credit card / loan payments land in Credit Card Payment or Loan Payment
// instead of being silently excluded.
export const TRANSFER_KEYWORDS = [
  'payment thank you', 'payment received', 'pymt rec', 'transfer to', 'transfer from', 'internal transfer',
]

export function categorizeExpense(description) {
  const text = description.toLowerCase()
  for (const [category, keywords] of Object.entries(EXPENSE_KEYWORDS)) {
    if (keywords.some((kw) => text.includes(kw))) return category
  }
  return 'other'
}

export function isLikelyTransfer(description) {
  const text = description.toLowerCase()
  return TRANSFER_KEYWORDS.some((kw) => text.includes(kw))
}

export function isLikelySalary(description) {
  const text = description.toLowerCase()
  return INCOME_KEYWORDS.salary.some((kw) => text.includes(kw))
}
