import { useState, useEffect } from 'react'
import { seedBots } from './data/bots'
import BottomNav from './components/BottomNav'
import TopBar from './components/TopBar'
import Feed from './screens/Feed'
import Matches from './screens/Matches'
import Post from './screens/Post'
import Discover from './screens/Discover'
import Profile from './screens/Profile'
import Messages from './screens/Messages'
import './App.css'

const screens = {
  feed: Feed,
  matches: Matches,
  post: Post,
  discover: Discover,
  profile: Profile,
  messages: Messages,
}

// Screens that should hide the bottom nav
const HIDE_NAV = new Set(['messages'])

export default function App() {
  const [active, setActive] = useState('feed')

  useEffect(() => { seedBots() }, [])

  const Screen = screens[active]
  const navVisible = !HIDE_NAV.has(active)

  return (
    <>
      <TopBar screen={active} onMessages={() => setActive('messages')} onBack={() => setActive('feed')} />
      <Screen onNavigate={setActive} />
      {navVisible && <BottomNav active={active} onNavigate={setActive} />}
    </>
  )
}
