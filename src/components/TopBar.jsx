import './TopBar.css'

export default function TopBar({ screen, onMessages, onBack }) {
  const showMessages = screen === 'feed' || screen === 'discover'
  const showBack = screen === 'messages'

  const titles = {
    feed: 'Cup In Your Hands',
    matches: 'Matches',
    post: 'New Post',
    discover: 'Discover',
    profile: 'Profile',
    messages: 'Messages',
  }

  return (
    <header className="top-bar">
      {showBack ? (
        <button className="top-bar-action top-bar-back" onClick={onBack} aria-label="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
      ) : (
        <span style={{ width: 32 }} />
      )}

      <span className={`top-bar-title${screen === 'feed' ? ' top-bar-title--brand' : ''}`}>
        {titles[screen] ?? 'Cup In Your Hands'}
      </span>

      {showMessages ? (
        <button className="top-bar-action" onClick={onMessages} aria-label="Messages">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
        </button>
      ) : (
        <span style={{ width: 32 }} />
      )}
    </header>
  )
}
