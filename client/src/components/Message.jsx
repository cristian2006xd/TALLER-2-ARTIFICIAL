import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import TypingIndicator from './TypingIndicator.jsx'

export default function Message({ message, isStreaming }) {
  const isUser = message.role === 'user'
  const textBlocks = message.content.filter((b) => b.type === 'text')
  const imageBlocks = message.content.filter((b) => b.type === 'image')
  const text = textBlocks.map((b) => b.text).join('\n')

  return (
    <div className={`message ${isUser ? 'message--user' : 'message--assistant'}`}>
      {!isUser && <div className="message__avatar message__avatar--bot">✦</div>}

      <div className="message__bubble">
        {imageBlocks.length > 0 && (
          <div className="message__images">
            {imageBlocks.map((img, i) => (
              <img
                key={i}
                src={img.previewUrl || `data:${img.mediaType};base64,${img.data}`}
                alt="adjunto"
                className="message__image"
              />
            ))}
          </div>
        )}

        {text && (
          <div className="message__text">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
          </div>
        )}

        {isStreaming && !text && <TypingIndicator />}
      </div>

      {isUser && <div className="message__avatar message__avatar--user">Tú</div>}
    </div>
  )
}
