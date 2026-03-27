// src/components/Topbar.jsx
import { LEVELS } from '../blocks/SensitivityBlock.jsx'

export default function Topbar({
  docTitle,
  setDocTitle,
  docType,
  setDocType,
  docDate,
  setDocDate,
  docSensitivity,
  onExportJson,
  onExportPdf,
  hasBlocks,
}) {
  const cfg = LEVELS[docSensitivity] || LEVELS.low

  return (
    <div style={{
      padding: '14px 24px',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      background: 'var(--surface)',
      flexShrink: 0,
      flexWrap: 'wrap',
    }}>
      <input
        value={docTitle}
        onChange={e => setDocTitle(e.target.value)}
        placeholder="Titre du document..."
        style={{
          flex: 1,
          minWidth: 220,
          background: 'none',
          border: 'none',
          color: 'var(--text)',
          fontFamily: 'var(--font-ui)',
          fontSize: 20,
          fontWeight: 700,
          outline: 'none',
          letterSpacing: '-0.3px',
        }}
      />

      <MetaField
        label="Type"
        value={docType}
        onChange={setDocType}
        placeholder="Ex: Rapport"
      />

      <MetaField
        label="Date"
        type="date"
        value={docDate}
        onChange={setDocDate}
      />

      {hasBlocks && (
        <div style={{
          padding: '5px 12px',
          borderRadius: 20,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          fontFamily: 'var(--font-mono)',
          color: cfg.textColor,
          background: cfg.bg,
          border: `1px solid ${cfg.border}`,
          flexShrink: 0,
        }}>
          {cfg.label}
        </div>
      )}

      {hasBlocks && (
        <button
          onClick={onExportJson}
          style={btnStyle('var(--surface2)', 'var(--border2)', 'var(--text)')}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border2)'}
        >
          {'{ }'} JSON
        </button>
      )}

      {hasBlocks && (
        <button
          onClick={onExportPdf}
          style={btnStyle('#4f6ef7', 'transparent', '#fff')}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          📥 Exporter PDF
        </button>
      )}
    </div>
  )
}

function MetaField({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          color: 'var(--muted)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: 170,
          background: 'var(--surface2)',
          border: '1px solid var(--border2)',
          borderRadius: 8,
          padding: '7px 10px',
          color: 'var(--text)',
          fontFamily: 'var(--font-ui)',
          fontSize: 13,
          outline: 'none',
        }}
      />
    </div>
  )
}

function btnStyle(bg, border, color) {
  return {
    background: bg,
    color,
    border: `1px solid ${border}`,
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
    transition: 'all 0.15s',
  }
}
