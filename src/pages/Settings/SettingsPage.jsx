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
import { useLanguage } from '../../context/LanguageContext'
import { useToast }    from '../../context/ToastContext'
import PageHeader      from '../../components/layout/PageHeader'
import Button          from '../../components/ui/Button'
import FormField       from '../../components/forms/FormField'
import Badge           from '../../components/ui/Badge'
import PageWrapper     from '../../components/layout/PageWrapper'
import { inputStyle }  from '../../styles/inputStyle'

function SettingsSection({ title, subtitle, icon: Icon, iconColor, children }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-sm)',
      overflow: 'hidden',
    }}>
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
      <div style={{ padding: '1.5rem' }}>{children}</div>
    </div>
  )
}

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

export default function SettingsPage() {
  const { user }               = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { t }                  = useLanguage()
  const { success, error }     = useToast()

  const roleInfo = {
    admin:  { label: t.admins,  variant: 'danger',  icon: Shield,        desc: t.adminDesc  },
    doctor: { label: t.doctors, variant: 'primary', icon: Stethoscope,   desc: t.doctorDesc },
    staff:  { label: t.staff,   variant: 'warning', icon: ClipboardList, desc: t.staffDesc  },
  }

  const [profile,       setProfile]       = useState({ name: user?.name || '', email: user?.email || '' })
  const [profileSaving, setProfileSaving] = useState(false)
  const [passwords,     setPasswords]     = useState({ current: '', next: '', confirm: '' })
  const [showCurrent,   setShowCurrent]   = useState(false)
  const [showNext,      setShowNext]      = useState(false)
  const [pwError,       setPwError]       = useState('')
  const [pwSaving,      setPwSaving]      = useState(false)
  const [notifs,        setNotifs]        = useState(null)

  useEffect(() => {
    settingsApi.getPreferences().then(p => setNotifs(p.notifications))
  }, [])

  const handleProfileSave = async () => {
    setProfileSaving(true)
    await settingsApi.updateProfile(profile)
    setProfileSaving(false)
    success(t.profileUpdated)
  }

  const handlePasswordChange = async () => {
    setPwError('')
    if (!passwords.current) return setPwError(t.enterCurrentPw)
    if (!passwords.next)    return setPwError(t.enterNewPw)
    if (passwords.next !== passwords.confirm) return setPwError(t.passwordMismatch)
    setPwSaving(true)
    try {
      await settingsApi.changePassword(passwords.current, passwords.next)
      success(t.passwordChanged)
      setPasswords({ current: '', next: '', confirm: '' })
    } catch {
      error(t.wrongCurrentPw)
      setPwError(t.wrongCurrentPw)
    } finally {
      setPwSaving(false)
    }
  }

  const handleNotifToggle = async (key, value) => {
    const updated = { ...notifs, [key]: value }
    setNotifs(updated)
    await settingsApi.updatePreferences({ notifications: updated })
    success(t.preferencesSaved)
  }

  const role     = roleInfo[user?.role] || roleInfo.staff
  const RoleIcon = role.icon

  return (
    <PageWrapper>
      <PageHeader title={t.settingsTitle} subtitle={t.settingsSubtitle} />

      {/* Account Overview */}
      <SettingsSection
        title={t.accountOverview}
        subtitle={t.accountOverviewSub}
        icon={User}
        iconColor="var(--color-primary)"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: '1.5rem', flexShrink: 0,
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

      {/* Profile */}
      <SettingsSection
        title={t.profileInfo}
        subtitle={t.profileInfoSub}
        icon={User}
        iconColor="var(--color-accent)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <FormField label={t.fullName} required>
              <input
                style={inputStyle}
                value={profile.name}
                onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
              />
            </FormField>
            <FormField label={t.emailAddress} required>
              <input
                style={inputStyle}
                type="email"
                value={profile.email}
                onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
              />
            </FormField>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="primary"
              icon={profileSaving ? undefined : Save}
              onClick={handleProfileSave}
              disabled={profileSaving}
            >
              {profileSaving ? t.saving : t.saveProfile}
            </Button>
          </div>
        </div>
      </SettingsSection>

      {/* Password */}
      <SettingsSection
        title={t.changePassword}
        subtitle={t.changePasswordSub}
        icon={Lock}
        iconColor="var(--color-warning)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <FormField label={t.currentPassword} required>
            <div style={{ position: 'relative' }}>
              <input
                style={{ ...inputStyle, paddingRight: '2.5rem' }}
                type={showCurrent ? 'text' : 'password'}
                value={passwords.current}
                onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))}
                placeholder="••••••"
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
            <FormField label={t.newPassword} required>
              <div style={{ position: 'relative' }}>
                <input
                  style={{ ...inputStyle, paddingRight: '2.5rem' }}
                  type={showNext ? 'text' : 'password'}
                  value={passwords.next}
                  onChange={e => setPasswords(p => ({ ...p, next: e.target.value }))}
                  placeholder="Mín. 6 caracteres"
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

            <FormField label={t.confirmNewPassword} required>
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
                placeholder="Repita a nova senha"
              />
            </FormField>
          </div>

          {/* Password strength */}
          {passwords.next && (
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
                {t.passwordStrength}
              </p>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[1,2,3,4].map(lvl => {
                  const strength =
                    passwords.next.length >= 10 ? 4 :
                    passwords.next.length >= 8  ? 3 :
                    passwords.next.length >= 6  ? 2 : 1
                  const colors = [
                    'var(--color-danger)',
                    'var(--color-warning)',
                    'var(--color-primary)',
                    'var(--color-success)',
                  ]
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
                {passwords.next.length < 6  ? t.tooShort :
                 passwords.next.length < 8  ? t.weak     :
                 passwords.next.length < 10 ? t.good     : t.strong}
              </p>
            </div>
          )}

          {pwError && (
            <div style={{
              color: 'var(--color-danger)', fontSize: '0.82rem',
              background: 'rgba(220,38,38,0.08)',
              border: '1px solid rgba(220,38,38,0.2)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.6rem 0.9rem',
            }}>
              {pwError}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="primary"
              icon={Lock}
              onClick={handlePasswordChange}
              disabled={pwSaving}
            >
              {pwSaving ? t.updating : t.updatePassword}
            </Button>
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            {t.demoHint}
          </p>
        </div>
      </SettingsSection>

      {/* Appearance */}
      <SettingsSection
        title={t.appearance}
        subtitle={t.appearanceSub}
        icon={Palette}
        iconColor="var(--color-accent)"
      >
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <ThemeOption
            label={t.lightTheme}
            icon={Sun}
            active={theme === 'light'}
            onClick={() => theme !== 'light' && toggleTheme()}
          />
          <ThemeOption
            label={t.darkTheme}
            icon={Moon}
            active={theme === 'dark'}
            onClick={() => theme !== 'dark' && toggleTheme()}
          />
          <ThemeOption
            label={t.systemTheme}
            icon={Monitor}
            active={false}
            onClick={() => {}}
          />
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.75rem' }}>
          {t.systemThemeNote}
        </p>
      </SettingsSection>

      {/* Notifications */}
      <SettingsSection
        title={t.notifications}
        subtitle={t.notificationsSub}
        icon={Bell}
        iconColor="var(--color-success)"
      >
        {notifs ? (
          <div>
            <ToggleRow
              label={t.lowStockAlertsLabel}
              subtitle={t.lowStockAlertsSub}
              checked={notifs.lowStockAlerts}
              onChange={v => handleNotifToggle('lowStockAlerts', v)}
            />
            <ToggleRow
              label={t.newSaleAlertsLabel}
              subtitle={t.newSaleAlertsSub}
              checked={notifs.newSaleAlerts}
              onChange={v => handleNotifToggle('newSaleAlerts', v)}
            />
            <ToggleRow
              label={t.userLoginAlertsLabel}
              subtitle={t.userLoginAlertsSub}
              checked={notifs.userLoginAlerts}
              onChange={v => handleNotifToggle('userLoginAlerts', v)}
            />
            <ToggleRow
              label={t.weeklyReportsLabel}
              subtitle={t.weeklyReportsSub}
              checked={notifs.weeklyReports}
              onChange={v => handleNotifToggle('weeklyReports', v)}
            />
            <ToggleRow
              label={t.emailDigestLabel}
              subtitle={t.emailDigestSub}
              checked={notifs.emailDigest}
              onChange={v => handleNotifToggle('emailDigest', v)}
            />
          </div>
        ) : (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            {t.loading}
          </p>
        )}
      </SettingsSection>

      {/* Danger Zone */}
      <SettingsSection
        title={t.dangerZone}
        subtitle={t.dangerZoneSub}
        icon={Shield}
        iconColor="var(--color-danger)"
      >
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '1rem',
          padding: '1rem',
          border: '1px solid rgba(220,38,38,0.25)',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(220,38,38,0.04)',
        }}>
          <div>
            <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text)' }}>
              {t.resetData}
            </p>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
              {t.resetDataSub}
            </p>
          </div>
          <Button variant="danger" size="sm">{t.resetDataBtn}</Button>
        </div>
      </SettingsSection>
    </PageWrapper>
  )
}