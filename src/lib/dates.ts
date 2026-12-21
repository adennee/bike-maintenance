// These are calendar dates. Ignore the time added by the database driver.
export const calendarDate = (value: string | null): string => {
  const day = value?.split('T', 1)[0]
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return ''
  const date = new Date(day)
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(day) ? day : ''
}

export const formatMaintenanceDate = (
  value: string | null,
  month: 'short' | 'long' = 'short',
): string => {
  const day = calendarDate(value)
  if (!day) return '—'
  return new Date(day).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month,
    day: 'numeric',
    year: 'numeric',
  })
}

export const localToday = (): string => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
