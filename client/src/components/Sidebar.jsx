export default function Sidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isOpen,
  onClose,
}) {
  return (
    <>
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <div className="brand">
            <span className="brand__logo">✦</span>
            <span className="brand__name">Nova</span>
          </div>
          <button className="icon-btn sidebar__close" onClick={onClose} aria-label="Cerrar menú">
            ✕
          </button>
        </div>

        <button className="new-chat-btn" onClick={onNewChat}>
          <span className="new-chat-btn__icon">+</span>
          Nueva conversación
        </button>

        <nav className="chat-list">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`chat-list__item ${chat.id === activeChatId ? 'chat-list__item--active' : ''}`}
              onClick={() => onSelectChat(chat.id)}
            >
              <span className="chat-list__title">{chat.title}</span>
              <button
                className="chat-list__delete"
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteChat(chat.id)
                }}
                aria-label="Eliminar conversación"
              >
                🗑
              </button>
            </div>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__avatar">U</div>
            <span>Mi cuenta</span>
          </div>
        </div>
      </aside>
      {isOpen && <div className="sidebar__overlay" onClick={onClose} />}
    </>
  )
}
