const RAPIDAPI_KEY = '8ec0c60d09mshee27251f752d5eep1c24f7jsn6abeff7c9546'
const WC_HOST = 'world-cup-2026.p.rapidapi.com'
const WC_BASE = 'https://world-cup-2026.p.rapidapi.com/world-cup-2026'

const headers = {
  'Content-Type': 'application/json',
  'x-rapidapi-host': WC_HOST,
  'x-rapidapi-key': RAPIDAPI_KEY,
}

export async function fetchTeams() {
  const res = await fetch(`${WC_BASE}/teams`, { headers })
  const data = await res.json()
  return data.teams ?? []
}

export async function fetchPlayers(teamId) {
  const res = await fetch(`${WC_BASE}/players?teamId=${teamId}`, { headers })
  const data = await res.json()
  return data.players ?? []
}
