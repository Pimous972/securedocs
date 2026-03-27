// src/blocks/SensitivityBlock.jsx
import { defaultProps } from '@blocknote/core'
import { createReactBlockSpec } from '@blocknote/react'
import { useRef } from 'react'

/* ── Config ─────────────────────────────────────────────────────── */
export const LEVELS = {
  high: { label: 'HAUTE', dot: '#f74f4f', textColor: 'var(--high-label)', bg: 'var(--high-bg)', border: 'var(--high-border)' },
  med: { label: 'MOYENNE', dot: '#f7a44f', textColor: 'var(--med-label)', bg: 'var(--med-bg)', border: 'var(--med-border)' },
  low: { label: 'FAIBLE', dot: '#4ff7a4', textColor: 'var(--low-label)', bg: 'var(--low-bg)', border: 'var(--low-border)' },
}

export const IMAGE_SIZE_OPTIONS = {
  small: 'Petite',
  medium: 'Moyenne',
  large: 'Grande',
  full: 'Pleine largeur',
}

/* ── Sensitivity Text/Paragraph Block ──────────────────────────── */
export const SensitivityTextBlock = createReactBlockSpec(
  {
    type: 'sensitivityText',
    propSchema: {
      ...defaultProps,
      level: { default: 'low' },
      subtype: { default: 'text' },
    },
    content: 'inline',
  },
  {
    render: ({ block, editor, contentRef }) => {
      const { level, subtype } = block.props
      const cfg = LEVELS[level] || LEVELS.low

      function setLevel(lvl) {
        editor.updateBlock(block, { props: { level: lvl } })
      }
      function setSubtype(st) {
        editor.updateBlock(block, { props: { subtype: st } })
      }

      return (
        <div
          style={{
            borderLeft: `3px solid ${cfg.dot}`,
            borderRadius: '0 8px 8px 0',
            padding: '12px 14px 12px 16px',
            margin: '4px 0',
            background: cfg.bg,
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <span style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '1.5px',
              textTransform: 'uppercase', padding: '2px 8px', borderRadius: 4,
              fontFamily: 'var(--font-mono)', background: `${cfg.dot}22`, color: cfg.textColor,
              border: `1px solid ${cfg.border}`,
            }}>
              {cfg.label}
            </span>
            <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
              · {subtype === 'paragraph' ? 'PARAGRAPHE' : 'TEXTE'}
            </span>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
              {['text', 'paragraph'].map(st => (
                <CtrlBtn
                  key={st}
                  active={subtype === st}
                  onClick={() => setSubtype(st)}
                  label={st === 'text' ? 'T' : '¶'}
                  title={st === 'text' ? 'Texte court' : 'Paragraphe'}
                />
              ))}
              <Divider />
              {Object.entries(LEVELS).map(([k, v]) => (
                <CtrlBtn
                  key={k}
                  active={level === k}
                  onClick={() => setLevel(k)}
                  label={v.label.slice(0, 4)}
                  title={v.label}
                  activeColor={v.textColor}
                  dotColor={v.dot}
                />
              ))}
            </div>
          </div>

          <div
            ref={contentRef}
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: 14,
              lineHeight: subtype === 'paragraph' ? 1.8 : 1.6,
              color: 'var(--text)',
              minHeight: subtype === 'paragraph' ? 72 : 28,
            }}
          />

          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            Sensibilité · {cfg.label}
          </div>
        </div>
      )
    },
  }
)

