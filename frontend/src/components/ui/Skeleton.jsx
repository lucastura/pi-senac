import { useEffect, useState } from 'react'

// Single skeleton block
export function SkeletonBlock({ width = '100%', height = '16px', radius = '6px', style = {} }) {
  return (
    <div style={{
      width, height,
      borderRadius: radius,
      background: 'var(--color-surface-alt)',
      backgroundImage: 'linear-gradient(90deg, var(--color-surface-alt) 25%, var(--color-border) 50%, var(--color-surface-alt) 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.4s infinite',
      ...style,
    }} />
  )
}

// Skeleton for a stat card
export function SkeletonStatCard() {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: '1.25rem 1.5rem',
      flex: 1, minWidth: '180px',
      display: 'flex', flexDirection: 'column', gap: '0.75rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <SkeletonBlock width="60%" height="12px" />
        <SkeletonBlock width="32px" height="32px" radius="8px" />
      </div>
      <SkeletonBlock width="45%" height="28px" />
      <SkeletonBlock width="70%" height="11px" />
    </div>
  )
}

// Skeleton for a table row
export function SkeletonTableRow({ cols = 5 }) {
  return (
    <tr style={{ borderTop: '1px solid var(--color-border)' }}>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{ padding: '0.85rem 1rem' }}>
          <SkeletonBlock
            width={i === 0 ? '70%' : i === cols - 1 ? '50%' : '80%'}
            height="13px"
          />
        </td>
      ))}
    </tr>
  )
}

// Skeleton for a chart card
export function SkeletonChart({ height = '220px' }) {
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: '1.25rem',
      boxShadow: 'var(--shadow-sm)',
    }}>
      <SkeletonBlock width="35%" height="14px" style={{ marginBottom: '1.25rem' }} />
      <SkeletonBlock width="100%" height={height} radius="var(--radius-sm)" />
    </div>
  )
}