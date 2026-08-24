import { useEffect, useRef, useState } from 'react'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js'

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      const base64 = result.slice(result.indexOf(',') + 1)
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function InputBar({ onSend, disabled, externalText, onConsumeExternalText }) {
  const [text, setText] = useState('')
  const [attachments, setAttachments] = useState([])
  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)
  const baseTextRef = useRef('')

  const { isSupported: micSupported, isListening, toggle: toggleMic } = useSpeechRecognition({
    onResult: ({ finalTranscript, interimTranscript }) => {
      if (finalTranscript) {
        baseTextRef.current = `${baseTextRef.current}${finalTranscript}`.trimStart()
        setText(baseTextRef.current)
      } else {
        setText(`${baseTextRef.current}${interimTranscript}`)
      }
    },
  })

  useEffect(() => {
    if (externalText) {
      setText(externalText)
      baseTextRef.current = externalText
      onConsumeExternalText?.()
      textareaRef.current?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalText])

  useEffect(() => {
    if (!isListening) baseTextRef.current = text
  }, [isListening, text])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [text])

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'))
    const newAttachments = await Promise.all(
      files.map(async (file) => ({
        id: crypto.randomUUID(),
        mediaType: file.type,
        data: await fileToBase64(file),
        previewUrl: URL.createObjectURL(file),
      }))
    )
    setAttachments((prev) => [...prev, ...newAttachments])
  }

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id))
  }

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed && attachments.length === 0) return
    if (disabled) return

    onSend(trimmed, attachments)
    setText('')
    baseTextRef.current = ''
    setAttachments([])
    if (isListening) toggleMic()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="input-bar">
      {attachments.length > 0 && (
        <div className="input-bar__attachments">
          {attachments.map((a) => (
            <div key={a.id} className="attachment-thumb">
              <img src={a.previewUrl} alt="adjunto" />
              <button onClick={() => removeAttachment(a.id)} aria-label="Quitar imagen">
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="input-bar__row">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ''
          }}
        />

        <button
          className="icon-btn"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Adjuntar imagen"
          title="Adjuntar imagen"
        >
          🖼️
        </button>

        <textarea
          ref={textareaRef}
          className="input-bar__textarea"
          placeholder={isListening ? 'Escuchando...' : 'Escribe un mensaje...'}
          value={text}
          rows={1}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        {micSupported && (
          <button
            className={`icon-btn mic-btn ${isListening ? 'mic-btn--active' : ''}`}
            onClick={toggleMic}
            aria-label="Usar micrófono"
            title="Usar micrófono"
          >
            🎤
          </button>
        )}

        <button
          className="send-btn"
          onClick={handleSend}
          disabled={disabled || (!text.trim() && attachments.length === 0)}
          aria-label="Enviar mensaje"
        >
          ➤
        </button>
      </div>
    </div>
  )
}
