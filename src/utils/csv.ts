export interface CsvColumn<T> {
  key: string
  title: string
  value: (row: T) => string | number
}

function escapeCell(input: string | number): string {
  let text = input === null || input === undefined ? '' : String(input)
  // Prevent spreadsheet formula injection when the exported file is opened in Excel.
  if (/^[=+\-@]/.test(text)) text = "'" + text
  if (/[",\r\n]/.test(text)) text = '"' + text.replace(/"/g, '""') + '"'
  return text
}

export function toCsv<T>(columns: CsvColumn<T>[], rows: T[]): string {
  const header = columns.map(c => escapeCell(c.title)).join(',')
  const body = rows.map(row => columns.map(c => escapeCell(c.value(row))).join(','))
  return '\uFEFF' + [header, ...body].join('\r\n')
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
