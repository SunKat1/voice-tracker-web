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

export const createRecognizer = (lang: string) => {
  const Recognizer = getRecognizerClass()
  if (!Recognizer) {
    return null
  }
  const recognizer = new Recognizer()
  recognizer.lang = lang
  recognizer.interimResults = true
  return recognizer
}

export const readTranscript = (event: SpeechResultEvent) =>
  Array.from(event.results, result => result[0].transcript).join("").trim()

const ERRORS: Record<string, string> = {
  "not-allowed": "No access to the microphone. Allow it in your browser settings",
  "service-not-allowed": "The browser blocked speech recognition. Type the phrase instead",
  "audio-capture": "Microphone not found. Check that it is connected",
  "no-speech": "No speech detected. Try again",
  "network": "Speech recognition is unavailable. Check your connection or type the phrase",
}

export const readSpeechError = (code: string) =>
  ERRORS[code] ?? "Could not recognize speech. Try again"
