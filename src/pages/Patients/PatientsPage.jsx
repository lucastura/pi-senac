import { useEffect, useState, useMemo } from 'react'
import {
  UserRound, UserPlus, Pencil, Trash2,
  ToggleLeft, ToggleRight, Phone,
  Calendar, Stethoscope, Heart, FileText,
} from 'lucide-react'
import { patientsApi, usersApi } from '../../mock/api'
import { useLanguage }   from '../../context/LanguageContext'
import { useToast }      from '../../context/ToastContext'
import PageHeader        from '../../components/layout/PageHeader'
import StatCard          from '../../components/layout/StatCard'
import PageWrapper       from '../../components/layout/PageWrapper'
import Badge             from '../../components/ui/Badge'
import Button            from '../../components/ui/Button'
import Modal             from '../../components/ui/Modal'
import FormField         from '../../components/forms/FormField'
import SearchInput       from '../../components/forms/SearchInput'
import SelectFilter      from '../../components/forms/SelectFilter'
import EmptyState        from '../../components/feedback/EmptyState'
import { inputStyle }    from '../../styles/inputStyle'
import { formatDate }    from '../../utils/formatDate'

// ── Age calculator ────────────────────────────────────────
function calcAge(dob) {
  if (!dob) return '—'
  const diff = Date.now() - new Date(dob).getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
}

// ── Avatar color based on name ────────────────────────────
const avatarColors = [
  '#2563eb','#7c3aed','#16a34a','#d97706',
  '#dc2626','#0891b2','#9333ea','#059669',
]
function avatarColor(name) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i)
  return avatarColors[hash % avatarColors.length]
}

const emptyForm = {
  name:      '',
  dob:       '',
  phone:     '',
  email:     '',
  doctor:    '',
  condition: '',
  notes:     '',
}

