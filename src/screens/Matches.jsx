import { useState, useEffect, useRef } from 'react'
import { fetchAllMatches, fetchMatchDetails } from '../api/espn'
import { useProfile } from './profile/useProfile'
import { BOTS } from '../data/bots'
import './Screen.css'
import './Matches.css'

const TABS = ['Live', 'Previous', 'Upcoming']

// ── Helpers ───────────────────────────────────────────────────────────────────
function getWatchlist() {
  try { return JSON.parse(localStorage.getItem('ciyh_watchlist') ?? '[]') } catch { return [] }
}
function saveWatchlist(wl) { localStorage.setItem('ciyh_watchlist', JSON.stringify(wl)) }

function getReviews(eventId) {
  try { return (JSON.parse(localStorage.getItem('ciyh_reviews') ?? '{}'))[eventId] ?? [] } catch { return [] }
}
function saveReviews(eventId, reviews) {
  const all = JSON.parse(localStorage.getItem('ciyh_reviews') ?? '{}')
  all[eventId] = reviews
  localStorage.setItem('ciyh_reviews', JSON.stringify(all))
}

// ── Small components ──────────────────────────────────────────────────────────
function LiveDot() {
  return <span className="live-dot" />
}

function Flag({ team, side }) {
  return (
    <div className={`match-team match-team--${side}`}>
      <img src={team.logo} alt={team.name} className="match-flag" />
      <span className="match-team-name">{team.abbr}</span>
    </div>
  )
}

function StarRating({ value, onChange }) {
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} className={`star-btn${n <= value ? ' star-btn--on' : ''}`} onClick={() => onChange(n)}>★</button>
      ))}
    </div>
  )
}

function BotAvatar({ botId, size = 28 }) {
  const bot = BOTS.find(b => b.id === botId)
  if (!bot) return null
  return bot.avatar
    ? <img src={bot.avatar} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} alt={bot.name} />
    : <div style={{ width: size, height: size, borderRadius: '50%', background: bot.teamColor ?? '#636e72', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: size * 0.38, color: '#fff', flexShrink: 0 }}>{bot.name[0]}</div>
}

// ── Stat bar ──────────────────────────────────────────────────────────────────
function StatBar({ label, home, away }) {
  const h = parseFloat(home) || 0
  const a = parseFloat(away) || 0
  const total = h + a || 1
  const homePct = (h / total) * 100
  const awayPct = (a / total) * 100
  const isHome = h >= a
  return (
    <div className="stat-row">
      <span className="stat-val stat-val--home">{home}</span>
      <div className="stat-center">
        <span className="stat-label">{label}</span>
        <div className="stat-bar-track">
          <div className="stat-bar-home" style={{ width: `${homePct}%`, background: isHome ? 'var(--blue)' : 'var(--bg-elevated)' }} />
          <div className="stat-bar-away" style={{ width: `${awayPct}%`, background: !isHome ? 'var(--red)' : 'var(--bg-elevated)' }} />
        </div>
      </div>
      <span className="stat-val stat-val--away">{away}</span>
    </div>
  )
}

// ── Win probability ───────────────────────────────────────────────────────────
function WinProbBar({ homeTeam, awayTeam, homeWin, draw, awayWin }) {
  const h = Math.round(homeWin)
  const d = Math.round(draw)
  const a = Math.round(awayWin)
  return (
    <div className="winprob">
      <p className="section-label" style={{ marginBottom: 12 }}>Win Probability</p>
      <div className="winprob-teams">
        <span className="winprob-team">{homeTeam}</span>
        <span className="winprob-team winprob-team--draw">Draw</span>
        <span className="winprob-team">{awayTeam}</span>
      </div>
      <div className="winprob-bar">
        <div className="winprob-seg winprob-seg--home" style={{ width: `${h}%` }} />
        <div className="winprob-seg winprob-seg--draw" style={{ width: `${d}%` }} />
        <div className="winprob-seg winprob-seg--away" style={{ width: `${a}%` }} />
      </div>
      <div className="winprob-vals">
        <span style={{ color: 'var(--blue)' }}>{h}%</span>
        <span style={{ color: 'var(--text-muted)' }}>{d}%</span>
        <span style={{ color: 'var(--red)' }}>{a}%</span>
      </div>
    </div>
  )
}

