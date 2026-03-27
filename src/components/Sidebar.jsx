// src/components/Sidebar.jsx
import { LEVELS } from '../blocks/SensitivityBlock.jsx'
import { TEMPLATES } from '../templates/index.js'

export default function Sidebar({ activeTemplate, onSelectTemplate, stats }) {
  return (
    <aside style={{
      width: 280,
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '22px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <div style={{
            width: 34, height: 34, background: 'var(--accent)',
            borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 17, flexShrink: 0,
          }}>🔐</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.5px' }}>SecureDocs</div>
            <div style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.5px' }}>
              ÉDITEUR CLASSIFIÉ
            </div>
          </div>
        </div>
      </div>

      {/* Templates */}
      <div style={{ padding: '14px 20px 6px' }}>
        <SectionLabel>Templates</SectionLabel>
      </div>
      <div style={{ padding: '0 12px 12px', display: 'flex', flexDirection: 'column', gap: 3 }}>
        {TEMPLATES.map(t => (
          <button
            key={t.id}
            onClick={() => onSelectTemplate(t)}
            style={{
              background: activeTemplate === t.id ? 'var(--accent-dim)' : 'none',
              border: `1px solid ${activeTemplate === t.id ? 'var(--accent)' : 'transparent'}`,
              borderRadius: 8,
              padding: '10px 12px',
              cursor: 'pointer',
              color: activeTemplate === t.id ? 'var(--accent)' : 'var(--text)',
              textAlign: 'left',
              fontFamily: 'var(--font-ui)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              transition: 'all 0.15s',
              width: '100%',
            }}
            onMouseEnter={e => {
              if (activeTemplate !== t.id) {
                e.currentTarget.style.background = 'var(--surface2)'
                e.currentTarget.style.borderColor = 'var(--border)'
              }
            }}
            onMouseLeave={e => {
              if (activeTemplate !== t.id) {
                e.currentTarget.style.background = 'none'
                e.currentTarget.style.borderColor = 'transparent'
              }
            }}
          >
            <span style={{ fontSize: 17 }}>{t.icon}</span>
            <span style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</div>
              <div style={{
                fontSize: 11,
                color: activeTemplate === t.id ? 'rgba(79,110,247,0.7)' : 'var(--muted)',
                marginTop: 1,
              }}>{t.desc}</div>
            </span>
          </button>
        ))}
      </div>

      {/* Legend */}
      <div style={{ padding: '14px 20px 6px', borderTop: '1px solid var(--border)' }}>
        <SectionLabel>Niveaux de sensibilité</SectionLabel>
      </div>
      <div style={{ padding: '0 20px 14px', display: 'flex', flexDirection: 'column', gap: 7 }}>
        {Object.entries(LEVELS).map(([k, v]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: v.dot, flexShrink: 0 }} />
            <span style={{ color: v.textColor, fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
              {v.label}
            </span>
            <span style={{ color: 'var(--muted)', fontSize: 11 }}>—</span>
            <span style={{ color: 'var(--muted)', fontSize: 11 }}>
              {k === 'high' ? 'Très restreint' : k === 'med' ? 'Usage interne' : 'Faible risque'}
            </span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div style={{
        marginTop: 'auto',
        padding: '14px 16px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        gap: 8,
      }}>
        {Object.entries(LEVELS).map(([k, v]) => (
          <div key={k} style={{
            flex: 1, background: 'var(--surface2)', borderRadius: 8,
            padding: '10px 6px', textAlign: 'center',
          }}>
            <div style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-mono)', color: v.dot }}>
              {stats[k] || 0}
            </div>
            <div style={{ fontSize: 9, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: 2 }}>
              {v.label}
            </div>
          </div>
        ))}
      </div>
    </aside>
  )
}

function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 700, letterSpacing: '2px',
      color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8,
    }}>
      {children}
    </div>
  )
}
