import { useEffect, useRef } from 'react'
import Message from './Message.jsx'

const SUGGESTIONS = [
  '💡 Dame 5 ideas para un proyecto personal',
  '🖼️ Describe una imagen que te envíe',
  '📝 Ayúdame a redactar un correo',
  '🎤 Prueba a hablarme con el micrófono',
]

export default function ChatWindow({ messages, isStreaming, onSuggestion }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isStreaming])

  if (messages.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__logo">✦</div>
        <h1>¿En qué puedo ayudarte hoy?</h1>
        <p>Envía texto, imágenes o usa el micrófono para hablar conmigo.</p>
        <div className="empty-state__suggestions">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="suggestion-chip" onClick={() => onSuggestion(s.replace(/^\S+\s/, ''))}>
              {s}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="chat-window">
      {messages.map((m, idx) => (
        <Message
          key={m.id}
          message={m}
          isStreaming={isStreaming && idx === messages.length - 1 && m.role === 'assistant'}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