// ── Timeline event ────────────────────────────────────────────────────────────
function TimelineEvent({ ev, homeTeamId }) {
  const isHome = ev.homeAway === 'home' || String(ev.team?.id) === String(homeTeamId)
  const type = ev.type?.text ?? ''
  const minute = ev.clock?.displayValue ?? ev.period?.number ? `${ev.clock?.displayValue ?? ''}` : ''
  const athleteName = (p) => p?.athlete?.shortName ?? p?.athlete?.displayName ?? ''
  const player = athleteName(ev.participants?.[0]) || (ev.shortText?.split(' ')?.[0] ?? '')
  const assist = athleteName(ev.participants?.[1])
  const subOut = athleteName(ev.participants?.[1])

  let icon = null
  let color = 'var(--text-primary)'

  if (type === 'Goal' || ev.scoringPlay) {
    icon = '⚽'
    color = 'var(--green)'
  } else if (type === 'Yellow Card') {
    icon = <span style={{ display:'inline-block', width:11, height:15, background:'#f5c518', borderRadius:2 }} />
  } else if (type === 'Red Card') {
    icon = <span style={{ display:'inline-block', width:11, height:15, background:'var(--red)', borderRadius:2 }} />
  } else if (type === 'Substitution') {
    icon = <span style={{ color:'var(--blue)', fontWeight:700, fontSize:13 }}>⇄</span>
    color = 'var(--text-secondary)'
  } else if (type === 'Own Goal') {
    icon = '⚽'
    color = 'var(--red)'
  } else {
    return null
  }

  return (
    <div className={`tl-row${isHome ? '' : ' tl-row--away'}`}>
      {isHome ? (
        <>
          <div className="tl-side">
            <span className="tl-player" style={{ color }}>{player}</span>
            {(type === 'Goal' || ev.scoringPlay) && assist && <span className="tl-assist">Assist: {assist}</span>}
            {type === 'Substitution' && <span className="tl-assist">↓ {subOut}</span>}
          </div>
          <div className="tl-mid">
            <span className="tl-icon">{icon}</span>
            <span className="tl-min">{minute}</span>
          </div>
          <div className="tl-side" />
        </>
      ) : (
        <>
          <div className="tl-side" />
          <div className="tl-mid">
            <span className="tl-min">{minute}</span>
            <span className="tl-icon">{icon}</span>
          </div>
          <div className="tl-side tl-side--away">
            <span className="tl-player" style={{ color }}>{player}</span>
            {(type === 'Goal' || ev.scoringPlay) && assist && <span className="tl-assist">Assist: {assist}</span>}
            {type === 'Substitution' && <span className="tl-assist">↓ {subOut}</span>}
          </div>
        </>
      )}
    </div>
  )
}

// ── Review section ────────────────────────────────────────────────────────────
const BOT_REVIEWS = [
  { botId: 'bot1', rating: 5, text: 'Absolute masterclass. The movement off the ball was world class. One of those matches you tell your kids about.' },
  { botId: 'u3', rating: 4, text: 'Brilliant game. End to end action, both keepers worked hard. Goals were top quality.' },
  { botId: 'bot2', rating: 5, text: 'I was on the edge of my seat the entire match. This is what World Cup football is supposed to look like.' },
  { botId: 'u7', rating: 3, text: 'Decent match but the referee decisions were questionable. Still entertaining though.' },
  { botId: 'bot3', rating: 4, text: 'Great atmosphere, great football. The crowd lifted both teams. Pure World Cup magic.' },
]

