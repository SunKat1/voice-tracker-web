export const normalizeDate = (date: string) => {
    return new Date(date).toLocaleString('ru-RU')
}