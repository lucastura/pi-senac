import { useEffect, useState } from 'react'
import {
  User, Lock, Bell, Palette,
  Save, Eye, EyeOff, CheckCircle,
  Shield, Stethoscope, ClipboardList,
  Sun, Moon, Monitor,
} from 'lucide-react'
import { settingsApi } from '../../mock/api'
import { useAuth }     from '../../context/AuthContext'
import { useTheme }    from '../../context/ThemeContext'
import PageHeader      from '../../components/PageHeader'
import Button          from '../../components/Button'
import FormField       from '../../components/FormField'
import Badge           from '../../components/Badge'
import { inputStyle }  from '../../styles/inputStyle'

// ── Section card wrapper ──────────────────────────────────
function SettingsSection({ title, subtitle, icon: Icon, iconColor, children }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-sm)',
      overflow: 'hidden',
    }}>
      {/* Section Header */}
      <div style={{
        padding: '1.1rem 1.5rem',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', gap: '0.65rem',
        background: 'var(--color-surface-alt)',
      }}>
        {Icon && (
          <div style={{
            background: (iconColor || 'var(--color-primary)') + '18',
            borderRadius: 'var(--radius-sm)',
            padding: '0.35rem',
            display: 'flex', alignItems: 'center',
          }}>
            <Icon size={17} color={iconColor || 'var(--color-primary)'} />
          </div>
        )}
        <div>
          <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-text)' }}>
            {title}
          </h2>
          {subtitle && (
            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.1rem' }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Section Body */}
      <div style={{ padding: '1.5rem' }}>
        {children}
      </div>
    </div>
  )
}

// ── Toggle row ────────────────────────────────────────────
function ToggleRow({ label, subtitle, checked, onChange }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0.85rem 0',
      borderBottom: '1px solid var(--color-border)',
    }}>
      <div>
        <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)' }}>
          {label}
        </p>
        {subtitle && (
          <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.15rem' }}>
            {subtitle}
          </p>
        )}
      </div>
      <button
        onClick={() => onChange(!checked)}
        style={{
          width: '44px', height: '24px',
          borderRadius: '99px',
          background: checked ? 'var(--color-primary)' : 'var(--color-border)',
          border: 'none', cursor: 'pointer',
          position: 'relative',
          transition: 'background 0.2s ease',
          flexShrink: 0,
        }}
      >
        <div style={{
          position: 'absolute',
          top: '3px',
          left: checked ? '23px' : '3px',
          width: '18px', height: '18px',
          borderRadius: '50%',
          background: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          transition: 'left 0.2s ease',
        }} />
      </button>
    </div>
  )
}

