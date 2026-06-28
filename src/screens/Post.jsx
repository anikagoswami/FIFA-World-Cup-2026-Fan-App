import { useState, useRef } from 'react'
import { useProfile } from './profile/useProfile'
import './Post.css'

const MAX_CHARS = 500

function MediaPreview({ files, onRemove }) {
  if (!files.length) return null
  return (
    <div className={`post-media-grid post-media-grid--${Math.min(files.length, 4)}`}>
      {files.slice(0, 4).map((f, i) => (
        <div key={i} className="post-media-item">
          {f.type.startsWith('video') ? (
            <video src={f.url} className="post-media-img" muted />
          ) : (
            <img src={f.url} alt="" className="post-media-img" />
          )}
          <button className="post-media-remove" onClick={() => onRemove(i)}>×</button>
        </div>
      ))}
    </div>
  )
}

function CharRing({ count, max }) {
  const pct = count / max
  const danger = pct >= 0.9
  const r = 10
  const circ = 2 * Math.PI * r
  const dash = circ * (1 - pct)
  return (
    <div className="char-ring">
      <svg width="28" height="28" viewBox="0 0 28 28">
        <circle cx="14" cy="14" r={r} fill="none" stroke="var(--border)" strokeWidth="2.5" />
        <circle
          cx="14" cy="14" r={r}
          fill="none"
          stroke={danger ? 'var(--red)' : 'var(--blue)'}
          strokeWidth="2.5"
          strokeDasharray={circ}
          strokeDashoffset={dash}
          strokeLinecap="round"
          transform="rotate(-90 14 14)"
        />
      </svg>
      {max - count <= 20 && (
        <span className={`char-count${danger ? ' char-count--danger' : ''}`}>
          {max - count}
        </span>
      )}
    </div>
  )
}

export default function Post({ onNavigate }) {
  const { profile } = useProfile()
  const [text, setText] = useState('')
  const [files, setFiles] = useState([])
  const imgRef = useRef()
  const videoRef = useRef()

  const canPost = text.trim().length > 0 || files.length > 0
  const remaining = MAX_CHARS - text.length

  const addFiles = (fileList, type) => {
    const newFiles = Array.from(fileList).slice(0, 4 - files.length).map(f => ({
      file: f,
      url: URL.createObjectURL(f),
      type: f.type,
    }))
    setFiles(prev => [...prev, ...newFiles].slice(0, 4))
  }

  const removeFile = (i) => {
    setFiles(prev => {
      URL.revokeObjectURL(prev[i].url)
      return prev.filter((_, idx) => idx !== i)
    })
  }

  const handlePost = () => {
    if (!canPost) return
    const post = {
      id: Date.now().toString(),
      text: text.trim(),
      media: files.map(f => ({ url: f.url, type: f.type })),
      author: {
        name: profile.name,
        username: profile.username,
        avatar: profile.avatar,
        city: profile.city ?? '',
      },
      createdAt: new Date().toISOString(),
      likes: 0,
      comments: 0,
    }
    const existing = JSON.parse(localStorage.getItem('ciyh_posts') ?? '[]')
    localStorage.setItem('ciyh_posts', JSON.stringify([post, ...existing]))
    window.dispatchEvent(new Event('ciyh_posts_updated'))
    setText('')
    setFiles([])
    if (onNavigate) onNavigate('feed')
  }

  return (
    <div className="post-screen">
      {/* Header */}
      <div className="post-header">
        <button className="post-cancel" onClick={() => onNavigate?.('feed')}>Cancel</button>
        <button
          className={`post-submit${canPost ? ' post-submit--active' : ''}`}
          onClick={handlePost}
          disabled={!canPost || remaining < 0}
        >
          Post
        </button>
      </div>

      {/* Composer */}
      <div className="post-body">
        <div className="post-avatar-col">
          {profile.avatar
            ? <img src={profile.avatar} className="post-avatar" alt="You" />
            : <div className="post-avatar post-avatar--placeholder">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
          }
          {(text.length > 0 || files.length > 0) && <div className="post-thread-line" />}
        </div>

        <div className="post-content-col">
          <p className="post-author-name">{profile.name}</p>
          <textarea
            className="post-textarea"
            placeholder="What's on your mind?"
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={MAX_CHARS + 50}
            autoFocus
            rows={1}
            onInput={e => {
              e.target.style.height = 'auto'
              e.target.style.height = e.target.scrollHeight + 'px'
            }}
          />
          <MediaPreview files={files} onRemove={removeFile} />
        </div>
      </div>

      {/* Divider */}
      <div className="post-divider" />

      {/* Toolbar */}
      <div className="post-toolbar">
        <div className="post-toolbar-left">
          {/* Image */}
          <button
            className="post-tool-btn"
            onClick={() => imgRef.current.click()}
            disabled={files.length >= 4}
            aria-label="Add photo"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </button>
          <input ref={imgRef} type="file" accept="image/*" multiple style={{ display: 'none' }}
            onChange={e => addFiles(e.target.files, 'image')} />

          {/* Video */}
          <button
            className="post-tool-btn"
            onClick={() => videoRef.current.click()}
            disabled={files.length >= 4}
            aria-label="Add video"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>
            </svg>
          </button>
          <input ref={videoRef} type="file" accept="video/*" style={{ display: 'none' }}
            onChange={e => addFiles(e.target.files, 'video')} />
        </div>

        <div className="post-toolbar-right">
          {text.length > 0 && <CharRing count={text.length} max={MAX_CHARS} />}
        </div>
      </div>
    </div>
  )
}
