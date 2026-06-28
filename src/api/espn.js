const BASE = 'https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world'

function toDateStr(date) {
  return date.toISOString().slice(0, 10).replace(/-/g, '')
}

function parseEvent(e) {
  const comp = e.competitions[0]
  const status = comp.status.type
  const teams = comp.competitors
  const home = teams.find(t => t.homeAway === 'home')
  const away = teams.find(t => t.homeAway === 'away')
  return {
    id: e.id,
    date: e.date,
    name: e.name,
    group: comp.altGameNote ?? '',
    venue: comp.venue ? `${comp.venue.fullName}, ${comp.venue.address?.city ?? ''}` : '',
    status: status.state,       // 'pre' | 'in' | 'post'
    statusDetail: status.detail, // 'FT', '67\'', 'Jun 17 6:00 PM'
    clock: comp.status.displayClock,
    period: comp.status.period,
    home: {
      id: home.id,
      teamId: home.team.id,
      name: home.team.displayName,
      abbr: home.team.abbreviation,
      logo: home.team.logo,
      score: home.score ?? '-',
      winner: home.winner ?? false,
    },
    away: {
      id: away.id,
      teamId: away.team.id,
      name: away.team.displayName,
      abbr: away.team.abbreviation,
      logo: away.team.logo,
      score: away.score ?? '-',
      winner: away.winner ?? false,
    },
  }
}

export async function fetchScoreboard(date) {
  const dateStr = date ? toDateStr(date) : ''
  const url = dateStr
    ? `${BASE}/scoreboard?dates=${dateStr}`
    : `${BASE}/scoreboard`
  const res = await fetch(url)
  const data = await res.json()
  return (data.events ?? []).map(parseEvent)
}

// Returns live + recent past + upcoming across a range of dates
export async function fetchAllMatches() {
  const today = new Date()
  const dates = []
  for (let i = -5; i <= 5; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    dates.push(d)
  }

  const results = await Promise.all(dates.map(d => fetchScoreboard(d).catch(() => [])))
  const all = results.flat()

  // Dedupe by id
  const seen = new Set()
  const unique = all.filter(e => {
    if (seen.has(e.id)) return false
    seen.add(e.id)
    return true
  })

  const live = unique.filter(e => e.status === 'in')
  const previous = unique.filter(e => e.status === 'post').reverse()
  const upcoming = unique.filter(e => e.status === 'pre')

  return { live, previous, upcoming }
}

export async function fetchMatchDetails(eventId) {
  const res = await fetch(`${BASE}/summary?event=${eventId}`)
  return res.json()
}