function ReviewSection({ eventId }) {
  const { profile } = useProfile()
  const [reviews, setReviews] = useState(() => {
    const stored = getReviews(eventId)
    if (stored.length > 0) return stored
    // seed bot reviews for this match if none yet
    const seeded = BOT_REVIEWS.slice(0, 3).map((r, i) => {
      const bot = BOTS.find(b => b.id === r.botId)
      return {
        id: `botrev_${eventId}_${i}`,
        author: { name: bot.name, username: bot.username, avatar: bot.avatar },
        rating: r.rating,
        text: r.text,
        at: new Date(Date.now() - (i + 1) * 3600 * 2 * 1000).toISOString(),
      }
    })
    saveReviews(eventId, seeded)
    return seeded
  })
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const submit = () => {
    if (!rating) return
    const review = {
      id: Date.now(),
      author: {
        name: profile.name || 'You',
        username: profile.username || '@you',
        avatar: profile.avatar ?? null,
      },
      rating,
      text: text.trim(),
      at: new Date().toISOString(),
    }
    const next = [review, ...reviews]
    saveReviews(eventId, next)
    setReviews(next)
    setRating(0)
    setText('')
    setSubmitted(true)
  }

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null

  return (
    <div className="review-section">
      <div className="review-header">
        <p className="section-label">Fan Reviews</p>
        {avgRating && (
          <span className="review-avg">
            <span className="review-avg-star">★</span>{avgRating}
            <span className="review-avg-count"> ({reviews.length})</span>
          </span>
        )}
      </div>

      {!submitted ? (
        <div className="review-form">
          <p className="review-form-prompt">Rate this match</p>
          <StarRating value={rating} onChange={setRating} />
          <textarea
            className="review-textarea"
            placeholder="Share your thoughts... (optional)"
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={280}
            rows={2}
          />
          <button className={`review-submit${rating ? ' review-submit--active' : ''}`} onClick={submit} disabled={!rating}>
            Post Review
          </button>
        </div>
      ) : (
        <div className="review-thanks">Your review has been posted!</div>
      )}

      {reviews.length > 0 && (
        <div className="review-list">
          {reviews.map(r => (
            <div key={r.id} className="review-item">
              <div className="review-item-top">
                {r.author.avatar
                  ? <img src={r.author.avatar} className="review-avatar" alt={r.author.name} />
                  : <div className="review-avatar review-avatar--placeholder">{r.author.name[0]}</div>
                }
                <div className="review-item-meta">
                  <span className="review-item-name">{r.author.name}</span>
                  <span className="review-item-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                </div>
              </div>
              {r.text && <p className="review-item-text">{r.text}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Live chat ─────────────────────────────────────────────────────────────────
const LIVE_BOT_POOL = [
  { botId: 'bot1', texts: ['COME ON!! 🔥', 'What a move!!', 'Brazil style right there', 'Vinicius would score that easy', 'AMAZING save', 'He was clearly offside!!!', 'No way that was a foul 😤', 'This is WORLD CUP LEVEL', 'I am going insane watching this'] },
  { botId: 'bot2', texts: ['Atlas Lions energy 🦁', 'World Cup football hits different', 'I\'m losing my mind rn', 'GOOOOOAL!!!', 'The keeper was caught off guard', 'Morocco would defend that better', 'What a cross!!', 'Tactical masterpiece'] },
  { botId: 'bot3', texts: ['Football is life 🙌', 'African teams watching closely', 'This is why we tune in', 'What a tackle!', 'Pure chaos out there', 'Ghana fan but I respect this', 'End to end!'] },
  { botId: 'u3', texts: ['Super Eagles would eat 🦅', 'Nigeria fans tuned in', 'Osimhen would\'ve finished that', 'Unbelievable match', 'THIS IS WORLD CUP FOOTBALL', 'That goal came from NOWHERE', 'ref is blind 😭'] },
  { botId: 'u7', texts: ['La Celeste built different', 'Uruguay wouldn\'t concede that', 'Darwin Nunez watching and taking notes', 'Every match this tournament is 🔥', 'Can\'t look away', 'Come on step it up!', 'Great goalkeeping'] },
]

function LiveChat({ home, away }) {
  const { profile } = useProfile()
  const [messages, setMessages] = useState(() => {
    // seed a few opening messages
    return LIVE_BOT_POOL.slice(0, 3).map((b, i) => {
      const bot = BOTS.find(bt => bt.id === b.botId)
      return {
        id: i,
        botId: b.botId,
        from: 'bot',
        name: bot?.name ?? b.botId,
        avatar: bot?.avatar ?? null,
        text: b.texts[Math.floor(Math.random() * b.texts.length)],
      }
    })
  })
  const [text, setText] = useState('')
  const bottomRef = useRef()
  const counterRef = useRef(messages.length)

  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [messages])

  useEffect(() => {
    const interval = setInterval(() => {
      const pool = LIVE_BOT_POOL[Math.floor(Math.random() * LIVE_BOT_POOL.length)]
      const bot = BOTS.find(b => b.id === pool.botId)
      const msg = {
        id: ++counterRef.current,
        botId: pool.botId,
        from: 'bot',
        name: bot?.name ?? pool.botId,
        avatar: bot?.avatar ?? null,
        text: pool.texts[Math.floor(Math.random() * pool.texts.length)],
      }
      setMessages(prev => [...prev.slice(-40), msg])
    }, Math.random() * 4000 + 3000)
    return () => clearInterval(interval)
  }, [])

  const send = () => {
    if (!text.trim()) return
    const msg = {
      id: ++counterRef.current,
      from: 'me',
      name: profile.name || 'You',
      avatar: profile.avatar ?? null,
      text: text.trim(),
    }
    setMessages(prev => [...prev.slice(-40), msg])
    setText('')
  }

  return (
    <div className="livechat">
      <div className="livechat-header">
        <LiveDot />
        <span className="livechat-title">Live Chat</span>
        <span className="livechat-match">{home.abbr} vs {away.abbr}</span>
      </div>

      <div className="livechat-messages">
        {messages.map(m => (
          <div key={m.id} className={`lc-row${m.from === 'me' ? ' lc-row--me' : ''}`}>
            {m.from !== 'me' && (
              m.avatar
                ? <img src={m.avatar} className="lc-avatar" alt={m.name} />
                : <div className="lc-avatar lc-avatar--placeholder">{m.name[0]}</div>
            )}
            <div className="lc-bubble-wrap">
              {m.from !== 'me' && <span className="lc-name">{m.name}</span>}
              <div className={`lc-bubble${m.from === 'me' ? ' lc-bubble--me' : ''}`}>{m.text}</div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="livechat-composer">
        <input
          className="lc-input"
          placeholder="React to the match..."
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') send() }}
          maxLength={120}
        />
        <button className={`lc-send${text.trim() ? ' lc-send--active' : ''}`} onClick={send} disabled={!text.trim()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

// ── Full detail panel ─────────────────────────────────────────────────────────
function MatchDetails({ eventId, home, away, isLive, isPrevious }) {
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailTab, setDetailTab] = useState('Timeline')

  useEffect(() => {
    fetchMatchDetails(eventId)
      .then(d => setDetails(d))
      .catch(() => setDetails(null))
      .finally(() => setLoading(false))
  }, [eventId])

  const ytQuery = encodeURIComponent(`${home.name} vs ${away.name} FIFA World Cup 2026 highlights`)
  const ytUrl = `https://www.youtube.com/results?search_query=${ytQuery}`

  if (loading) return <div className="details-loading">Loading details...</div>
  if (!details) return <div className="details-loading">Details unavailable</div>

  const keyEvents = details.keyEvents ?? details.plays ?? []
  const timelineEvents = keyEvents
    .filter(p => {
      const t = p.type?.text ?? ''
      return t === 'Goal' || t === 'Yellow Card' || t === 'Red Card' || t === 'Substitution' || t === 'Own Goal' || p.scoringPlay
    })
    .sort((a, b) => (a.clock?.value ?? 0) - (b.clock?.value ?? 0))

  const bsTeams = details.boxscore?.teams ?? []
  const homeStats = bsTeams.find(t => t.homeAway === 'home')?.statistics ?? []
  const awayStats = bsTeams.find(t => t.homeAway === 'away')?.statistics ?? []
  const getStat = (arr, name) => arr.find(s => s.name === name || s.label === name)?.displayValue ?? arr.find(s => s.name === name || s.label === name)?.value ?? '–'

  const predictor = details.predictor
  const wpArr = details.winprobability ?? []
  let homeWin = predictor?.homeTeam?.gameProjection ?? null
  let awayWin = predictor?.awayTeam?.gameProjection ?? null
  let draw = null
  if (wpArr.length > 0) {
    const last = wpArr[wpArr.length - 1]
    homeWin = Math.round((last.homeWinPercentage ?? homeWin ?? 50) * 100) / 100
    awayWin = Math.round((1 - (last.homeWinPercentage ?? 0.5)) * 100 * 100) / 100
  }
  if (homeWin !== null && awayWin !== null) {
    draw = Math.max(0, 100 - homeWin - awayWin)
  }

  const rosters = details.rosters ?? []
  const homeRoster = rosters.find(r => r.homeAway === 'home')
  const awayRoster = rosters.find(r => r.homeAway === 'away')
  const starters = (roster) => (roster?.roster ?? []).filter(e => e.starter).sort((a, b) => (a.jersey ?? 99) - (b.jersey ?? 99))
  const subs = (roster) => (roster?.roster ?? []).filter(e => !e.starter).sort((a, b) => (a.jersey ?? 99) - (b.jersey ?? 99))

  const DETAIL_TABS = isPrevious ? ['Timeline', 'Lineup', 'Stats', 'Reviews'] : ['Timeline', 'Lineup', 'Stats']
  const hasTimeline = timelineEvents.length > 0
  const hasStats = homeStats.length > 0

  const STAT_ROWS = [
    ['Possession', 'possessionPct'],
    ['Shots', 'shotsTotal'],
    ['Shots on Target', 'shotsOnTarget'],
    ['Passes', 'totalPasses'],
    ['Fouls', 'foulsCommitted'],
    ['Corners', 'cornerKicks'],
    ['Yellow Cards', 'yellowCards'],
    ['Offsides', 'offsides'],
  ]

  return (
    <div className="match-details" onClick={e => e.stopPropagation()}>
      <div className="detail-tabs">
        {DETAIL_TABS.map(t => (
          <button key={t} className={`detail-tab${detailTab === t ? ' detail-tab--active' : ''}`} onClick={() => setDetailTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {detailTab === 'Timeline' && (
        <div className="tl-panel">
          <div className="tl-team-headers">
            <span className="tl-team-label">{home.abbr}</span>
            <span />
            <span className="tl-team-label tl-team-label--away">{away.abbr}</span>
          </div>
          {hasTimeline
            ? timelineEvents.map((ev, i) => <TimelineEvent key={i} ev={ev} homeTeamId={home.teamId} />)
            : <p className="details-loading">No events yet</p>
          }
        </div>
      )}

      {detailTab === 'Lineup' && (
        <div className="lineup-panel">
          {homeRoster || awayRoster ? (
            <>
              <div className="lineup-header-row">
                <span className="lineup-team-badge">
                  <img src={home.logo} className="lineup-flag-sm" alt={home.abbr} />
                  {home.abbr}
                  {homeRoster?.formation && <span className="lineup-formation">{homeRoster.formation}</span>}
                </span>
                <span className="lineup-team-badge lineup-team-badge--away">
                  {awayRoster?.formation && <span className="lineup-formation">{awayRoster.formation}</span>}
                  {away.abbr}
                  <img src={away.logo} className="lineup-flag-sm" alt={away.abbr} />
                </span>
              </div>
              <p className="lineup-section-title">Starting XI</p>
              <div className="lineup-columns">
                <div className="lineup-col">
                  {starters(homeRoster).map((e, i) => (
                    <div key={i} className="lineup-player-row">
                      {e.athlete?.headshot?.href
                        ? <img src={e.athlete.headshot.href} className="lineup-photo" alt="" />
                        : <div className="lineup-photo lineup-photo--blank" />
                      }
                      <span className="lineup-num">{e.jersey}</span>
                      <span className="lineup-name">{e.athlete?.shortName ?? e.athlete?.displayName}</span>
                    </div>
                  ))}
                </div>
                <div className="lineup-divider" />
                <div className="lineup-col lineup-col--away">
                  {starters(awayRoster).map((e, i) => (
                    <div key={i} className="lineup-player-row lineup-player-row--away">
                      <span className="lineup-name">{e.athlete?.shortName ?? e.athlete?.displayName}</span>
                      <span className="lineup-num">{e.jersey}</span>
                      {e.athlete?.headshot?.href
                        ? <img src={e.athlete.headshot.href} className="lineup-photo" alt="" />
                        : <div className="lineup-photo lineup-photo--blank" />
                      }
                    </div>
                  ))}
                </div>
              </div>
              {(subs(homeRoster).length > 0 || subs(awayRoster).length > 0) && (
                <>
                  <p className="lineup-section-title" style={{ marginTop: 14 }}>Substitutes</p>
                  <div className="lineup-columns">
                    <div className="lineup-col">
                      {subs(homeRoster).map((e, i) => (
                        <div key={i} className="lineup-player-row lineup-player-row--sub">
                          <span className="lineup-num sub-num">{e.jersey}</span>
                          <span className="lineup-name sub-name">{e.athlete?.shortName ?? e.athlete?.displayName}</span>
                        </div>
                      ))}
                    </div>
                    <div className="lineup-divider" />
                    <div className="lineup-col lineup-col--away">
                      {subs(awayRoster).map((e, i) => (
                        <div key={i} className="lineup-player-row lineup-player-row--sub lineup-player-row--away">
                          <span className="lineup-name sub-name">{e.athlete?.shortName ?? e.athlete?.displayName}</span>
                          <span className="lineup-num sub-num">{e.jersey}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <p className="details-loading">Lineup not available yet</p>
          )}
        </div>
      )}

      {detailTab === 'Stats' && (
        <div className="stats-panel">
          {homeWin !== null && draw !== null && (
            <WinProbBar homeTeam={home.abbr} awayTeam={away.abbr} homeWin={homeWin} draw={draw} awayWin={awayWin} />
          )}
          {hasStats ? (
            <div className="stats-block">
              <p className="section-label" style={{ marginBottom: 12 }}>Team Stats</p>
              <div className="stats-team-row">
                <span className="stats-team-name"><img src={home.logo} className="lineup-flag-sm" alt="" />{home.abbr}</span>
                <span />
                <span className="stats-team-name stats-team-name--away">{away.abbr}<img src={away.logo} className="lineup-flag-sm" alt="" /></span>
              </div>
              {STAT_ROWS.map(([label, key]) => {
                const hv = getStat(homeStats, key)
                const av = getStat(awayStats, key)
                if (hv === '–' && av === '–') return null
                const display = key === 'possessionPct' ? label + ' %' : label
                return <StatBar key={key} label={display} home={hv} away={av} />
              })}
            </div>
          ) : (
            <p className="details-loading" style={{ marginTop: 16 }}>Stats not available yet</p>
          )}
        </div>
      )}

      {detailTab === 'Reviews' && <ReviewSection eventId={eventId} />}

      <a href={ytUrl} target="_blank" rel="noreferrer" className="highlights-btn" onClick={e => e.stopPropagation()}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
          <path d="M23.5 6.2a3 3 0 00-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 00.5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 002.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 002.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8zM9.8 15.5V8.5l6.3 3.5-6.3 3.5z"/>
        </svg>
        Watch Highlights on YouTube
      </a>
    </div>
  )
}

// ── Match cards ───────────────────────────────────────────────────────────────
function LiveCard({ match }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="match-card match-card--live" onClick={() => setOpen(o => !o)}>
      <div className="match-card-header">
        <div className="match-meta">
          <LiveDot />
          <span className="match-minute">{match.clock}</span>
          <span className="match-group">{match.group}</span>
        </div>
        <span className="match-venue">{match.venue}</span>
      </div>
      <div className="match-scoreline">
        <Flag team={match.home} side="home" />
        <div className="match-score">
          <span>{match.home.score}</span>
          <span className="score-sep">–</span>
          <span>{match.away.score}</span>
        </div>
        <Flag team={match.away} side="away" />
      </div>
      <p className="expand-hint">{open ? 'Show less ▲' : 'Tap for details ▼'}</p>
      {open && (
        <>
          <MatchDetails eventId={match.id} home={match.home} away={match.away} isLive />
          <div onClick={e => e.stopPropagation()}>
            <LiveChat home={match.home} away={match.away} />
          </div>
        </>
      )}
    </div>
  )
}

function PreviousCard({ match }) {
  const [open, setOpen] = useState(false)
  const date = new Date(match.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return (
    <div className="match-card" onClick={() => setOpen(o => !o)}>
      <div className="match-card-header">
        <span className="match-group">{match.group}</span>
        <span className="match-venue">{date}</span>
      </div>
      <div className="match-scoreline">
        <Flag team={match.home} side="home" />
        <div className="match-score match-score--final">
          <span className={match.home.winner ? 'score-winner' : ''}>{match.home.score}</span>
          <span className="score-sep">–</span>
          <span className={match.away.winner ? 'score-winner' : ''}>{match.away.score}</span>
        </div>
        <Flag team={match.away} side="away" />
      </div>
      <p className="expand-hint">{open ? 'Show less ▲' : 'Tap for stats, highlights & reviews ▼'}</p>
      {open && <MatchDetails eventId={match.id} home={match.home} away={match.away} isPrevious />}
    </div>
  )
}

function UpcomingCard({ match }) {
  const dt = new Date(match.date)
  const date = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const time = dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  const [watching, setWatching] = useState(() => getWatchlist().some(w => w.id === match.id))

  const toggleWatch = (e) => {
    e.stopPropagation()
    const wl = getWatchlist()
    if (watching) {
      saveWatchlist(wl.filter(w => w.id !== match.id))
    } else {
      saveWatchlist([...wl, {
        id: match.id,
        home: { name: match.home.name, abbr: match.home.abbr, logo: match.home.logo },
        away: { name: match.away.name, abbr: match.away.abbr, logo: match.away.logo },
        date: match.date,
        group: match.group,
        venue: match.venue,
      }])
    }
    setWatching(w => !w)
    window.dispatchEvent(new Event('storage'))
  }

  return (
    <div className="match-card match-card--upcoming">
      <div className="match-card-header">
        <span className="match-group">{match.group}</span>
        <span className="match-venue">{match.venue}</span>
      </div>
      <div className="match-scoreline">
        <Flag team={match.home} side="home" />
        <div className="match-score match-score--upcoming">
          <span className="upcoming-date">{date}</span>
          <span className="upcoming-time">{time}</span>
        </div>
        <Flag team={match.away} side="away" />
      </div>
      <button className={`watchlist-btn${watching ? ' watchlist-btn--active' : ''}`} onClick={toggleWatch}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill={watching ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
        </svg>
        {watching ? 'On Watchlist' : 'Add to Watchlist'}
      </button>
    </div>
  )
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function Matches() {
  const [tab, setTab] = useState('Live')
  const [data, setData] = useState({ live: [], previous: [], upcoming: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchAllMatches()
      .then(setData)
      .catch(() => setError('Could not load matches. Check your connection.'))
      .finally(() => setLoading(false))
  }, [])

  const activeTab = tab

  return (
    <div className="screen matches-screen">
      <div className="matches-tabs">
        {TABS.map(t => (
          <button
            key={t}
            className={`matches-tab${activeTab === t ? ' matches-tab--active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'Live' && <LiveDot />}
            {t}
            {t === 'Live' && data.live.length > 0 && (
              <span className="tab-count">{data.live.length}</span>
            )}
          </button>
        ))}
      </div>

      <div className="matches-list">
        {loading && <p className="no-matches">Loading matches...</p>}
        {error && <p className="no-matches">{error}</p>}

        {!loading && !error && activeTab === 'Live' && (
          data.live.length > 0
            ? data.live.map(m => <LiveCard key={m.id} match={m} />)
            : <p className="no-matches">No live matches right now</p>
        )}
        {!loading && !error && activeTab === 'Previous' && (
          data.previous.length > 0
            ? data.previous.map(m => <PreviousCard key={m.id} match={m} />)
            : <p className="no-matches">No results yet</p>
        )}
        {!loading && !error && activeTab === 'Upcoming' && (
          data.upcoming.length > 0
            ? data.upcoming.map(m => <UpcomingCard key={m.id} match={m} />)
            : <p className="no-matches">No upcoming matches scheduled</p>
        )}
      </div>
    </div>
  )
}