/* ── Sensitivity Image Block ────────────────────────────────────── */
export const SensitivityImageBlock = createReactBlockSpec(
  {
    type: 'sensitivityImage',
    propSchema: {
      ...defaultProps,
      level: { default: 'low' },
      imageUrl: { default: '' },
      caption: { default: '' },
      displaySize: { default: 'medium' },
      captureDate: { default: '' },
      geo: { default: '' },
      imageTitle: { default: '' },
      imageLabel: { default: '' },
      description: { default: '' },
    },
    content: 'none',
  },
  {
    render: ({ block, editor }) => {
      const {
        level,
        imageUrl,
        caption,
        displaySize,
        captureDate,
        geo,
        imageTitle,
        imageLabel,
        description,
      } = block.props
      const cfg = LEVELS[level] || LEVELS.low
      const fileRef = useRef(null)

      function setProp(key, value) {
        editor.updateBlock(block, { props: { [key]: value } })
      }

      function setLevel(lvl) {
        setProp('level', lvl)
      }

      function handleFile(e) {
        const file = e.target.files[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = ev => {
          editor.updateBlock(block, { props: { imageUrl: ev.target.result } })
        }
        reader.readAsDataURL(file)
      }

      return (
        <div
          style={{
            borderLeft: `3px solid ${cfg.dot}`,
            borderRadius: '0 8px 8px 0',
            padding: '12px 14px 12px 16px',
            margin: '4px 0',
            background: cfg.bg,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <span style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '1.5px',
              textTransform: 'uppercase', padding: '2px 8px', borderRadius: 4,
              fontFamily: 'var(--font-mono)', background: `${cfg.dot}22`, color: cfg.textColor,
              border: `1px solid ${cfg.border}`,
            }}>
              {cfg.label}
            </span>
            <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>· IMAGE</span>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
              {Object.entries(LEVELS).map(([k, v]) => (
                <CtrlBtn
                  key={k}
                  active={level === k}
                  onClick={() => setLevel(k)}
                  label={v.label.slice(0, 4)}
                  title={v.label}
                  activeColor={v.textColor}
                  dotColor={v.dot}
                />
              ))}
            </div>
          </div>

          <div
            onClick={() => fileRef.current.click()}
            style={{
              width: '100%',
              minHeight: 140,
              border: `2px dashed ${imageUrl ? cfg.dot + '44' : 'var(--border2)'}`,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'hidden',
              position: 'relative',
              transition: 'all 0.15s',
              background: imageUrl ? 'transparent' : 'rgba(255,255,255,0.02)',
            }}
          >
            {imageUrl ? (
              <>
                <img
                  src={imageUrl}
                  alt="classifie"
                  style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 6 }}
                />
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'rgba(0,0,0,0.55)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: 0, transition: 'opacity 0.15s',
                  fontSize: 13, color: '#fff', gap: 6,
                }}
                  onMouseEnter={e => e.currentTarget.style.opacity = 1}
                  onMouseLeave={e => e.currentTarget.style.opacity = 0}
                >
                  Remplacer l'image
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>IMG</div>
                <div style={{ fontSize: 13 }}>Cliquer pour ajouter une image</div>
                <div style={{ fontSize: 11, marginTop: 4, opacity: 0.6 }}>JPG, PNG, GIF, WebP</div>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />

          <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            <Field
              label="Taille PDF"
              as="select"
              value={displaySize}
              onChange={value => setProp('displaySize', value)}
              options={Object.entries(IMAGE_SIZE_OPTIONS).map(([k, v]) => ({ value: k, label: v }))}
            />
            <Field
              label="Date image"
              type="date"
              value={captureDate}
              onChange={value => setProp('captureDate', value)}
            />
            <Field
              label="Coordonnées geo"
              value={geo}
              onChange={value => setProp('geo', value)}
              placeholder="Ex: 48.8566, 2.3522"
            />
            <Field
              label="Titre"
              value={imageTitle}
              onChange={value => setProp('imageTitle', value)}
              placeholder="Titre image..."
            />
            <Field
              label="Label"
              value={imageLabel}
              onChange={value => setProp('imageLabel', value)}
              placeholder="Label..."
            />
          </div>

          <Field
            label="Description"
            as="textarea"
            value={description}
            onChange={value => setProp('description', value)}
            placeholder="Description pour le PDF..."
          />

          <Field
            label="Legende"
            value={caption}
            onChange={value => setProp('caption', value)}
            placeholder="Legende de l'image (optionnel)..."
          />

          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            Image classifiee · {cfg.label}
          </div>
        </div>
      )
    },
  }
)

function Field({ label, as = 'input', value, onChange, type = 'text', options = [], placeholder = '' }) {
  const baseStyle = {
    width: '100%',
    background: 'var(--surface2)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    color: 'var(--text)',
    fontFamily: 'var(--font-ui)',
    fontSize: 12,
    padding: '7px 9px',
    outline: 'none',
  }

  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 8 }}>
      <span style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--font-mono)', letterSpacing: '1px', textTransform: 'uppercase' }}>
        {label}
      </span>
      {as === 'select' ? (
        <select value={value} onChange={e => onChange(e.target.value)} style={baseStyle}>
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : as === 'textarea' ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          style={{ ...baseStyle, resize: 'vertical' }}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={baseStyle}
        />
      )}
    </label>
  )
}

/* ── Reusable small components ──────────────────────────────────── */
function CtrlBtn({ active, onClick, label, title, activeColor, dotColor }) {
  return (
    <button
      title={title}
      onClick={onClick}
      style={{
        background: active ? (activeColor ? `${dotColor}22` : 'var(--accent-dim)') : 'rgba(255,255,255,0.04)',
        border: `1px solid ${active ? (dotColor || 'var(--accent)') : 'var(--border2)'}`,
        borderRadius: 4,
        padding: '2px 7px',
        fontSize: 10,
        cursor: 'pointer',
        color: active ? (activeColor || 'var(--accent)') : 'var(--muted)',
        fontFamily: 'var(--font-mono)',
        fontWeight: active ? 700 : 400,
        transition: 'all 0.15s',
        letterSpacing: '0.5px',
      }}
    >
      {label}
    </button>
  )
}

function Divider() {
  return <span style={{ width: 1, height: 14, background: 'var(--border2)', display: 'inline-block', margin: '0 2px' }} />
}
