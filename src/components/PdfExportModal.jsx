// src/components/PdfExportModal.jsx
import { useState } from 'react'
import { exportToPDF } from '../pdf/pdfExporter.js'

export default function PdfExportModal({ title, blocks, sensitivity, templateName, metadata, onClose }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleExport() {
    setLoading(true)
    setError('')
    try {
      const bytes = await exportToPDF({
        title,
        blocks,
        sensitivity,
        templateName,
        metadata,
      })
      const blob = new Blob([bytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${title.replace(/[^a-zA-Z0-9]/g, '_') || 'document'}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      onClose()
    } catch (e) {
      console.error(e)
      setError('Erreur lors de la génération du PDF : ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  const SENS_COLORS = { high: 'var(--high-label)', med: 'var(--med-label)', low: 'var(--low-label)' }
  const SENS_LABELS = { high: 'HAUTE', med: 'MOYENNE', low: 'FAIBLE' }

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.72)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, backdropFilter: 'blur(4px)',
      }}
    >
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border2)',
        borderRadius: 16,
        padding: 32,
        width: 520,
        maxWidth: '90vw',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ fontSize: 22 }}>📄</span>
          <div style={{ fontSize: 20, fontWeight: 800 }}>Export PDF</div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 20, fontFamily: 'var(--font-mono)' }}>
          Format A4 paysage · fond blanc · Sensibilité&nbsp;
          <span style={{ color: SENS_COLORS[sensitivity], fontWeight: 700 }}>{SENS_LABELS[sensitivity]}</span>
        </div>

        <div style={{
          marginBottom: 20,
          border: '1px solid var(--border2)',
          borderRadius: 10,
          padding: 12,
          background: 'var(--surface2)',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 10,
        }}>
          <Info label="Titre" value={title || 'Sans titre'} />
          <Info label="Template" value={templateName || 'Non défini'} />
          <Info label="Type" value={metadata?.type || 'Non défini'} />
          <Info label="Date" value={metadata?.date || 'Non définie'} />
        </div>

        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '1.5px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 7 }}>
            Contenu de la page 2
          </div>
          <div style={{ fontSize: 12, color: 'var(--text)' }}>
            Les champs <b>Text 1</b> à <b>Text 5</b> saisis dans l'application seront rendus en tableau pleine largeur.
          </div>
        </div>

        {error && (
          <div style={{ marginBottom: 14, padding: '8px 12px', background: 'var(--high-bg)', border: '1px solid var(--high-border)', borderRadius: 6, fontSize: 12, color: 'var(--high-label)' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              background: 'var(--surface2)', border: '1px solid var(--border2)',
              color: 'var(--text)', borderRadius: 8, padding: '9px 18px',
              cursor: 'pointer', fontFamily: 'var(--font-ui)', fontSize: 13, fontWeight: 600,
            }}
          >
            Annuler
          </button>
          <button
            onClick={handleExport}
            disabled={loading}
            style={{
              background: loading ? '#2a3050' : '#4f6ef7',
              border: 'none', color: '#fff', borderRadius: 8,
              padding: '9px 20px', cursor: loading ? 'wait' : 'pointer',
              fontFamily: 'var(--font-ui)', fontSize: 13, fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 8, opacity: loading ? 0.7 : 1,
              transition: 'all 0.15s',
            }}
          >
            {loading ? (
              <>
                <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span>
                Génération…
              </>
            ) : '📥 Télécharger le PDF'}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '1px', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text)', wordBreak: 'break-word' }}>{value}</div>
    </div>
  )
}
