import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

// Reconstructs visual text lines from a PDF's positioned text items, since raw
// getTextContent() order can interleave columns. Items are bucketed by rounded
// y-position (a row) then sorted left-to-right by x-position within that row.
export async function extractPdfLines(file) {
  const buffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise
  const lines = []

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const content = await page.getTextContent()

    const rows = new Map()
    for (const item of content.items) {
      if (!item.str || !item.str.trim()) continue
      const y = Math.round(item.transform[5] / 2) * 2
      if (!rows.has(y)) rows.set(y, [])
      rows.get(y).push(item)
    }

    const sortedY = Array.from(rows.keys()).sort((a, b) => b - a)
    for (const y of sortedY) {
      const items = rows.get(y).sort((a, b) => a.transform[4] - b.transform[4])
      const text = items
        .map((i) => i.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
      if (text) lines.push(text)
    }
  }

  return lines
}
