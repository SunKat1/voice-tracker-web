export const formatMinutes = (value: number) => {
  if (value > 0 && value < 1) {
    return "меньше минуты"
  }
  const total = Math.round(value)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours === 0) {
    return `${minutes} мин`
  }
  return minutes === 0 ? `${hours} ч` : `${hours} ч ${minutes} мин`
}
