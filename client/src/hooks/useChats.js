import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'nova-chats-v1'

function loadChats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function createEmptyChat() {
  return {
    id: crypto.randomUUID(),
    title: 'Nueva conversación',
    messages: [],
    createdAt: Date.now(),
  }
}

export function useChats() {
  const [chats, setChats] = useState(() => {
    const stored = loadChats()
    if (stored?.length) return stored
    return [createEmptyChat()]
  })
  const [activeChatId, setActiveChatId] = useState(() => chats[0].id)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats))
  }, [chats])

  const activeChat = chats.find((c) => c.id === activeChatId) ?? chats[0]

  const newChat = useCallback(() => {
    const chat = createEmptyChat()
    setChats((prev) => [chat, ...prev])
    setActiveChatId(chat.id)
    return chat.id
  }, [])

  const deleteChat = useCallback(
    (id) => {
      setChats((prev) => {
        const next = prev.filter((c) => c.id !== id)
        if (next.length === 0) {
          const fresh = createEmptyChat()
          if (id === activeChatId) setActiveChatId(fresh.id)
          return [fresh]
        }
        if (id === activeChatId) setActiveChatId(next[0].id)
        return next
      })
    },
    [activeChatId]
  )

  const updateChatMessages = useCallback((chatId, updater) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c
        const messages = updater(c.messages)
        const isFirstUserMessage =
          c.title === 'Nueva conversación' &&
          messages.some((m) => m.role === 'user')
        const title = isFirstUserMessage
          ? deriveTitle(messages.find((m) => m.role === 'user'))
          : c.title
        return { ...c, messages, title }
      })
    )
  }, [])

  return {
    chats,
    activeChat,
    activeChatId,
    setActiveChatId,
    newChat,
    deleteChat,
    updateChatMessages,
  }
}

function deriveTitle(userMessage) {
  if (!userMessage) return 'Nueva conversación'
  const textBlock = userMessage.content.find((b) => b.type === 'text' && b.text?.trim())
  if (textBlock) return textBlock.text.slice(0, 40)
  const hasImage = userMessage.content.some((b) => b.type === 'image')
  return hasImage ? 'Imagen enviada' : 'Nueva conversación'
}
