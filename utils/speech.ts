// В типах TypeScript этого API нет, описываем только то, что используем
type SpeechResultEvent = {
  results: ArrayLike<ArrayLike<{transcript: string}>>,
}

type SpeechRecognizer = {
  lang: string,
  interimResults: boolean,
  onresult: ((event: SpeechResultEvent) => void) | null,
  onerror: ((event: {error: string}) => void) | null,
  onend: (() => void) | null,
  start: () => void,
  stop: () => void,
  abort: () => void,
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognizer,
  webkitSpeechRecognition?: new () => SpeechRecognizer,
}

const getRecognizerClass = () => {
  const {SpeechRecognition, webkitSpeechRecognition} = window as SpeechWindow
  return SpeechRecognition ?? webkitSpeechRecognition
}

export const isSpeechSupported = () => Boolean(getRecognizerClass())

export const createRecognizer = () => {
  const Recognizer = getRecognizerClass()
  if (!Recognizer) {
    return null
  }
  const recognizer = new Recognizer()
  recognizer.lang = "ru-RU"
  recognizer.interimResults = true
  return recognizer
}

export const readTranscript = (event: SpeechResultEvent) =>
  Array.from(event.results, result => result[0].transcript).join("").trim()

const ERRORS: Record<string, string> = {
  "not-allowed": "Нет доступа к микрофону. Разреши его в настройках браузера",
  "service-not-allowed": "Браузер запретил распознавание речи. Введи фразу текстом",
  "audio-capture": "Микрофон не найден. Проверь, что он подключён",
  "no-speech": "Ничего не слышно. Попробуй ещё раз",
  "network": "Сервис распознавания речи недоступен. Проверь интернет или введи фразу текстом",
}

export const readSpeechError = (code: string) =>
  ERRORS[code] ?? "Не получилось распознать речь. Попробуй ещё раз"
