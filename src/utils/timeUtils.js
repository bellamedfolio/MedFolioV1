export function parseTimeToMinutes(timeString) {
  if (!timeString) return null
  const parts = timeString.split(':')
  if (parts.length !== 2) return null

  const [hourString, minuteString] = parts
  const hour = Number.parseInt(hourString, 10)
  const minute = Number.parseInt(minuteString, 10)

  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return null
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null

  return hour * 60 + minute
}

export function calculateVisitLength(startTime, leavingTime) {
  const startMinutes = parseTimeToMinutes(startTime)
  const leavingMinutes = parseTimeToMinutes(leavingTime)

  if (startMinutes === null || leavingMinutes === null) {
    return null
  }

  if (leavingMinutes <= startMinutes) {
    return null
  }

  return Number(((leavingMinutes - startMinutes) / 60).toFixed(2))
}
