import { useRef, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import ChatWindow from './components/ChatWindow.jsx'
import InputBar from './components/InputBar.jsx'
import { useChats } from './hooks/useChats.js'
import { streamChat } from './api/chat.js'

export default function App() {
  const {
    chats,
    activeChat,
    activeChatId,
    setActiveChatId,
    newChat,
    deleteChat,
    updateChatMessages,
  } = useChats()

  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [suggestionText, setSuggestionText] = useState('')
  const abortControllerRef = useRef(null)

  const handleSend = async (text, attachments) => {
    setError(null)
    const chatId = activeChatId

    const content = []
    if (text) content.push({ type: 'text', text })
    for (const a of attachments) {
      content.push({ type: 'image', mediaType: a.mediaType, data: a.data, previewUrl: a.previewUrl })
    }

    const userMessage = { id: crypto.randomUUID(), role: 'user', content }
    const assistantMessage = { id: crypto.randomUUID(), role: 'assistant', content: [{ type: 'text', text: '' }] }

    updateChatMessages(chatId, (msgs) => [...msgs, userMessage, assistantMessage])
    setIsStreaming(true)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const historyForApi = [...activeChat.messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content.map((b) =>
          b.type === 'image' ? { type: 'image', mediaType: b.mediaType, data: b.data } : b
        ),
      }))

      let accumulated = ''
      await streamChat(historyForApi, {
        signal: controller.signal,
        onDelta: (delta) => {
          accumulated += delta
          updateChatMessages(chatId, (msgs) =>
            msgs.map((m) =>
              m.id === assistantMessage.id ? { ...m, content: [{ type: 'text', text: accumulated }] } : m
            )
          )
        },
      })
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Ocurrió un error al contactar al asistente.')
        updateChatMessages(chatId, (msgs) =>
          msgs.map((m) =>
            m.id === assistantMessage.id
              ? { ...m, content: [{ type: 'text', text: '⚠️ No se pudo generar una respuesta.' }] }
              : m
          )
        )
      }
    } finally {
      setIsStreaming(false)
      abortControllerRef.current = null
    }
  }

  return (
    <div className="app">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={(id) => {
          setActiveChatId(id)
          setSidebarOpen(false)
        }}
        onNewChat={() => {
          newChat()
          setSidebarOpen(false)
        }}
        onDeleteChat={deleteChat}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main">
        <header className="topbar">
          <button className="icon-btn topbar__menu" onClick={() => setSidebarOpen(true)} aria-label="Abrir menú">
            ☰
          </button>
          <span className="topbar__title">{activeChat.title}</span>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <ChatWindow
          messages={activeChat.messages}
          isStreaming={isStreaming}
          onSuggestion={(s) => setSuggestionText(s)}
        />

        <InputBar
          onSend={handleSend}
          disabled={isStreaming}
          externalText={suggestionText}
          onConsumeExternalText={() => setSuggestionText('')}
        />
      </main>
    </div>
  )
}
