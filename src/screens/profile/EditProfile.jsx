import { useState, useRef } from 'react'
import { fetchTeams, fetchPlayers } from '../../api/football'
import './EditProfile.css'

function ImageUpload({ label, value, onChange, aspect }) {
  const ref = useRef()
  return (
    <div className="ep-image-field">
      <p className="ep-label">{label}</p>
      <div
        className={`ep-image-preview ep-image-preview--${aspect}`}
        onClick={() => ref.current.click()}
      >
        {value
          ? <img src={value} alt={label} />
          : <span className="ep-image-placeholder">Tap to upload</span>}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={e => {
          const file = e.target.files[0]
          if (!file) return
          const reader = new FileReader()
          reader.onload = ev => onChange(ev.target.result)
          reader.readAsDataURL(file)
        }}
      />
    </div>
  )
}

function TeamPicker({ selected, onChange }) {
  const [teams, setTeams] = useState([])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const openPicker = async () => {
    setOpen(true)
    if (teams.length) return
    setLoading(true)
    try {
      const t = await fetchTeams()
      setTeams(t)
    } finally {
      setLoading(false)
    }
  }

  const filtered = teams.filter(t =>
    t.name.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 30)

  const toggle = (team) => {
    const exists = selected.find(t => t.id === team.id)
    if (exists) {
      onChange(selected.filter(t => t.id !== team.id))
    } else if (selected.length < 3) {
      onChange([...selected, { id: team.id, name: team.name, logo: team.logo }])
    }
  }

  return (
    <div className="ep-picker">
      <div className="ep-picker-header">
        <p className="ep-label">Favourite Teams <span className="ep-hint">(pick up to 3)</span></p>
        <button className="ep-add-btn" onClick={openPicker}>Add</button>
      </div>
      <div className="ep-chips">
        {selected.map(t => (
          <div key={t.id} className="ep-chip">
            {t.logo && <img src={t.logo} alt={t.name} className="ep-chip-logo" />}
            <span>{t.name}</span>
            <button className="ep-chip-remove" onClick={() => onChange(selected.filter(x => x.id !== t.id))}>×</button>
          </div>
        ))}
      </div>
      {open && (
        <div className="ep-dropdown-overlay" onClick={() => setOpen(false)}>
          <div className="ep-dropdown" onClick={e => e.stopPropagation()}>
            <input
              className="ep-search"
              placeholder="Search teams..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoFocus
            />
            <div className="ep-dropdown-list">
              {loading && <p className="ep-dropdown-hint">Loading...</p>}
              {!loading && filtered.length === 0 && <p className="ep-dropdown-hint">No results</p>}
              {filtered.map(t => {
                const picked = !!selected.find(x => x.id === t.id)
                return (
                  <button
                    key={t.id}
                    className={`ep-dropdown-item${picked ? ' ep-dropdown-item--selected' : ''}`}
                    onClick={() => toggle(t)}
                  >
                    {t.logo && <img src={t.logo} alt={t.name} className="ep-chip-logo" />}
                    <span>{t.name}</span>
                    {picked && <span className="ep-check">✓</span>}
                  </button>
                )
              })}
            </div>
            <button className="ep-dropdown-done" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  )
}

function PlayerPicker({ selected, onChange }) {
  const [allTeams, setAllTeams] = useState([])
  const [players, setPlayers] = useState([])
  const [teamQuery, setTeamQuery] = useState('')
  const [playerQuery, setPlayerQuery] = useState('')
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [step, setStep] = useState('team') // 'team' | 'player'
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const openPicker = async () => {
    setOpen(true)
    setStep('team')
    setSelectedTeam(null)
    setPlayers([])
    setTeamQuery('')
    setPlayerQuery('')
    if (allTeams.length) return
    setLoading(true)
    try {
      const t = await fetchTeams()
      setAllTeams(t)
    } finally {
      setLoading(false)
    }
  }

  const pickTeam = async (team) => {
    setSelectedTeam(team)
    setStep('player')
    setLoading(true)
    try {
      const p = await fetchPlayers(team.id)
      setPlayers(p)
    } finally {
      setLoading(false)
    }
  }

  const toggle = (player) => {
    const exists = selected.find(p => p.id === player.id)
    if (exists) {
      onChange(selected.filter(p => p.id !== player.id))
    } else if (selected.length < 3) {
      onChange([...selected, { id: player.id, name: player.fullName, image: player.image, team: player.teamName }])
    }
  }

  const filteredTeams = allTeams.filter(t =>
    t.name.toLowerCase().includes(teamQuery.toLowerCase())
  )
  const filteredPlayers = players.filter(p =>
    p.fullName.toLowerCase().includes(playerQuery.toLowerCase())
  )

  return (
    <div className="ep-picker">
      <div className="ep-picker-header">
        <p className="ep-label">Favourite Players <span className="ep-hint">(pick up to 3)</span></p>
        <button className="ep-add-btn" onClick={openPicker}>Add</button>
      </div>
      <div className="ep-chips">
        {selected.map(p => (
          <div key={p.id} className="ep-chip">
            {p.image && <img src={p.image} alt={p.name} className="ep-chip-logo ep-chip-logo--round" />}
            <span>{p.name}</span>
            <button className="ep-chip-remove" onClick={() => onChange(selected.filter(x => x.id !== p.id))}>×</button>
          </div>
        ))}
      </div>
      {open && (
        <div className="ep-dropdown-overlay" onClick={() => setOpen(false)}>
          <div className="ep-dropdown" onClick={e => e.stopPropagation()}>
            {step === 'team' && (
              <>
                <p className="ep-dropdown-step-title">Select a team</p>
                <input
                  className="ep-search"
                  placeholder="Search teams..."
                  value={teamQuery}
                  onChange={e => setTeamQuery(e.target.value)}
                  autoFocus
                />
                <div className="ep-dropdown-list">
                  {loading && <p className="ep-dropdown-hint">Loading teams...</p>}
                  {filteredTeams.map(t => (
                    <button key={t.id} className="ep-dropdown-item" onClick={() => pickTeam(t)}>
                      {t.logo && <img src={t.logo} alt={t.name} className="ep-chip-logo" />}
                      <span>{t.name}</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}><polyline points="9 18 15 12 9 6"/></svg>
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 'player' && (
              <>
                <div className="ep-dropdown-step-header">
                  <button className="ep-back-btn" onClick={() => setStep('team')}>← Back</button>
                  <p className="ep-dropdown-step-title">{selectedTeam?.name}</p>
                </div>
                <input
                  className="ep-search"
                  placeholder="Search players..."
                  value={playerQuery}
                  onChange={e => setPlayerQuery(e.target.value)}
                  autoFocus
                />
                <div className="ep-dropdown-list">
                  {loading && <p className="ep-dropdown-hint">Loading players...</p>}
                  {!loading && filteredPlayers.length === 0 && <p className="ep-dropdown-hint">No players found</p>}
                  {filteredPlayers.map(p => {
                    const picked = !!selected.find(x => x.id === p.id)
                    return (
                      <button
                        key={p.id}
                        className={`ep-dropdown-item${picked ? ' ep-dropdown-item--selected' : ''}`}
                        onClick={() => toggle(p)}
                      >
                        {p.image && <img src={p.image} alt={p.fullName} className="ep-chip-logo ep-chip-logo--round" />}
                        <div className="ep-player-info">
                          <span>{p.fullName}</span>
                          <span className="ep-player-team">{p.position}</span>
                        </div>
                        {picked && <span className="ep-check">✓</span>}
                      </button>
                    )
                  })}
                </div>
              </>
            )}
            <button className="ep-dropdown-done" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function EditProfile({ profile, onSave, onClose }) {
  const [form, setForm] = useState({ ...profile })

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSave = () => {
    onSave(form)
    onClose()
  }

  return (
    <div className="ep-overlay">
      <div className="ep-sheet">
        <div className="ep-sheet-header">
          <button className="ep-close" onClick={onClose}>Cancel</button>
          <p className="ep-sheet-title">Edit Profile</p>
          <button className="ep-save" onClick={handleSave}>Save</button>
        </div>

        <div className="ep-body">
          <ImageUpload
            label="Banner Photo"
            value={form.banner}
            onChange={v => set('banner', v)}
            aspect="banner"
          />
          <ImageUpload
            label="Profile Photo"
            value={form.avatar}
            onChange={v => set('avatar', v)}
            aspect="avatar"
          />

          <div className="ep-field">
            <p className="ep-label">Name</p>
            <input
              className="ep-input"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Your name"
            />
          </div>

          <div className="ep-field">
            <p className="ep-label">Username</p>
            <input
              className="ep-input"
              value={form.username}
              onChange={e => set('username', e.target.value)}
              placeholder="@username"
            />
          </div>

          <div className="ep-field">
            <p className="ep-label">City</p>
            <div className="ep-input-icon-wrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="ep-input-icon">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              <input
                className="ep-input ep-input--icon"
                value={form.city ?? ''}
                onChange={e => set('city', e.target.value)}
                placeholder="e.g. New York, London, Lagos..."
                maxLength={60}
              />
            </div>
          </div>

          <div className="ep-field">
            <p className="ep-label">Bio</p>
            <textarea
              className="ep-textarea"
              value={form.bio}
              onChange={e => set('bio', e.target.value)}
              placeholder="Write something about yourself..."
              rows={3}
            />
          </div>

          <TeamPicker
            selected={form.favoriteTeams}
            onChange={v => set('favoriteTeams', v)}
          />

          <PlayerPicker
            selected={form.favoritePlayers}
            onChange={v => set('favoritePlayers', v)}
          />
        </div>
      </div>
    </div>
  )
}
