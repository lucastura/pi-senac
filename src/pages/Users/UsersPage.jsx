import { useEffect, useState, useMemo } from 'react'
import {
  Users, UserPlus, Shield, Stethoscope,
  ClipboardList, ToggleLeft, ToggleRight, Trash2
} from 'lucide-react'
import { usersApi }    from '../../mock/api'
import { useAuth }     from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { useToast }    from '../../context/ToastContext'
import PageHeader      from '../../components/layout/PageHeader'
import Badge           from '../../components/ui/Badge'
import Button          from '../../components/ui/Button'
import Modal           from '../../components/ui/Modal'
import FormField       from '../../components/forms/FormField'
import SearchInput     from '../../components/forms/SearchInput'
import SelectFilter    from '../../components/forms/SelectFilter'
import StatCard        from '../../components/layout/StatCard'
import PageWrapper     from '../../components/layout/PageWrapper'
import { inputStyle }  from '../../styles/inputStyle'

const emptyForm = { name: '', email: '', role: 'staff' }

export default function UsersPage() {
  const { user: currentUser } = useAuth()
  const { t }                 = useLanguage()
  const { success, error }    = useToast()

  const roleConfig = {
    admin:  { label: t.admins,  variant: 'danger',  icon: Shield        },
    doctor: { label: t.doctors, variant: 'primary', icon: Stethoscope   },
    staff:  { label: t.staff,   variant: 'warning', icon: ClipboardList },
  }

  const [users,        setUsers]        = useState([])
  const [loading,      setLoading]      = useState(true)
  const [search,       setSearch]       = useState('')
  const [roleFilter,   setRoleFilter]   = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen,    setModalOpen]    = useState(false)
  const [form,         setForm]         = useState(emptyForm)
  const [formError,    setFormError]    = useState('')
  const [submitting,   setSubmitting]   = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    usersApi.getAll().then(u => { setUsers(u); setLoading(false) })
  }, [])

  const filtered = useMemo(() => {
    let r = [...users]
    if (search)       r = r.filter(u =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    )
    if (roleFilter)   r = r.filter(u => u.role === roleFilter)
    if (statusFilter) r = r.filter(u =>
      statusFilter === 'active' ? u.active : !u.active
    )
    return r
  }, [users, search, roleFilter, statusFilter])

  const totalActive  = users.filter(u => u.active).length
  const totalAdmins  = users.filter(u => u.role === 'admin').length
  const totalDoctors = users.filter(u => u.role === 'doctor').length
  const totalStaff   = users.filter(u => u.role === 'staff').length

  const handleToggle = async (id) => {
    const updated = await usersApi.toggleActive(id)
    setUsers(prev => prev.map(u => u.id === id ? { ...u, active: updated.active } : u))
    success(updated.active ? 'Usuário ativado' : 'Usuário desativado')
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const name = deleteTarget.name
    await usersApi.deleteUser(deleteTarget.id)
    setUsers(prev => prev.filter(u => u.id !== deleteTarget.id))
    setDeleteTarget(null)
    success('Usuário removido', `${name} foi excluído do sistema.`)
  }

  const handleAddUser = async () => {
    setFormError('')
    if (!form.name.trim())  return setFormError(t.nameRequired)
    if (!form.email.trim()) return setFormError(t.emailRequired)
    if (!/\S+@\S+\.\S+/.test(form.email)) return setFormError(t.validEmail)

    setSubmitting(true)
    try {
      const newUser = await usersApi.addUser(form)
      setUsers(prev => [...prev, newUser])
      setModalOpen(false)
      setForm(emptyForm)
      success('Usuário criado!', `${form.name} foi adicionado ao sistema.`)
    } catch (err) {
      setFormError(t.duplicateEmail)
      error('Erro', t.duplicateEmail)
    } finally {
      setSubmitting(false)
    }
  }

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setFormError('')
  }

  if (loading) return (
    <p style={{ color: 'var(--color-text-muted)' }}>{t.loadingUsers}</p>
  )

  return (
    <PageWrapper>
      <PageHeader
        title={t.usersTitle}
        subtitle={`${users.length} ${t.usersRegistered} · ${totalActive} ${t.currentlyActive}`}
        actions={
          <Button
            variant="primary"
            icon={UserPlus}
            onClick={() => { setForm(emptyForm); setFormError(''); setModalOpen(true) }}
          >
            {t.addUser}
          </Button>
        }
      />

      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <StatCard title={t.totalUsers} value={users.length}  subtitle={t.allAccounts}     icon={Users}         color="var(--color-primary)" />
        <StatCard title={t.active}     value={totalActive}   subtitle={t.currentlyActive} icon={ToggleRight}   color="var(--color-success)" />
        <StatCard title={t.admins}     value={totalAdmins}   subtitle={t.fullAccess}      icon={Shield}        color="var(--color-danger)"  />
        <StatCard title={t.doctors}    value={totalDoctors}  subtitle={t.clinicalAccess}  icon={Stethoscope}   color="var(--color-primary)" />
        <StatCard title={t.staff}      value={totalStaff}    subtitle={t.opsAccess}       icon={ClipboardList} color="var(--color-warning)" />
      </div>

      {/* Filters */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '0.9rem 1.1rem',
        display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <SearchInput value={search} onChange={setSearch} placeholder={t.searchUsers} />
        <SelectFilter
          value={roleFilter}
          onChange={setRoleFilter}
          options={['admin', 'doctor', 'staff']}
          placeholder={t.allRoles}
        />
        <SelectFilter
          value={statusFilter}
          onChange={setStatusFilter}
          options={['active', 'inactive']}
          placeholder={t.allStatuses}
        />
        {(search || roleFilter || statusFilter) && (
          <button
            onClick={() => { setSearch(''); setRoleFilter(''); setStatusFilter('') }}
            style={{
              background: 'none', border: 'none',
              color: 'var(--color-text-muted)', fontSize: '0.82rem',
              cursor: 'pointer', textDecoration: 'underline',
            }}
          >
            {t.clearFilters}
          </button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          {filtered.length} {t.of} {users.length} {t.usersShown}
        </span>
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: 'var(--color-surface-alt)' }}>
              {[t.user, t.email, t.role, t.status, t.joined, t.actions].map(h => (
                <th key={h} style={{
                  padding: '0.7rem 1rem', textAlign: 'left',
                  color: 'var(--color-text-muted)', fontWeight: 600,
                  fontSize: '0.73rem', textTransform: 'uppercase',
                  letterSpacing: '0.04em', whiteSpace: 'nowrap',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{
                  padding: '2.5rem', textAlign: 'center',
                  color: 'var(--color-text-muted)',
                }}>
                  Nenhum usuário encontrado.
                </td>
              </tr>
            ) : filtered.map((u, i) => {
              const role     = roleConfig[u.role] || roleConfig.staff
              const RoleIcon = role.icon
              const isSelf   = u.id === currentUser?.id
              return (
                <tr
                  key={u.id}
                  style={{
                    borderTop: '1px solid var(--color-border)',
                    background: i % 2 === 0 ? 'transparent' : 'var(--color-surface-alt)',
                    opacity: u.active ? 1 : 0.6,
                    transition: 'opacity var(--transition)',
                  }}
                >
                  {/* User */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div style={{
                        width: '34px', height: '34px', borderRadius: '50%',
                        background: 'var(--color-primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0,
                      }}>
                        {u.name.charAt(0)}
                      </div>
                      <p style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.875rem' }}>
                        {u.name}{' '}
                        {isSelf && <Badge label={t.youBadge} variant="primary" />}
                      </p>
                    </div>
                  </td>

                  {/* Email */}
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-muted)' }}>
                    {u.email}
                  </td>

                  {/* Role */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <RoleIcon size={14} color={
                        role.variant === 'danger'  ? 'var(--color-danger)'  :
                        role.variant === 'primary' ? 'var(--color-primary)' :
                        'var(--color-warning)'
                      } />
                      <Badge label={role.label} variant={role.variant} />
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge
                      label={u.active ? t.activeStatus : t.inactiveStatus}
                      variant={u.active ? 'success' : 'muted'}
                    />
                  </td>

                  {/* Joined */}
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-muted)' }}>
                    {u.joined}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button
                        onClick={() => handleToggle(u.id)}
                        disabled={isSelf}
                        title={u.active ? 'Desativar' : 'Ativar'}
                        style={{
                          background: 'none', border: 'none',
                          color: u.active ? 'var(--color-success)' : 'var(--color-text-muted)',
                          cursor: isSelf ? 'not-allowed' : 'pointer',
                          opacity: isSelf ? 0.4 : 1,
                          display: 'flex', alignItems: 'center', padding: '4px',
                        }}
                      >
                        {u.active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                      </button>
                      <button
                        onClick={() => setDeleteTarget(u)}
                        disabled={isSelf}
                        title={t.deleteUser}
                        style={{
                          background: 'none', border: 'none',
                          color: 'var(--color-danger)',
                          cursor: isSelf ? 'not-allowed' : 'pointer',
                          opacity: isSelf ? 0.4 : 1,
                          display: 'flex', alignItems: 'center', padding: '4px',
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Table Footer */}
        <div style={{
          padding: '0.7rem 1rem',
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-surface-alt)',
          fontSize: '0.78rem', color: 'var(--color-text-muted)',
          display: 'flex', justifyContent: 'space-between',
        }}>
          <span>{filtered.length} {t.usersShown}</span>
          <span>
            {t.defaultPassword}: <strong style={{ color: 'var(--color-text)' }}>123456</strong>
          </span>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t.addNewUser}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <FormField label={t.fullName} required>
            <input
              style={inputStyle}
              placeholder="Ex: Dr. João Silva"
              value={form.name}
              onChange={e => handleFormChange('name', e.target.value)}
            />
          </FormField>
          <FormField label={t.emailAddress} required>
            <input
              style={inputStyle}
              type="email"
              placeholder="usuario@gesfar.com"
              value={form.email}
              onChange={e => handleFormChange('email', e.target.value)}
            />
          </FormField>
          <FormField label={t.role} required>
            <select
              style={inputStyle}
              value={form.role}
              onChange={e => handleFormChange('role', e.target.value)}
            >
              <option value="admin">{t.adminRole}</option>
              <option value="doctor">{t.doctorRole}</option>
              <option value="staff">{t.staffRole}</option>
            </select>
          </FormField>

          {/* Role description */}
          <div style={{
            background: 'var(--color-surface-alt)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            fontSize: '0.8rem', color: 'var(--color-text-muted)',
          }}>
            {form.role === 'admin'  && t.adminDesc}
            {form.role === 'doctor' && t.doctorDesc}
            {form.role === 'staff'  && t.staffDesc}
          </div>

          <div style={{
            background: 'rgba(37,99,235,0.07)',
            border: '1px solid rgba(37,99,235,0.2)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.65rem 0.9rem',
            fontSize: '0.78rem', color: 'var(--color-primary)',
          }}>
            {t.defaultPwHint}
          </div>

          {formError && (
            <p style={{
              color: 'var(--color-danger)',
              background: 'rgba(220,38,38,0.08)',
              border: '1px solid rgba(220,38,38,0.2)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.5rem 0.75rem',
              fontSize: '0.82rem',
            }}>
              {formError}
            </p>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t.cancel}
            </Button>
            <Button
              variant="primary"
              icon={UserPlus}
              onClick={handleAddUser}
              disabled={submitting}
            >
              {submitting ? t.creating : t.createUser}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t.deleteUser}
        width="400px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ color: 'var(--color-text)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            {t.deleteConfirm} <strong>{deleteTarget?.name}</strong>? {t.deleteWarning}
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              {t.cancel}
            </Button>
            <Button variant="danger" icon={Trash2} onClick={handleDelete}>
              {t.deleteUser}
            </Button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  )
}