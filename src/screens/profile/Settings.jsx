import { useState } from 'react'
import './Settings.css'

function Toggle({ value, onChange }) {
  return (
    <button
      className={`settings-toggle${value ? ' settings-toggle--on' : ''}`}
      onClick={() => onChange(!value)}
      aria-pressed={value}
    >
      <span className="settings-toggle-thumb" />
    </button>
  )
}

function SettingsRow({ label, subtitle, right, danger, onClick }) {
  return (
    <button className={`settings-row${danger ? ' settings-row--danger' : ''}`} onClick={onClick}>
      <div className="settings-row-left">
        <p className="settings-row-label">{label}</p>
        {subtitle && <p className="settings-row-sub">{subtitle}</p>}
      </div>
      <div className="settings-row-right">{right}</div>
    </button>
  )
}

export default function Settings({ onClose, onEditProfile }) {
  const [notifications, setNotifications] = useState(true)
  const [showChangePw, setShowChangePw] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  return (
    <div className="settings-overlay">
      <div className="settings-sheet">
        <div className="settings-header">
          <button className="settings-back" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <p className="settings-title">Settings</p>
          <span style={{ width: 32 }} />
        </div>

        <div className="settings-body">
          <p className="settings-section-label">Account</p>
          <div className="settings-group">
            <SettingsRow
              label="Edit Profile"
              subtitle="Name, photo, bio, favourite teams"
              right={<ChevronRight />}
              onClick={() => { onClose(); onEditProfile() }}
            />
            <SettingsRow
              label="Change Password"
              right={<ChevronRight />}
              onClick={() => setShowChangePw(true)}
            />
          </div>

          <p className="settings-section-label">Preferences</p>
          <div className="settings-group">
            <SettingsRow
              label="Push Notifications"
              subtitle="Goals, match start, friend requests"
              right={<Toggle value={notifications} onChange={setNotifications} />}
            />
          </div>

          <p className="settings-section-label">Privacy & Safety</p>
          <div className="settings-group">
            <SettingsRow label="Blocked Users" right={<ChevronRight />} onClick={() => {}} />
            <SettingsRow label="Report a Problem" right={<ChevronRight />} onClick={() => {}} />
          </div>

          <p className="settings-section-label">About</p>
          <div className="settings-group">
            <SettingsRow label="Terms of Service" right={<ChevronRight />} onClick={() => {}} />
            <SettingsRow label="Privacy Policy" right={<ChevronRight />} onClick={() => {}} />
            <SettingsRow label="Version" right={<span className="settings-version">1.0.0</span>} />
          </div>

          <div className="settings-group settings-group--spaced">
            <SettingsRow label="Log Out" right={<ChevronRight />} onClick={() => {}} />
            <SettingsRow
              label="Delete Account"
              danger
              onClick={() => setShowDelete(true)}
            />
          </div>
        </div>
      </div>

      {showChangePw && (
        <div className="modal-overlay" onClick={() => setShowChangePw(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <p className="modal-title">Change Password</p>
            <input className="modal-input" type="password" placeholder="Current password" />
            <input className="modal-input" type="password" placeholder="New password" />
            <input className="modal-input" type="password" placeholder="Confirm new password" />
            <button className="modal-btn modal-btn--primary" onClick={() => setShowChangePw(false)}>Update</button>
            <button className="modal-btn" onClick={() => setShowChangePw(false)}>Cancel</button>
          </div>
        </div>
      )}

      {showDelete && (
        <div className="modal-overlay" onClick={() => setShowDelete(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <p className="modal-title">Delete Account</p>
            <p className="modal-body">This will permanently delete your account and all your data. This cannot be undone.</p>
            <button className="modal-btn modal-btn--danger" onClick={() => setShowDelete(false)}>Delete Account</button>
            <button className="modal-btn" onClick={() => setShowDelete(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)' }}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}
