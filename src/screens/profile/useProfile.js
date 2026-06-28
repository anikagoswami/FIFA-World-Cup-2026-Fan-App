import { useState, useEffect } from 'react'

const DEFAULT_PROFILE = {
  name: 'Your Name',
  username: '@username',
  bio: '',
  city: '',
  avatar: null,
  banner: null,
  status: null,
  statusExpiry: null,
  favoriteTeams: [],
  favoritePlayers: [],
  friends: 0,
}

function load() {
  try {
    const raw = localStorage.getItem('ciyh_profile')
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE
  } catch {
    return DEFAULT_PROFILE
  }
}

function save(profile) {
  localStorage.setItem('ciyh_profile', JSON.stringify(profile))
}

export function useProfile() {
  const [profile, setProfile] = useState(load)

  const update = (patch) => {
    setProfile(prev => {
      const next = { ...prev, ...patch }
      save(next)
      return next
    })
  }

  // Clear expired status
  useEffect(() => {
    if (profile.statusExpiry && Date.now() > profile.statusExpiry) {
      update({ status: null, statusExpiry: null })
    }
  }, [profile.statusExpiry])

  const setStatus = (text) => {
    update({
      status: text || null,
      statusExpiry: text ? Date.now() + 24 * 60 * 60 * 1000 : null,
    })
  }

  return { profile, update, setStatus }
}
