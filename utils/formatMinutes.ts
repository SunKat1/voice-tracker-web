export const formatMinutes = (value: number) => {
  if (value > 0 && value < 1) {
    return "under 1 min"
  }
  const total = Math.round(value)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours === 0) {
    return `${minutes} min`
  }
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`
}
