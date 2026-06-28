import { useState, useEffect, useRef } from 'react'
import { useProfile } from './profile/useProfile'
import { BOTS, BOT_REPLIES } from '../data/bots'
import './Messages.css'

const EXTRA_USERS = [
  { id: 'u1', name: 'Carlos Mendez', username: '@carlosgol', favTeam: 'Argentina', avatar: null, teamColor: '#74b9ff' },
  { id: 'u4', name: 'Sophie Laurent', username: '@sophiefoot', favTeam: 'France', avatar: null, teamColor: '#0984e3' },
]

const ALL_USERS = [...BOTS, ...EXTRA_USERS]

function getMsgs() {
  try { return JSON.parse(localStorage.getItem('ciyh_messages') ?? '{}') } catch { return {} }
}
function saveMsgs(m) { localStorage.setItem('ciyh_messages', JSON.stringify(m)) }

function getRelations() {
  try { return JSON.parse(localStorage.getItem('ciyh_relations') ?? '{}') } catch { return {} }
}

function UserAvatar({ user, size = 42 }) {
  if (user.avatar) {
    return <img src={user.avatar} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} alt={user.name} />
  }
  const color = user.teamColor ?? '#636e72'
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: size * 0.38, color: '#fff', flexShrink: 0 }}>
      {user.name[0]}
    </div>
  )
}

function timeLabel(iso) {
  if (!iso) return ''
  const diff = (Date.now() - new Date(iso)) / 1000
  if (diff < 60) return 'now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

// Chat view
function ChatView({ user, myProfile, onBack }) {
  const [msgs, setMsgs] = useState(() => (getMsgs()[user.id] ?? []))
  const [text, setText] = useState('')
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs])

  const REPLIES = BOT_REPLIES[user.id] ?? [
    "Haha yeah definitely!", "Big match coming up!", "Who do you think wins?",
    "I can't believe that goal!", "Let's gooo!", "This World Cup is wild",
    "My team is going all the way", "No way they're losing this one",
  ]

  const send = () => {
    if (!text.trim()) return
    const msg = { id: Date.now(), from: 'me', text: text.trim(), at: new Date().toISOString() }
    const all = getMsgs()
    const thread = [...(all[user.id] ?? []), msg]
    all[user.id] = thread
    saveMsgs(all)
    setMsgs([...thread])
    setText('')

    setTimeout(() => {
      const reply = { id: Date.now() + 1, from: user.id, text: REPLIES[Math.floor(Math.random() * REPLIES.length)], at: new Date().toISOString() }
      const a2 = getMsgs()
      a2[user.id] = [...(a2[user.id] ?? []), reply]
      saveMsgs(a2)
      setMsgs([...a2[user.id]])
    }, 1500)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div className="chat-screen">
      <div className="chat-header">
        <button className="chat-back" onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <UserAvatar user={user} size={36} />
        <div className="chat-header-info">
          <span className="chat-header-name">{user.name}</span>
          <span className="chat-header-handle">{user.username}</span>
        </div>
      </div>

      <div className="chat-messages">
        {msgs.length === 0 && (
          <p className="chat-empty">Say hi to {user.name.split(' ')[0]}</p>
        )}
        {msgs.map(m => (
          <div key={m.id} className={`chat-bubble-wrap${m.from === 'me' ? ' chat-bubble-wrap--me' : ''}`}>
            {m.from !== 'me' && <UserAvatar user={user} size={28} />}
            <div className={`chat-bubble${m.from === 'me' ? ' chat-bubble--me' : ''}`}>
              <span>{m.text}</span>
              <span className="chat-bubble-time">{timeLabel(m.at)}</span>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="chat-composer">
        <textarea
          className="chat-input"
          placeholder={`Message ${user.name.split(' ')[0]}...`}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
          onInput={e => {
            e.target.style.height = 'auto'
            e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px'
          }}
        />
        <button className={`chat-send${text.trim() ? ' chat-send--active' : ''}`} onClick={send} disabled={!text.trim()}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

// Inbox list
export default function Messages({ onNavigate }) {
  const { profile } = useProfile()
  const [openUser, setOpenUser] = useState(null)
  const [msgs, setMsgs] = useState(getMsgs)

  const relations = getRelations()
  const friends = ALL_USERS.filter(u => relations[u.id] === 'friend')

  // Refresh msg previews when returning from chat
  const handleBack = () => {
    setMsgs(getMsgs())
    setOpenUser(null)
  }

  if (openUser) return <ChatView user={openUser} myProfile={profile} onBack={handleBack} />

  return (
    <div className="screen msgs-screen screen--no-nav">
      <div className="msgs-header-title">Messages</div>

      {friends.length === 0 ? (
        <div className="msgs-empty">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          <p className="msgs-empty-title">No messages yet</p>
          <p className="msgs-empty-sub">Add friends in Discover to start chatting</p>
          <button className="msgs-discover-btn" onClick={() => onNavigate?.('discover')}>Find people</button>
        </div>
      ) : (
        <div className="msgs-list">
          {friends.map(u => {
            const thread = msgs[u.id] ?? []
            const last = thread[thread.length - 1]
            return (
              <button key={u.id} className="msgs-row" onClick={() => setOpenUser(u)}>
                <UserAvatar user={u} />
                <div className="msgs-row-info">
                  <div className="msgs-row-top">
                    <span className="msgs-row-name">{u.name}</span>
                    {last && <span className="msgs-row-time">{timeLabel(last.at)}</span>}
                  </div>
                  <span className="msgs-row-preview">
                    {last ? (last.from === 'me' ? `You: ${last.text}` : last.text) : 'Tap to say hi'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
