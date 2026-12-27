export const SPEECH_LANGS = [
  {code: "en-US", label: "EN"},
  {code: "ru-RU", label: "RU"},
]

const STORAGE_KEY = "speechLang"
const listeners = new Set<() => void>()

export const getSpeechLang = () => {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && SPEECH_LANGS.some(({code}) => code === saved)) {
    return saved
  }
  return navigator.language.startsWith("ru") ? "ru-RU" : "en-US"
}

export const saveSpeechLang = (code: string) => {
  localStorage.setItem(STORAGE_KEY, code)
  listeners.forEach(listener => listener())
}

export const subscribeToSpeechLang = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