// ── Theme option button ───────────────────────────────────
function ThemeOption({ label, icon: Icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, padding: '0.85rem 0.5rem',
        borderRadius: 'var(--radius-md)',
        border: `2px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
        background: active ? 'rgba(37,99,235,0.07)' : 'var(--color-surface-alt)',
        color: active ? 'var(--color-primary)' : 'var(--color-text-muted)',
        cursor: 'pointer',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '0.4rem',
        fontWeight: 600, fontSize: '0.82rem',
        transition: 'all 0.2s ease',
      }}
    >
      <Icon size={20} />
      {label}
    </button>
  )
}

// ── Role info map ─────────────────────────────────────────
const roleInfo = {
  admin:  { label: 'Admin',  variant: 'danger',  icon: Shield,        desc: 'Full system access including user management.' },
  doctor: { label: 'Doctor', variant: 'primary', icon: Stethoscope,   desc: 'Access to dashboard and reports only.'          },
  staff:  { label: 'Staff',  variant: 'warning', icon: ClipboardList, desc: 'Access to inventory and point of sale.'         },
}

export default function SettingsPage() {
  const { user, login } = useAuth()
  const { theme, toggleTheme } = useTheme()

  // ── Profile form ──────────────────────────────────────
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' })
  const [profileSaving,  setProfileSaving]  = useState(false)
  const [profileSuccess, setProfileSuccess] = useState(false)

  // ── Password form ─────────────────────────────────────
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNext,    setShowNext]    = useState(false)
  const [pwError,     setPwError]     = useState('')
  const [pwSuccess,   setPwSuccess]   = useState(false)
  const [pwSaving,    setPwSaving]    = useState(false)

  // ── Notifications ─────────────────────────────────────
  const [notifs,        setNotifs]        = useState(null)
  const [notifsSaving,  setNotifsSaving]  = useState(false)
  const [notifsSuccess, setNotifsSuccess] = useState(false)

  useEffect(() => {
    settingsApi.getPreferences().then(p => setNotifs(p.notifications))
  }, [])

  // ── Profile save ──────────────────────────────────────
  const handleProfileSave = async () => {
    setProfileSaving(true)
    setProfileSuccess(false)
    await settingsApi.updateProfile(profile)
    setProfileSaving(false)
    setProfileSuccess(true)
    setTimeout(() => setProfileSuccess(false), 3000)
  }

  // ── Password change ───────────────────────────────────
  const handlePasswordChange = async () => {
    setPwError('')
    setPwSuccess(false)
    if (!passwords.current) return setPwError('Please enter your current password.')
    if (!passwords.next)    return setPwError('Please enter a new password.')
    if (passwords.next !== passwords.confirm) return setPwError('New passwords do not match.')
    setPwSaving(true)
    try {
      await settingsApi.changePassword(passwords.current, passwords.next)
      setPwSuccess(true)
      setPasswords({ current: '', next: '', confirm: '' })
      setTimeout(() => setPwSuccess(false), 3500)
    } catch (err) {
      setPwError(err.message)
    } finally {
      setPwSaving(false)
    }
  }

  // ── Notification toggle ───────────────────────────────
  const handleNotifToggle = async (key, value) => {
    const updated = { ...notifs, [key]: value }
    setNotifs(updated)
    setNotifsSaving(true)
    setNotifsSuccess(false)
    await settingsApi.updatePreferences({ notifications: updated })
    setNotifsSaving(false)
    setNotifsSuccess(true)
    setTimeout(() => setNotifsSuccess(false), 2000)
  }

  const role = roleInfo[user?.role] || roleInfo.staff
  const RoleIcon = role.icon

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '760px' }}>

      <PageHeader
        title="Settings"
        subtitle="Manage your profile, security, and application preferences."
      />

      {/* ── Account Overview ── */}
      <SettingsSection
        title="Account Overview"
        subtitle="Your current account information and role."
        icon={User}
        iconColor="var(--color-primary)"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: '1.5rem',
            flexShrink: 0,
          }}>
            {user?.name?.charAt(0)}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-text)' }}>
              {user?.name}
            </p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginBottom: '0.4rem' }}>
              {user?.email}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <RoleIcon size={14} color="var(--color-primary)" />
              <Badge label={role.label} variant={role.variant} />
              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                — {role.desc}
              </span>
            </div>
          </div>
        </div>
      </SettingsSection>

      {/* ── Profile Settings ── */}
      <SettingsSection
        title="Profile Information"
        subtitle="Update your display name and email address."
        icon={User}
        iconColor="var(--color-accent)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <FormField label="Full Name" required>
              <input
                style={inputStyle}
                value={profile.name}
                onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                placeholder="Your full name"
              />
            </FormField>
            <FormField label="Email Address" required>
              <input
                style={inputStyle}
                type="email"
                value={profile.email}
                onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                placeholder="your@email.com"
              />
            </FormField>
          </div>

          {profileSuccess && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              color: 'var(--color-success)', fontSize: '0.85rem', fontWeight: 600,
              background: 'rgba(22,163,74,0.08)',
              border: '1px solid rgba(22,163,74,0.25)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.6rem 0.9rem',
            }}>
              <CheckCircle size={16} /> Profile updated successfully.
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="primary"
              icon={profileSaving ? undefined : Save}
              onClick={handleProfileSave}
              disabled={profileSaving}
            >
              {profileSaving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </div>
      </SettingsSection>

      {/* ── Password ── */}
      <SettingsSection
        title="Change Password"
        subtitle="Use a strong password you don't use anywhere else."
        icon={Lock}
        iconColor="var(--color-warning)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Current password */}
          <FormField label="Current Password" required>
            <div style={{ position: 'relative' }}>
              <input
                style={{ ...inputStyle, paddingRight: '2.5rem' }}
                type={showCurrent ? 'text' : 'password'}
                value={passwords.current}
                onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))}
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(v => !v)}
                style={{
                  position: 'absolute', right: '0.75rem', top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none', border: 'none',
                  color: 'var(--color-text-muted)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center',
                }}
              >
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </FormField>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {/* New password */}
            <FormField label="New Password" required>
              <div style={{ position: 'relative' }}>
                <input
                  style={{ ...inputStyle, paddingRight: '2.5rem' }}
                  type={showNext ? 'text' : 'password'}
                  value={passwords.next}
                  onChange={e => setPasswords(p => ({ ...p, next: e.target.value }))}
                  placeholder="Min. 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowNext(v => !v)}
                  style={{
                    position: 'absolute', right: '0.75rem', top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none',
                    color: 'var(--color-text-muted)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  {showNext ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </FormField>

            {/* Confirm password */}
            <FormField label="Confirm New Password" required>
              <input
                style={{
                  ...inputStyle,
                  borderColor: passwords.confirm && passwords.confirm !== passwords.next
                    ? 'var(--color-danger)'
                    : undefined,
                }}
                type="password"
                value={passwords.confirm}
                onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                placeholder="Repeat new password"
              />
            </FormField>
          </div>

          {/* Password strength indicator */}
          {passwords.next && (
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
                Password strength
              </p>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[1, 2, 3, 4].map(lvl => {
                  const strength = passwords.next.length >= 10
                    ? 4 : passwords.next.length >= 8
                    ? 3 : passwords.next.length >= 6
                    ? 2 : 1
                  const colors = ['var(--color-danger)', 'var(--color-warning)', 'var(--color-primary)', 'var(--color-success)']
                  return (
                    <div key={lvl} style={{
                      flex: 1, height: '5px', borderRadius: '99px',
                      background: lvl <= strength ? colors[strength - 1] : 'var(--color-border)',
                      transition: 'background 0.3s ease',
                    }} />
                  )
                })}
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                {passwords.next.length < 6  && 'Too short'}
                {passwords.next.length >= 6  && passwords.next.length < 8  && 'Weak — try longer'}
                {passwords.next.length >= 8  && passwords.next.length < 10 && 'Good — add more characters'}
                {passwords.next.length >= 10 && 'Strong password'}
              </p>
            </div>
          )}

          {pwError && (
            <div style={{
              color: 'var(--color-danger)', fontSize: '0.82rem', fontWeight: 500,
              background: 'rgba(220,38,38,0.08)',
              border: '1px solid rgba(220,38,38,0.2)',
              borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem',
            }}>
              {pwError}
            </div>
          )}

          {pwSuccess && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              color: 'var(--color-success)', fontSize: '0.85rem', fontWeight: 600,
              background: 'rgba(22,163,74,0.08)',
              border: '1px solid rgba(22,163,74,0.25)',
              borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem',
            }}>
              <CheckCircle size={16} /> Password changed successfully.
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="primary"
              icon={Lock}
              onClick={handlePasswordChange}
              disabled={pwSaving}
            >
              {pwSaving ? 'Updating...' : 'Update Password'}
            </Button>
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            💡 Demo hint: the current password is <strong>123456</strong>
          </p>
        </div>
      </SettingsSection>

      {/* ── Appearance ── */}
      <SettingsSection
        title="Appearance"
        subtitle="Choose your preferred color theme."
        icon={Palette}
        iconColor="var(--color-accent)"
      >
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <ThemeOption
            label="Light"
            icon={Sun}
            active={theme === 'light'}
            onClick={() => theme !== 'light' && toggleTheme()}
          />
          <ThemeOption
            label="Dark"
            icon={Moon}
            active={theme === 'dark'}
            onClick={() => theme !== 'dark' && toggleTheme()}
          />
          <ThemeOption
            label="System"
            icon={Monitor}
            active={false}
            onClick={() => {}}
          />
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.75rem' }}>
          System theme detection is not active in this demo — toggle manually using Light or Dark.
        </p>
      </SettingsSection>

      {/* ── Notifications ── */}
      <SettingsSection
        title="Notification Preferences"
        subtitle="Control which alerts and digests you receive."
        icon={Bell}
        iconColor="var(--color-success)"
      >
        {notifs ? (
          <div>
            <ToggleRow
              label="Low Stock Alerts"
              subtitle="Get notified when a product drops below minimum stock."
              checked={notifs.lowStockAlerts}
              onChange={v => handleNotifToggle('lowStockAlerts', v)}
            />
            <ToggleRow
              label="New Sale Alerts"
              subtitle="Receive a notification for every completed transaction."
              checked={notifs.newSaleAlerts}
              onChange={v => handleNotifToggle('newSaleAlerts', v)}
            />
            <ToggleRow
              label="User Login Alerts"
              subtitle="Be notified when a new user logs into the system."
              checked={notifs.userLoginAlerts}
              onChange={v => handleNotifToggle('userLoginAlerts', v)}
            />
            <ToggleRow
              label="Weekly Reports"
              subtitle="Receive a weekly summary of sales and inventory."
              checked={notifs.weeklyReports}
              onChange={v => handleNotifToggle('weeklyReports', v)}
            />
            <div style={{ borderBottom: 'none' }}>
              <ToggleRow
                label="Email Digest"
                subtitle="Receive daily email summaries of clinic activity."
                checked={notifs.emailDigest}
                onChange={v => handleNotifToggle('emailDigest', v)}
              />
            </div>

            {notifsSuccess && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                color: 'var(--color-success)', fontSize: '0.82rem', fontWeight: 600,
                marginTop: '1rem',
              }}>
                <CheckCircle size={15} /> Preferences saved automatically.
              </div>
            )}
          </div>
        ) : (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            Loading preferences...
          </p>
        )}
      </SettingsSection>

      {/* ── Danger Zone ── */}
      <SettingsSection
        title="Danger Zone"
        subtitle="Irreversible actions — proceed with caution."
        icon={Shield}
        iconColor="var(--color-danger)"
      >
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem',
          padding: '1rem',
          border: '1px solid rgba(220,38,38,0.25)',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(220,38,38,0.04)',
        }}>
          <div>
            <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text)' }}>
              Reset All Demo Data
            </p>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
              Clears all runtime sales and users. Restores original mock data on next refresh.
            </p>
          </div>
          <Button variant="danger" size="sm">
            Reset Data
          </Button>
        </div>
      </SettingsSection>

    </div>
  )
}