export default function PatientsPage() {
  const { t }              = useLanguage()
  const { success, error } = useToast()

  const [patients,    setPatients]    = useState([])
  const [doctors,     setDoctors]     = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [docFilter,   setDocFilter]   = useState('')
  const [condFilter,  setCondFilter]  = useState('')
  const [statusFilter,setStatusFilter]= useState('')

  // ── Modal state ───────────────────────────────────────
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editTarget,   setEditTarget]   = useState(null)  // null = add, object = edit
  const [form,         setForm]         = useState(emptyForm)
  const [formError,    setFormError]    = useState('')
  const [submitting,   setSubmitting]   = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  // ── Load data ─────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      patientsApi.getAll(),
      usersApi.getAll(),
    ]).then(([pts, users]) => {
      setPatients(pts)
      setDoctors(
        users
          .filter(u => u.role === 'doctor' || u.role === 'admin')
          .map(u => u.name)
      )
      setLoading(false)
    })
  }, [])

  // ── Derived filter options ────────────────────────────
  const conditions = useMemo(() =>
    [...new Set(patients.map(p => p.condition))].sort()
  , [patients])

  // ── Filtered list ─────────────────────────────────────
  const filtered = useMemo(() => {
    let r = [...patients]
    if (search)       r = r.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase())      ||
      p.condition.toLowerCase().includes(search.toLowerCase()) ||
      p.doctor.toLowerCase().includes(search.toLowerCase())    ||
      p.email.toLowerCase().includes(search.toLowerCase())
    )
    if (docFilter)    r = r.filter(p => p.doctor    === docFilter)
    if (condFilter)   r = r.filter(p => p.condition === condFilter)
    if (statusFilter) r = r.filter(p =>
      statusFilter === 'active' ? p.active : !p.active
    )
    return r
  }, [patients, search, docFilter, condFilter, statusFilter])

  // ── Stats ─────────────────────────────────────────────
  const totalActive   = patients.filter(p => p.active).length
  const totalInactive = patients.filter(p => !p.active).length

  const conditionCounts = useMemo(() => {
    const map = {}
    patients.forEach(p => { map[p.condition] = (map[p.condition] || 0) + 1 })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [patients])

  // ── Handlers ──────────────────────────────────────────
  const openAdd = () => {
    setEditTarget(null)
    setForm(emptyForm)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (patient) => {
    setEditTarget(patient)
    setForm({
      name:      patient.name,
      dob:       patient.dob,
      phone:     patient.phone,
      email:     patient.email,
      doctor:    patient.doctor,
      condition: patient.condition,
      notes:     patient.notes || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setFormError('')
  }

  const validateForm = () => {
    if (!form.name.trim())      return t.nameRequired
    if (!form.dob)              return 'Data de nascimento é obrigatória.'
    if (!form.phone.trim())     return 'Telefone é obrigatório.'
    if (!form.doctor)           return 'Médico responsável é obrigatório.'
    if (!form.condition.trim()) return 'Condição é obrigatória.'
    return null
  }

  const handleSubmit = async () => {
    const err = validateForm()
    if (err) return setFormError(err)

    setSubmitting(true)
    try {
      if (editTarget) {
        // Edit existing patient
        const updated = await patientsApi.update(editTarget.id, form)
        setPatients(prev => prev.map(p => p.id === editTarget.id ? updated : p))
        success('Paciente atualizado!', `Os dados de ${form.name} foram salvos.`)
      } else {
        // Add new patient
        const newPt = await patientsApi.add(form)
        setPatients(prev => [...prev, newPt])
        success('Paciente adicionado!', `${form.name} foi cadastrado com sucesso.`)
      }
      setModalOpen(false)
      setForm(emptyForm)
      setEditTarget(null)
    } catch {
      error('Erro', 'Não foi possível salvar o paciente.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggle = async (id) => {
    const updated = await patientsApi.toggleActive(id)
    setPatients(prev => prev.map(p => p.id === id ? { ...p, active: updated.active } : p))
    success(updated.active ? 'Paciente ativado' : 'Paciente desativado')
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    const name = deleteTarget.name
    await patientsApi.delete(deleteTarget.id)
    setPatients(prev => prev.filter(p => p.id !== deleteTarget.id))
    setDeleteTarget(null)
    success('Paciente removido', `${name} foi excluído do sistema.`)
  }

  const clearFilters = () => {
    setSearch(''); setDocFilter(''); setCondFilter(''); setStatusFilter('')
  }
  const hasFilters = search || docFilter || condFilter || statusFilter

  if (loading) return (
    <p style={{ color: 'var(--color-text-muted)' }}>{t.loadingPatients}</p>
  )

  return (
    <PageWrapper>

      {/* ── Header ── */}
      <PageHeader
        title={t.patientsTitle}
        subtitle={`${patients.length} pacientes cadastrados · ${totalActive} ativos`}
        actions={
          <Button variant="primary" icon={UserPlus} onClick={openAdd}>
            {t.addPatient}
          </Button>
        }
      />

      {/* ── Stat Cards ── */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <StatCard
          title={t.totalPatients}
          value={patients.length}
          subtitle="Total cadastrado"
          icon={UserRound}
          color="var(--color-primary)"
        />
        <StatCard
          title={t.activePatients}
          value={totalActive}
          subtitle="Em acompanhamento"
          icon={Heart}
          color="var(--color-success)"
        />
        <StatCard
          title={t.inactivePatients}
          value={totalInactive}
          subtitle="Inativos no sistema"
          icon={UserRound}
          color="var(--color-text-muted)"
        />
        <StatCard
          title="Condição Mais Comum"
          value={conditionCounts[0]?.[0] || '—'}
          subtitle={`${conditionCounts[0]?.[1] || 0} pacientes`}
          icon={Stethoscope}
          color="var(--color-accent)"
        />
      </div>

      {/* ── Filters ── */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '0.9rem 1.1rem',
        display: 'flex', gap: '0.75rem',
        flexWrap: 'wrap', alignItems: 'center',
        boxShadow: 'var(--shadow-sm)',
      }}>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t.searchPatients}
        />
        <SelectFilter
          value={docFilter}
          onChange={setDocFilter}
          options={doctors}
          placeholder={t.allDoctors}
        />
        <SelectFilter
          value={condFilter}
          onChange={setCondFilter}
          options={conditions}
          placeholder={t.allConditions}
        />
        <SelectFilter
          value={statusFilter}
          onChange={setStatusFilter}
          options={['active', 'inactive']}
          placeholder={t.allStatuses}
        />
        {hasFilters && (
          <button
            onClick={clearFilters}
            style={{
              background: 'none', border: 'none',
              color: 'var(--color-text-muted)', fontSize: '0.82rem',
              cursor: 'pointer', textDecoration: 'underline',
            }}
          >
            {t.clearFilters}
          </button>
        )}
        <span style={{
          marginLeft: 'auto', fontSize: '0.8rem',
          color: 'var(--color-text-muted)', whiteSpace: 'nowrap',
        }}>
          {filtered.length} {t.of} {patients.length} pacientes
        </span>
      </div>

      {/* ── Patient Table ── */}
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
              {[
                t.patientName, 'Idade', t.phone,
                t.condition, t.doctor, t.lastVisit,
                t.notes, t.status, t.actions
              ].map(h => (
                <th key={h} style={{
                  padding: '0.7rem 1rem', textAlign: 'left',
                  color: 'var(--color-text-muted)', fontWeight: 600,
                  fontSize: '0.73rem', textTransform: 'uppercase',
                  letterSpacing: '0.04em', whiteSpace: 'nowrap',
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9}>
                  <EmptyState
                    type="patients"
                    title={t.noPatients}
                    subtitle={
                      hasFilters
                        ? 'Tente ajustar os filtros para encontrar o que procura.'
                        : 'Adicione o primeiro paciente clicando em "Adicionar Paciente".'
                    }
                    action={
                      hasFilters
                        ? <Button variant="secondary" size="sm" onClick={clearFilters}>{t.clearFilters}</Button>
                        : <Button variant="primary" size="sm" icon={UserPlus} onClick={openAdd}>{t.addPatient}</Button>
                    }
                  />
                </td>
              </tr>
            ) : filtered.map((patient, i) => (
              <tr
                key={patient.id}
                style={{
                  borderTop: '1px solid var(--color-border)',
                  background: i % 2 === 0 ? 'transparent' : 'var(--color-surface-alt)',
                  opacity: patient.active ? 1 : 0.55,
                  transition: 'opacity var(--transition)',
                }}
              >
                {/* Name + email */}
                <td style={{ padding: '0.85rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '50%',
                      background: avatarColor(patient.name),
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontWeight: 700, fontSize: '0.82rem',
                      flexShrink: 0,
                    }}>
                      {patient.name.charAt(0)}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.875rem' }}>
                        {patient.name}
                      </p>
                      <p style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)' }}>
                        {patient.email}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Age */}
                <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text)', fontWeight: 600 }}>
                  {calcAge(patient.dob)} anos
                </td>

                {/* Phone */}
                <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Phone size={13} />
                    {patient.phone}
                  </div>
                </td>

                {/* Condition */}
                <td style={{ padding: '0.85rem 1rem' }}>
                  <Badge label={patient.condition} variant="primary" />
                </td>

                {/* Doctor */}
                <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Stethoscope size={13} />
                    {patient.doctor}
                  </div>
                </td>

                {/* Last Visit */}
                <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={13} />
                    {formatDate(patient.lastVisit)}
                  </div>
                </td>

                {/* Notes */}
                <td style={{ padding: '0.85rem 1rem', maxWidth: '200px' }}>
                  {patient.notes ? (
                    <span
                      title={patient.notes}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: '0.3rem',
                        color: 'var(--color-text-muted)', fontSize: '0.78rem',
                        lineHeight: 1.4,
                      }}
                    >
                      <FileText size={12} style={{ flexShrink: 0, marginTop: '0.1rem', color: 'var(--color-accent)' }} />
                      <span style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}>
                        {patient.notes}
                      </span>
                    </span>
                  ) : (
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', fontStyle: 'italic', opacity: 0.5 }}>
                      —
                    </span>
                  )}
                </td>

                {/* Status */}
                <td style={{ padding: '0.85rem 1rem' }}>
                  <Badge
                    label={patient.active ? t.activeStatus : t.inactiveStatus}
                    variant={patient.active ? 'success' : 'muted'}
                  />
                </td>

                {/* Actions */}
                <td style={{ padding: '0.85rem 1rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    {/* Edit */}
                    <button
                      onClick={() => openEdit(patient)}
                      title={t.editPatient}
                      style={{
                        background: 'var(--color-surface-alt)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-text-muted)',
                        cursor: 'pointer', padding: '5px 7px',
                        display: 'flex', alignItems: 'center',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = 'var(--color-primary)'
                        e.currentTarget.style.color = '#fff'
                        e.currentTarget.style.borderColor = 'var(--color-primary)'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'var(--color-surface-alt)'
                        e.currentTarget.style.color = 'var(--color-text-muted)'
                        e.currentTarget.style.borderColor = 'var(--color-border)'
                      }}
                    >
                      <Pencil size={14} />
                    </button>

                    {/* Toggle */}
                    <button
                      onClick={() => handleToggle(patient.id)}
                      title={patient.active ? 'Desativar' : 'Ativar'}
                      style={{
                        background: 'none', border: 'none',
                        color: patient.active ? 'var(--color-success)' : 'var(--color-text-muted)',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', padding: '4px',
                      }}
                    >
                      {patient.active
                        ? <ToggleRight size={22} />
                        : <ToggleLeft  size={22} />
                      }
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => setDeleteTarget(patient)}
                      title={t.deletePatient}
                      style={{
                        background: 'none', border: 'none',
                        color: 'var(--color-danger)',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', padding: '4px',
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Table Footer */}
        {filtered.length > 0 && (
          <div style={{
            padding: '0.7rem 1rem',
            borderTop: '1px solid var(--color-border)',
            background: 'var(--color-surface-alt)',
            display: 'flex', justifyContent: 'space-between',
            fontSize: '0.78rem', color: 'var(--color-text-muted)',
          }}>
            <span>{filtered.length} pacientes exibidos</span>
            <span>
              Média de idade:{' '}
              <strong style={{ color: 'var(--color-text)' }}>
                {filtered.length
                  ? Math.round(filtered.reduce((s, p) => s + calcAge(p.dob), 0) / filtered.length)
                  : 0
                } anos
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(null) }}
        title={editTarget ? t.editPatient : t.addPatient}
        width="540px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Row 1: Name + DOB */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <FormField label={t.patientName} required>
              <input
                style={inputStyle}
                placeholder="Nome completo"
                value={form.name}
                onChange={e => handleFormChange('name', e.target.value)}
              />
            </FormField>
            <FormField label={t.dateOfBirth} required>
              <input
                style={inputStyle}
                type="date"
                value={form.dob}
                onChange={e => handleFormChange('dob', e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </FormField>
          </div>

          {/* Row 2: Phone + Email */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <FormField label={t.phone} required>
              <input
                style={inputStyle}
                placeholder="(19) 99999-9999"
                value={form.phone}
                onChange={e => handleFormChange('phone', e.target.value)}
              />
            </FormField>
            <FormField label="E-mail">
              <input
                style={inputStyle}
                type="email"
                placeholder="paciente@email.com"
                value={form.email}
                onChange={e => handleFormChange('email', e.target.value)}
              />
            </FormField>
          </div>

          {/* Row 3: Doctor + Condition */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <FormField label={t.doctor} required>
              <select
                style={inputStyle}
                value={form.doctor}
                onChange={e => handleFormChange('doctor', e.target.value)}
              >
                <option value="">Selecionar médico...</option>
                {doctors.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </FormField>
            <FormField label={t.condition} required>
              <input
                style={inputStyle}
                placeholder="Ex: Hipertensão"
                value={form.condition}
                onChange={e => handleFormChange('condition', e.target.value)}
                list="conditions-list"
              />
              <datalist id="conditions-list">
                {conditions.map(c => <option key={c} value={c} />)}
              </datalist>
            </FormField>
          </div>

          {/* Row 4: Notes */}
          <FormField label={t.notes}>
            <textarea
              style={{
                ...inputStyle,
                minHeight: '90px',
                resize: 'vertical',
                lineHeight: 1.55,
                fontFamily: 'inherit',
              }}
              placeholder="Observações clínicas, histórico, alergias conhecidas..."
              value={form.notes}
              onChange={e => handleFormChange('notes', e.target.value)}
            />
          </FormField>

          {/* Age preview */}
          {form.dob && (
            <div style={{
              background: 'var(--color-surface-alt)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.6rem 0.9rem',
              fontSize: '0.82rem',
              color: 'var(--color-text-muted)',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              <Calendar size={14} />
              Idade calculada: <strong style={{ color: 'var(--color-text)' }}>
                {calcAge(form.dob)} anos
              </strong>
            </div>
          )}

          {/* Error */}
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

          {/* Actions */}
          <div style={{
            display: 'flex', gap: '0.75rem',
            justifyContent: 'flex-end', marginTop: '0.5rem',
          }}>
            <Button
              variant="secondary"
              onClick={() => { setModalOpen(false); setEditTarget(null) }}
            >
              {t.cancel}
            </Button>
            <Button
              variant="primary"
              icon={editTarget ? Pencil : UserPlus}
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting
                ? 'Salvando...'
                : editTarget ? 'Salvar Alterações' : t.addPatient
              }
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Delete Confirmation Modal ── */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t.deletePatient}
        width="400px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '1rem',
            background: 'rgba(220,38,38,0.06)',
            border: '1px solid rgba(220,38,38,0.2)',
            borderRadius: 'var(--radius-md)',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: deleteTarget ? avatarColor(deleteTarget.name) : 'var(--color-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, flexShrink: 0,
            }}>
              {deleteTarget?.name?.charAt(0)}
            </div>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '0.9rem' }}>
                {deleteTarget?.name}
              </p>
              <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                {deleteTarget?.condition} · {deleteTarget?.doctor}
              </p>
            </div>
          </div>

          <p style={{ color: 'var(--color-text)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            {t.deletePatientConfirm} <strong>{deleteTarget?.name}</strong>?{' '}
            {t.deleteWarning}
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              {t.cancel}
            </Button>
            <Button variant="danger" icon={Trash2} onClick={handleDelete}>
              {t.deletePatient}
            </Button>
          </div>
        </div>
      </Modal>

    </PageWrapper>
  )
}