const formatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatDatePtBr(date: string) {
  return formatter.format(new Date(date))
}
