import { useState, useEffect } from 'react'
import { BOTS } from '../data/bots'
import './Screen.css'
import './Discover.css'

const SEED_USERS = [
  ...BOTS,
  { id: 'u1', name: 'Carlos Mendez', username: '@carlosgol', bio: 'Argentina all day', avatar: null, favTeam: 'Argentina' },
  { id: 'u2', name: 'Priya Singh', username: '@priyafc', bio: 'Brazil x India', avatar: null, favTeam: 'Brazil' },
  { id: 'u4', name: 'Sophie Laurent', username: '@sophiefoot', bio: 'Allez les Bleus', avatar: null, favTeam: 'France' },
  { id: 'u5', name: 'Kenji Yamamoto', username: '@kenjiblue', bio: 'Japan believer', avatar: null, favTeam: 'Japan' },
  { id: 'u6', name: 'Lena Müller', username: '@lenagoal', bio: 'Germany never quits', avatar: null, favTeam: 'Germany' },
  { id: 'u8', name: 'Amara Diallo', username: '@amarafc', bio: 'Senegal rising', avatar: null, favTeam: 'Senegal' },
  { id: 'u9', name: 'Marco Rossi', username: '@marcoazz', bio: 'Forza Azzurri', avatar: null, favTeam: 'Italy' },
  { id: 'u10', name: 'Fatima Al-Hassan', username: '@fatimagoal', bio: 'Morocco to the final', avatar: null, favTeam: 'Morocco' },
]

const TEAM_COLORS = {
  Argentina: '#74b9ff', Brazil: '#55efc4', Nigeria: '#00b894',
  France: '#0984e3', Japan: '#636e72', Germany: '#b2bec3',
  Uruguay: '#00cec9', Senegal: '#fdcb6e', Italy: '#6c5ce7', Morocco: '#e17055',
}

function getRelations() {
  try { return JSON.parse(localStorage.getItem('ciyh_relations') ?? '{}') } catch { return {} }
}
function saveRelations(r) { localStorage.setItem('ciyh_relations', JSON.stringify(r)) }

function Avatar({ user, size = 44 }) {
  if (user.avatar) return <img src={user.avatar} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} alt={user.name} />
  const color = TEAM_COLORS[user.favTeam] ?? '#636e72'
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: size * 0.38, color: '#fff', flexShrink: 0 }}>
      {user.name[0]}
    </div>
  )
}

export default function Discover({ onNavigate }) {
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('suggested') // suggested | requests
  const [relations, setRelations] = useState(getRelations)

  // Sync relations from localStorage on mount (bots already seeded by App.jsx)
  useEffect(() => {
    setRelations(getRelations())
  }, [])

  const updateRelation = (id, state) => {
    setRelations(prev => {
      const next = { ...prev, [id]: state }
      saveRelations(next)
      return next
    })
  }

  const incomingCount = Object.entries(relations).filter(([, v]) => v === 'incoming').length

  const filtered = SEED_USERS.filter(u =>
    query === '' ||
    u.name.toLowerCase().includes(query.toLowerCase()) ||
    u.username.toLowerCase().includes(query.toLowerCase())
  )

  const suggested = filtered.filter(u => !relations[u.id] || relations[u.id] === 'none')
  const pending = filtered.filter(u => relations[u.id] === 'sent')
  const friends = filtered.filter(u => relations[u.id] === 'friend')
  const incoming = SEED_USERS.filter(u => relations[u.id] === 'incoming')

  return (
    <div className="screen discover-screen">
      {/* Search */}
      <div className="disc-search-wrap">
        <div className="disc-search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: 'var(--text-muted)' }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="disc-search-input"
            placeholder="Search people..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query && <button className="disc-search-clear" onClick={() => setQuery('')}>×</button>}
        </div>
      </div>

      {/* Tabs */}
      <div className="disc-tabs">
        <button className={`disc-tab${tab === 'suggested' ? ' disc-tab--active' : ''}`} onClick={() => setTab('suggested')}>
          People
        </button>
        <button className={`disc-tab${tab === 'requests' ? ' disc-tab--active' : ''}`} onClick={() => setTab('requests')}>
          Requests {incomingCount > 0 && <span className="disc-badge">{incomingCount}</span>}
        </button>
      </div>

      {tab === 'requests' && (
        <div className="disc-section">
          {incoming.length === 0 ? (
            <p className="disc-empty">No pending requests</p>
          ) : incoming.map(u => (
            <div key={u.id} className="disc-user-row">
              <Avatar user={u} />
              <div className="disc-user-info">
                <span className="disc-user-name">{u.name}</span>
                <span className="disc-user-handle">{u.username}</span>
                {u.city && <span className="disc-user-city">📍 {u.city}</span>}
                {u.bio && <span className="disc-user-bio">{u.bio}</span>}
              </div>
              <div className="disc-row-actions">
                <button className="disc-btn disc-btn--primary" onClick={() => updateRelation(u.id, 'friend')}>Accept</button>
                <button className="disc-btn disc-btn--ghost" onClick={() => updateRelation(u.id, 'none')}>Decline</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'suggested' && (
        <>
          {friends.length > 0 && (
            <div className="disc-section">
              <p className="disc-section-label">Friends</p>
              {friends.map(u => (
                <div key={u.id} className="disc-user-row">
                  <Avatar user={u} />
                  <div className="disc-user-info">
                    <span className="disc-user-name">{u.name}</span>
                    <span className="disc-user-handle">{u.username}</span>
                    {u.city && <span className="disc-user-city">📍 {u.city}</span>}
                    {u.bio && <span className="disc-user-bio">{u.bio}</span>}
                  </div>
                  <button className="disc-btn disc-btn--ghost" onClick={() => onNavigate?.('messages')}>Message</button>
                </div>
              ))}
            </div>
          )}

          {(suggested.length > 0 || pending.length > 0) && (
            <div className="disc-section">
              {friends.length > 0 && <p className="disc-section-label">Suggested</p>}
              {[...pending, ...suggested].map(u => {
                const rel = relations[u.id]
                return (
                  <div key={u.id} className="disc-user-row">
                    <Avatar user={u} />
                    <div className="disc-user-info">
                      <span className="disc-user-name">{u.name}</span>
                      <span className="disc-user-handle">{u.username}</span>
                      {u.city && <span className="disc-user-city">📍 {u.city}</span>}
                      {u.favTeam && <span className="disc-user-team">{u.favTeam}</span>}
                    </div>
                    {rel === 'sent' ? (
                      <button className="disc-btn disc-btn--ghost" onClick={() => updateRelation(u.id, 'none')}>Sent</button>
                    ) : (
                      <button className="disc-btn disc-btn--primary" onClick={() => updateRelation(u.id, 'sent')}>Add</button>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {filtered.length === 0 && (
            <p className="disc-empty">No results for "{query}"</p>
          )}
        </>
      )}
    </div>
  )
}
