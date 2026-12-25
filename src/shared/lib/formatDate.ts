const formatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

export const formatDate = (iso?: string | null) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}(T|$)/.test(iso)) return '—'

  const date = new Date(iso)
  // Date может нормализовать несуществующий день, например 30 февраля.
  const day = iso.slice(0, 10)
  if (Number.isNaN(date.getTime()) || new Date(day).toISOString().slice(0, 10) !== day) {
    return '—'
  }

  return formatter.format(date)
}
