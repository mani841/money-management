export interface Column<T> {
  header: string
  value: (row: T) => string | number | null | undefined
}

function escapeCell(v: string | number | null | undefined): string {
  if (v === null || v === undefined) return ''
  let s = String(v)
  // Stop spreadsheet apps from treating text as a formula (CSV injection).
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d/.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv<T>(rows: T[], columns: Column<T>[]): string {
  const lines = [columns.map((c) => escapeCell(c.header)).join(',')]
  for (const r of rows) lines.push(columns.map((c) => escapeCell(c.value(r))).join(','))
  return lines.join('\r\n')
}

export function downloadText(filename: string, text: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function downloadCsv<T>(filename: string, rows: T[], columns: Column<T>[]) {
  // BOM so Excel opens UTF-8 correctly
  downloadText(filename, '\ufeff' + toCsv(rows, columns))
}

export const round2 = (n: number) => Math.round(n * 100) / 100
