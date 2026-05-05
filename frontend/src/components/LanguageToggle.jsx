import { useLanguage } from '../context/LanguageContext'

export default function LanguageToggle({ style = {} }) {
  const { language, toggleLanguage } = useLanguage()

  return (
    <button
      onClick={toggleLanguage}
      title="Toggle language / Alternar idioma"
      style={{
        background: 'var(--color-surface-alt)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-sm)',
        padding: '0.35rem 0.6rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.35rem',
        cursor: 'pointer',
        transition: 'background var(--transition)',
        ...style,
      }}
    >
      {/* Flag emoji + language code */}
      <span style={{ fontSize: '0.85rem', lineHeight: 1 }}>
        {language === 'en' ? '🇧🇷' : '🇺🇸'}
      </span>
      <span style={{
        fontSize: '0.72rem',
        fontWeight: 700,
        color: 'var(--color-text-muted)',
        letterSpacing: '0.04em',
      }}>
        {language === 'en' ? 'PT' : 'EN'}
      </span>
    </button>
  )
}