import { useEffect, useState, useMemo } from 'react'
import {
  Users, UserPlus, Shield, Stethoscope,
  ClipboardList, ToggleLeft, ToggleRight,
  Trash2, Search
} from 'lucide-react'
import { usersApi }   from '../../mock/api'
import { useAuth }    from '../../context/AuthContext'
import PageHeader     from '../../components/PageHeader'
import Badge          from '../../components/Badge'
import Button         from '../../components/Button'
import Modal          from '../../components/Modal'
import FormField      from '../../components/FormField'
import SearchInput    from '../../components/SearchInput'
import SelectFilter   from '../../components/SelectFilter'
import StatCard       from '../../components/StatCard'
import { inputStyle } from '../../styles/inputStyle'

// ── Role config ───────────────────────────────────────────
const roleConfig = {
  admin:  { label: 'Admin',  variant: 'danger',  icon: Shield        },
  doctor: { label: 'Doctor', variant: 'primary', icon: Stethoscope   },
  staff:  { label: 'Staff',  variant: 'warning', icon: ClipboardList },
}

// ── Empty form state ──────────────────────────────────────
const emptyForm = { name: '', email: '', role: 'staff' }

export default function UsersPage() {
  const { user: currentUser } = useAuth()

  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)

  // ── Filters ──────────────────────────────────────────────
  const [search,       setSearch]       = useState('')
  const [roleFilter,   setRoleFilter]   = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // ── Modal ─────────────────────────────────────────────────
  const [modalOpen,  setModalOpen]  = useState(false)
  const [form,       setForm]       = useState(emptyForm)
  const [formError,  setFormError]  = useState('')
  const [submitting, setSubmitting] = useState(false)

  // ── Delete confirmation ───────────────────────────────────
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    usersApi.getAll().then(u => {
      setUsers(u)
      setLoading(false)
    })
  }, [])

  // ── Filtered list ─────────────────────────────────────────
  const filtered = useMemo(() => {
    let r = [...users]
    if (search)       r = r.filter(u =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    )
    if (roleFilter)   r = r.filter(u => u.role   === roleFilter)
    if (statusFilter) r = r.filter(u =>
      statusFilter === 'active' ? u.active : !u.active
    )
    return r
  }, [users, search, roleFilter, statusFilter])

  // ── Stats ─────────────────────────────────────────────────
  const totalActive  = users.filter(u => u.active).length
  const totalAdmins  = users.filter(u => u.role === 'admin').length
  const totalDoctors = users.filter(u => u.role === 'doctor').length
  const totalStaff   = users.filter(u => u.role === 'staff').length

  // ── Handlers ──────────────────────────────────────────────
  const handleToggle = async (id) => {
    const updated = await usersApi.toggleActive(id)
    setUsers(prev => prev.map(u => u.id === id ? { ...u, active: updated.active } : u))
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await usersApi.deleteUser(deleteTarget.id)
    setUsers(prev => prev.filter(u => u.id !== deleteTarget.id))
    setDeleteTarget(null)
  }

  const handleAddUser = async () => {
    setFormError('')
    if (!form.name.trim())  return setFormError('Name is required.')
    if (!form.email.trim()) return setFormError('Email is required.')
    if (!/\S+@\S+\.\S+/.test(form.email)) return setFormError('Enter a valid email.')

    setSubmitting(true)
    try {
      const newUser = await usersApi.addUser(form)
      setUsers(prev => [...prev, newUser])
      setModalOpen(false)
      setForm(emptyForm)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setFormError('')
  }

  if (loading) return (
    <p style={{ color: 'var(--color-text-muted)' }}>Loading users...</p>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── Header ── */}
      <PageHeader
        title="User Management"
        subtitle={`${users.length} users registered · ${totalActive} currently active`}
        actions={
          <Button
            variant="primary"
            icon={UserPlus}
            onClick={() => { setForm(emptyForm); setFormError(''); setModalOpen(true) }}
          >
            Add User
          </Button>
        }
      />

      {/* ── Stat Cards ── */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <StatCard title="Total Users"   value={users.length}  subtitle="All accounts"     icon={Users}         color="var(--color-primary)" />
        <StatCard title="Active"        value={totalActive}   subtitle="Currently active" icon={ToggleRight}   color="var(--color-success)" />
        <StatCard title="Admins"        value={totalAdmins}   subtitle="Full access"      icon={Shield}        color="var(--color-danger)"  />
        <StatCard title="Doctors"       value={totalDoctors}  subtitle="Clinical access"  icon={Stethoscope}   color="var(--color-primary)" />
        <StatCard title="Staff"         value={totalStaff}    subtitle="Ops access"       icon={ClipboardList} color="var(--color-warning)" />
      </div>

      {/* ── Filters ── */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '0.9rem 1.1rem',
        display: 'flex', gap: '0.75rem', flexWrap: 'wrap',
        alignItems: 'center',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name or email..." />
        <SelectFilter
          value={roleFilter}
          onChange={setRoleFilter}
          options={['admin', 'doctor', 'staff']}
          placeholder="All Roles"
        />
        <SelectFilter
          value={statusFilter}
          onChange={setStatusFilter}
          options={['active', 'inactive']}
          placeholder="All Statuses"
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
            Clear filters
          </button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          {filtered.length} of {users.length} users
        </span>
      </div>

      {/* ── Users Table ── */}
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
              {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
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
                  color: 'var(--color-text-muted)', fontSize: '0.875rem',
                }}>
                  No users match your filters.
                </td>
              </tr>
            ) : filtered.map((u, i) => {
              const role      = roleConfig[u.role] || roleConfig.staff
              const RoleIcon  = role.icon
              const isSelf    = u.id === currentUser?.id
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
                        color: '#fff', fontWeight: 700, fontSize: '0.8rem',
                        flexShrink: 0,
                      }}>
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.875rem' }}>
                          {u.name}
                          {isSelf && (
                            <Badge label="You" variant="primary" />
                          )}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-muted)' }}>
                    {u.email}
                  </td>

                  {/* Role */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <RoleIcon size={14} color={`var(--color-${role.variant === 'danger' ? 'danger' : role.variant === 'primary' ? 'primary' : 'warning'})`} />
                      <Badge label={role.label} variant={role.variant} />
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge
                      label={u.active ? 'Active' : 'Inactive'}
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
                      {/* Toggle active */}
                      <button
                        onClick={() => handleToggle(u.id)}
                        disabled={isSelf}
                        title={u.active ? 'Deactivate user' : 'Activate user'}
                        style={{
                          background: 'none', border: 'none',
                          color: u.active ? 'var(--color-success)' : 'var(--color-text-muted)',
                          cursor: isSelf ? 'not-allowed' : 'pointer',
                          opacity: isSelf ? 0.4 : 1,
                          display: 'flex', alignItems: 'center',
                          padding: '4px',
                        }}
                      >
                        {u.active
                          ? <ToggleRight size={22} />
                          : <ToggleLeft  size={22} />
                        }
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => setDeleteTarget(u)}
                        disabled={isSelf}
                        title="Delete user"
                        style={{
                          background: 'none', border: 'none',
                          color: 'var(--color-danger)',
                          cursor: isSelf ? 'not-allowed' : 'pointer',
                          opacity: isSelf ? 0.4 : 1,
                          display: 'flex', alignItems: 'center',
                          padding: '4px',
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
          <span>{filtered.length} users shown</span>
          <span>Default password for new users: <strong style={{ color: 'var(--color-text)' }}>123456</strong></span>
        </div>
      </div>

      {/* ── Add User Modal ── */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New User"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          <FormField label="Full Name" required>
            <input
              style={inputStyle}
              placeholder="e.g. Dr. João Silva"
              value={form.name}
              onChange={e => handleFormChange('name', e.target.value)}
            />
          </FormField>

          <FormField label="Email Address" required>
            <input
              style={inputStyle}
              type="email"
              placeholder="user@clinic.com"
              value={form.email}
              onChange={e => handleFormChange('email', e.target.value)}
            />
          </FormField>

          <FormField label="Role" required>
            <select
              style={inputStyle}
              value={form.role}
              onChange={e => handleFormChange('role', e.target.value)}
            >
              <option value="admin">Admin — Full access</option>
              <option value="doctor">Doctor — Clinical access</option>
              <option value="staff">Staff — Inventory & sales</option>
            </select>
          </FormField>

          {/* Role description */}
          <div style={{
            background: 'var(--color-surface-alt)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            fontSize: '0.8rem',
            color: 'var(--color-text-muted)',
          }}>
            {form.role === 'admin'  && '⚡ Admin users have full access to all pages including user management.'}
            {form.role === 'doctor' && '🩺 Doctors can view dashboard and reports. No access to inventory or POS.'}
            {form.role === 'staff'  && '📋 Staff can manage inventory and process sales. No access to reports or users.'}
          </div>

          <div style={{
            background: 'rgba(37,99,235,0.07)',
            border: '1px solid rgba(37,99,235,0.2)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.65rem 0.9rem',
            fontSize: '0.78rem',
            color: 'var(--color-primary)',
          }}>
            🔐 Default password will be set to <strong>123456</strong>. User should change it after first login.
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

          {/* Modal Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              icon={UserPlus}
              onClick={handleAddUser}
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Delete Confirmation Modal ── */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete User"
        width="400px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ color: 'var(--color-text)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            Are you sure you want to delete{' '}
            <strong>{deleteTarget?.name}</strong>?
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" icon={Trash2} onClick={handleDelete}>
              Delete User
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  )
}