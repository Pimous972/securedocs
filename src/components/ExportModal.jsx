// src/components/ExportModal.jsx
import { useState } from 'react'

export default function ExportModal({ title, blocks, sensitivity, metadata, onClose }) {
  const [copied, setCopied] = useState(false)

  const payload = {
    title,
    sensitivity,
    generatedAt: new Date().toISOString(),
    metadata: {
      type: metadata?.type || '',
      date: metadata?.date || '',
      summaryFields: metadata?.summaryFields || {},
    },
    blocks,
  }
  const json = JSON.stringify(payload, null, 2)

  function copy() {
    navigator.clipboard.writeText(json).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.72)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, backdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.2s',
      }}
    >
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border2)',
        borderRadius: 16,
        padding: 32,
        width: 560,
        maxWidth: '90vw',
        animation: 'slideUp 0.22s',
      }}>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Export du document</div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20, fontFamily: 'var(--font-mono)' }}>
          Sensibilité globale : <span style={{ color: sensitivity === 'high' ? 'var(--high-label)' : sensitivity === 'med' ? 'var(--med-label)' : 'var(--low-label)', fontWeight: 700 }}>
            {sensitivity.toUpperCase()}
          </span>
          &nbsp;·&nbsp;{blocks.length} bloc(s)
        </div>

        <pre style={{
          background: 'var(--bg)',
          borderRadius: 10,
          padding: 18,
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          lineHeight: 1.7,
          maxHeight: 340,
          overflowY: 'auto',
          color: 'var(--text)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          border: '1px solid var(--border)',
        }}>
          {json}
        </pre>

        <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              background: 'var(--surface2)', border: '1px solid var(--border2)',
              color: 'var(--text)', borderRadius: 8, padding: '8px 18px',
              cursor: 'pointer', fontFamily: 'var(--font-ui)', fontSize: 13, fontWeight: 600,
            }}
          >
            Fermer
          </button>
          <button
            onClick={copy}
            style={{
              background: copied ? '#2a7a4f' : 'var(--accent)',
              border: 'none', color: '#fff', borderRadius: 8,
              padding: '8px 18px', cursor: 'pointer',
              fontFamily: 'var(--font-ui)', fontSize: 13, fontWeight: 700,
              transition: 'background 0.2s',
            }}
          >
            {copied ? '✓ Copié !' : '📋 Copier JSON'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { transform: translateY(16px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
      `}</style>
    </div>
  )
}
