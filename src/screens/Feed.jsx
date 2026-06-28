import { useState, useEffect, useRef } from 'react'
import { useProfile } from './profile/useProfile'
import './Screen.css'
import './Feed.css'

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso)) / 1000
  if (diff < 60) return `${Math.floor(diff)}s`
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  return `${Math.floor(diff / 86400)}d`
}

function MediaGrid({ media }) {
  if (!media?.length) return null
  return (
    <div className={`feed-media-grid feed-media-grid--${Math.min(media.length, 4)}`}>
      {media.slice(0, 4).map((m, i) => (
        <div key={i} className="feed-media-item">
          {m.type?.startsWith('video')
            ? <video src={m.url} className="feed-media-img" controls muted playsInline />
            : <img src={m.url} alt="" className="feed-media-img" />
          }
        </div>
      ))}
    </div>
  )
}

// Edit modal
function EditModal({ post, onSave, onClose }) {
  const [text, setText] = useState(post.text)
  const MAX = 500
  return (
    <div className="feed-modal-overlay" onClick={onClose}>
      <div className="feed-modal" onClick={e => e.stopPropagation()}>
        <div className="feed-modal-header">
          <span className="feed-modal-title">Edit post</span>
          <button className="feed-modal-close" onClick={onClose}>×</button>
        </div>
        <textarea
          className="feed-modal-textarea"
          value={text}
          onChange={e => setText(e.target.value)}
          maxLength={MAX + 50}
          rows={4}
          autoFocus
        />
        <div className="feed-modal-footer">
          <span className="feed-modal-count" style={{ color: text.length > MAX ? 'var(--red)' : 'var(--text-muted)' }}>
            {MAX - text.length}
          </span>
          <button
            className="feed-modal-save"
            disabled={!text.trim() || text.length > MAX}
            onClick={() => onSave(text.trim())}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

function PostCard({ post, myUsername, onLike, onDelete, onEdit }) {
  const [liked, setLiked] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const menuRef = useRef()
  const isOwn = post.author.username === myUsername

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return
    const handler = (e) => { if (!menuRef.current?.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

  const handleLike = () => {
    setLiked(l => !l)
    onLike(post.id, liked ? -1 : 1)
  }

  const handleEdit = (newText) => {
    onEdit(post.id, newText)
    setEditing(false)
  }

  return (
    <>
      {editing && <EditModal post={post} onSave={handleEdit} onClose={() => setEditing(false)} />}
      <div className="feed-card">
        <div className="feed-card-left">
          {post.author.avatar
            ? <img src={post.author.avatar} className="feed-avatar" alt={post.author.name} />
            : <div className="feed-avatar feed-avatar--placeholder">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
          }
        </div>

        <div className="feed-card-right">
          <div className="feed-card-header">
            <span className="feed-author-name">{post.author.name}</span>
            <span className="feed-author-username">{post.author.username}</span>
            <span className="feed-dot">·</span>
            <span className="feed-time">{timeAgo(post.createdAt)}</span>
            {post.author.city && (
              <span className="feed-author-city">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                {post.author.city}
              </span>
            )}
            {post.edited && <span className="feed-edited">(edited)</span>}

            {isOwn && (
              <div className="feed-menu-wrap" ref={menuRef}>
                <button className="feed-menu-btn" onClick={() => setMenuOpen(o => !o)} aria-label="More">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>
                  </svg>
                </button>
                {menuOpen && (
                  <div className="feed-menu">
                    <button className="feed-menu-item" onClick={() => { setMenuOpen(false); setEditing(true) }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                      Edit post
                    </button>
                    <button className="feed-menu-item feed-menu-item--danger" onClick={() => { setMenuOpen(false); onDelete(post.id) }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                        <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                      </svg>
                      Delete post
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {post.text && <p className="feed-text">{post.text}</p>}
          <MediaGrid media={post.media} />

          <div className="feed-actions">
            <button className="feed-action">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
              </svg>
              {post.comments > 0 && <span>{post.comments}</span>}
            </button>

            <button className={`feed-action${liked ? ' feed-action--liked' : ''}`} onClick={handleLike}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? 'var(--red)' : 'none'} stroke={liked ? 'var(--red)' : 'currentColor'} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
              </svg>
              {post.likes > 0 && <span>{post.likes}</span>}
            </button>

            <button className="feed-action">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function loadPosts() {
  try { return JSON.parse(localStorage.getItem('ciyh_posts') ?? '[]') } catch { return [] }
}

function savePosts(posts) {
  localStorage.setItem('ciyh_posts', JSON.stringify(posts))
}

export default function Feed({ onNavigate }) {
  const { profile } = useProfile()
  const [posts, setPosts] = useState(loadPosts)

  useEffect(() => {
    const refresh = () => setPosts(loadPosts())
    window.addEventListener('focus', refresh)
    window.addEventListener('ciyh_posts_updated', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('ciyh_posts_updated', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  const handleLike = (id, delta) => {
    setPosts(prev => {
      const next = prev.map(p => p.id === id ? { ...p, likes: Math.max(0, p.likes + delta) } : p)
      savePosts(next)
      return next
    })
  }

  const handleDelete = (id) => {
    setPosts(prev => {
      const next = prev.filter(p => p.id !== id)
      savePosts(next)
      return next
    })
  }

  const handleEdit = (id, newText) => {
    setPosts(prev => {
      const next = prev.map(p => p.id === id ? { ...p, text: newText, edited: true } : p)
      savePosts(next)
      return next
    })
  }

  const myUsername = profile.username

  return (
    <div className="screen feed-screen">
      {posts.length === 0 ? (
        <div className="feed-empty">
          <p className="feed-empty-title">Nothing here yet</p>
          <p className="feed-empty-sub">Be the first to post something</p>
          <button className="feed-empty-btn" onClick={() => onNavigate?.('post')}>
            Create a post
          </button>
        </div>
      ) : (
        posts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            myUsername={myUsername}
            onLike={handleLike}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        ))
      )}
    </div>
  )
}
