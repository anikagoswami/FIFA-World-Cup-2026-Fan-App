import { useState, useEffect } from 'react'
import { useProfile } from './profile/useProfile'
import EditProfile from './profile/EditProfile'
import Settings from './profile/Settings'
import './Profile.css'

const FIFA_BANNER = 'https://a.espncdn.com/i/leaguelogos/soccer/500/4.png'

function StatusBubble({ status, onSet }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')

  if (editing) {
    return (
      <div className="status-editor">
        <input
          className="status-input"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="What's on your mind? (24h)"
          maxLength={80}
          autoFocus
        />
        <div className="status-editor-actions">
          <button className="status-cancel" onClick={() => setEditing(false)}>Cancel</button>
          <button className="status-post" onClick={() => { onSet(text); setEditing(false) }}>Post</button>
        </div>
      </div>
    )
  }

  return (
    <button className="status-bubble" onClick={() => { setText(status ?? ''); setEditing(true) }}>
      {status
        ? <><span className="status-dot" /><span className="status-text">{status}</span></>
        : <span className="status-placeholder">+ Set a status (24h)</span>
      }
    </button>
  )
}

function FavChip({ item, isTeam }) {
  return (
    <div className="fav-chip">
      {item.logo && <img src={item.logo} alt={item.name} className={`fav-chip-img${isTeam ? '' : ' fav-chip-img--round'}`} />}
      {item.image && <img src={item.image} alt={item.name} className="fav-chip-img fav-chip-img--round" />}
      <span className="fav-chip-name">{item.name}</span>
    </div>
  )
}

function getWatchlist() {
  try { return JSON.parse(localStorage.getItem('ciyh_watchlist') ?? '[]') } catch { return [] }
}

function getFriendCount() {
  try {
    const r = JSON.parse(localStorage.getItem('ciyh_relations') ?? '{}')
    return Object.values(r).filter(v => v === 'friend').length
  } catch { return 0 }
}

export default function Profile() {
  const { profile, update, setStatus } = useProfile()
  const [showEdit, setShowEdit] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [friendCount, setFriendCount] = useState(getFriendCount)
  const [watchlist, setWatchlist] = useState(getWatchlist)

  useEffect(() => {
    const refresh = () => {
      setFriendCount(getFriendCount())
      setWatchlist(getWatchlist())
    }
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return (
    <div className="screen profile-screen">
      {/* Banner */}
      <div className="profile-banner">
        <img
          src={profile.banner ?? FIFA_BANNER}
          alt="Banner"
          className="profile-banner-img"
        />
        <div className="profile-banner-overlay" />

        {/* Settings gear */}
        <button className="profile-settings-btn" onClick={() => setShowSettings(true)} aria-label="Settings">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </button>
      </div>

      {/* Avatar row */}
      <div className="profile-avatar-row">
        <div className="profile-avatar-wrap">
          {profile.avatar
            ? <img src={profile.avatar} alt="Avatar" className="profile-avatar" />
            : <div className="profile-avatar profile-avatar--placeholder">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
              </div>
          }
        </div>
      </div>

      {/* Info */}
      <div className="profile-info">
        <p className="profile-name">{profile.name}</p>
        <p className="profile-username">{profile.username}</p>
        {profile.city ? (
          <p className="profile-city">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            {profile.city}
          </p>
        ) : null}

        {profile.bio ? <p className="profile-bio">{profile.bio}</p> : null}

        <StatusBubble status={profile.status} onSet={setStatus} />

        <div className="profile-stats">
          <div className="profile-stat">
            <span className="profile-stat-num">{friendCount}</span>
            <span className="profile-stat-label">Friends</span>
          </div>
        </div>

        <button className="profile-edit-btn" onClick={() => setShowEdit(true)}>
          Edit Profile
        </button>
      </div>

      {/* Favourite Teams */}
      {profile.favoriteTeams.length > 0 && (
        <div className="profile-section">
          <div className="profile-section-header">
            <p className="profile-section-title">Favourite Teams</p>
            <button className="profile-section-edit" onClick={() => setShowEdit(true)}>Edit</button>
          </div>
          <div className="fav-chips">
            {profile.favoriteTeams.map(t => <FavChip key={t.id} item={t} isTeam />)}
          </div>
        </div>
      )}

      {profile.favoriteTeams.length === 0 && (
        <button className="profile-section-empty" onClick={() => setShowEdit(true)}>
          + Add your favourite teams
        </button>
      )}

      {/* Favourite Players */}
      {profile.favoritePlayers.length > 0 && (
        <div className="profile-section">
          <div className="profile-section-header">
            <p className="profile-section-title">Favourite Players</p>
            <button className="profile-section-edit" onClick={() => setShowEdit(true)}>Edit</button>
          </div>
          <div className="fav-chips">
            {profile.favoritePlayers.map(p => <FavChip key={p.id} item={p} />)}
          </div>
        </div>
      )}

      {profile.favoritePlayers.length === 0 && (
        <button className="profile-section-empty" onClick={() => setShowEdit(true)}>
          + Add your favourite players
        </button>
      )}

      {/* Watchlist */}
      {watchlist.length > 0 && (
        <div className="profile-section">
          <div className="profile-section-header">
            <p className="profile-section-title">My Watchlist</p>
            <span className="watchlist-count-badge">{watchlist.length}</span>
          </div>
          <div className="profile-watchlist">
            {watchlist.map(m => {
              const dt = new Date(m.date)
              const date = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              const time = dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
              return (
                <div key={m.id} className="wl-item">
                  <div className="wl-item-teams">
                    <img src={m.home.logo} className="wl-flag" alt={m.home.abbr} />
                    <span className="wl-vs">{m.home.abbr} vs {m.away.abbr}</span>
                    <img src={m.away.logo} className="wl-flag" alt={m.away.abbr} />
                  </div>
                  <div className="wl-item-meta">
                    <span className="wl-date">{date}</span>
                    <span className="wl-time">{time}</span>
                    {m.group && <span className="wl-group">{m.group}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div style={{ height: 24 }} />

      {showEdit && (
        <EditProfile
          profile={profile}
          onSave={update}
          onClose={() => setShowEdit(false)}
        />
      )}

      {showSettings && (
        <Settings
          onClose={() => setShowSettings(false)}
          onEditProfile={() => setShowEdit(true)}
        />
      )}
    </div>
  )
}
