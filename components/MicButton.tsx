'use client'
import {useEffect, useRef, useSyncExternalStore} from "react";
import {createRecognizer, isSpeechSupported, readSpeechError, readTranscript} from "@/utils/speech";

type Props = {
  text: string,
  isListening: boolean,
  disabled: boolean,
  onText: (text: string) => void,
  onError: (message: string | null) => void,
  onListeningChange: (isListening: boolean) => void,
}

const subscribe = () => () => {}

export const MicButton = ({text, isListening, disabled, onText, onError, onListeningChange}: Props) => {
  const recognizerRef = useRef<ReturnType<typeof createRecognizer>>(null)
  // На сервере window нет: там считаем, что речь поддерживается, браузер потом уточнит
  const isSupported = useSyncExternalStore(subscribe, isSpeechSupported, () => true)

  useEffect(() => () => recognizerRef.current?.abort(), [])

  const start = () => {
    const recognizer = createRecognizer()
    if (!recognizer) {
      return
    }
    recognizerRef.current = recognizer
    const textBefore = text.trim()

    recognizer.onresult = event => {
      onText([textBefore, readTranscript(event)].filter(Boolean).join(" "))
    }
    recognizer.onerror = ({error}) => {
      if (error !== "aborted") {
        onError(readSpeechError(error))
      }
    }
    recognizer.onend = () => onListeningChange(false)

    onError(null)
    onListeningChange(true)
    recognizer.start()
  }

  if (!isSupported) {
    return null
  }

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={isListening}
      onClick={isListening ? () => recognizerRef.current?.stop() : start}
      className={`rounded border px-4 py-2 disabled:opacity-50 ${
        isListening
          ? "border-red-500 bg-red-950 text-red-300 animate-pulse"
          : "border-neutral-700 hover:bg-neutral-800"
      }`}
    >
      {isListening ? "Стоп" : "🎤 Говорить"}
    </button>
  )
}

export const MicHint = () => {
  const isSupported = useSyncExternalStore(subscribe, isSpeechSupported, () => true)
  return isSupported
    ? null
    : <p className="text-sm text-neutral-400">Голосовой ввод работает в Chrome, Edge и Safari</p>
}
