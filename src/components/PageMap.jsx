// src/components/PageMap.jsx
// Right panel: shows which PDF page each block will land on

import { useMemo } from 'react';
import { LEVELS } from '../blocks/SensitivityBlock.jsx';
import { PAGE_H, PAGE_W, paginateBlocks } from '../pdf/pdfExporter.js';

const PAGE_TYPE_COLORS = {
    cover: '#4f6ef7',
    summary: '#a44ff7',
    content: '#4ff7a4',
};

// APRÈS
function extractText(contentArr) {
    if (!contentArr) return '';
    if (typeof contentArr === 'string') return contentArr;
    if (!Array.isArray(contentArr)) return '';
    return contentArr
        .map(c => {
            if (!c) return '';
            if (typeof c === 'string') return c;
            if (c.type === 'text') return c.text || '';
            return '';
        })
        .join('');
}

function blockLabel(block) {
    const text = extractText(block.content);
    const preview = text.slice(0, 38) + (text.length > 38 ? '…' : '');
    switch (block.type) {
        case 'heading':
            return { icon: '📌', label: preview || 'Titre', tag: `H${block.props?.level || 2}` };
        case 'paragraph':
            return { icon: '¶', label: preview || 'Paragraphe', tag: 'TXT' };
        case 'bulletListItem':
            return { icon: '•', label: preview || 'Élément liste', tag: 'LIST' };
        case 'numberedListItem':
            return { icon: '1.', label: preview || 'Élément numéroté', tag: 'LIST' };
        case 'sensitivityText':
            return {
                icon: '🔒',
                label: preview || 'Bloc texte classifié',
                tag: (LEVELS[block.props?.level]?.label || 'FAIBLE').slice(0, 4),
                level: block.props?.level,
            };
        case 'sensitivityImage':
            return {
                icon: '🖼',
                label: block.props?.caption || 'Image classifiée',
                tag: (LEVELS[block.props?.level]?.label || 'FAIBLE').slice(0, 4),
                level: block.props?.level,
            };
        default:
            return { icon: '□', label: block.type, tag: '?' };
    }
}

function MiniPage({ pageNum, type, pageIndex, items, isActive }) {
    const ratio = PAGE_H / PAGE_W; // ~0.707 for A4 landscape
    const pw = 140;
    const ph = Math.round(pw * ratio);
    const typeColor = PAGE_TYPE_COLORS[type] || '#4ff7a4';

    const pageTitle =
        type === 'cover'
            ? 'Page de titre'
            : type === 'summary'
              ? 'Résumé'
              : `Contenu ${pageIndex + 1}`;

    return (
        <div
            style={{
                marginBottom: 16,
                border: `1px solid ${isActive ? typeColor : 'var(--border2)'}`,
                borderRadius: 8,
                overflow: 'hidden',
                background: 'var(--surface2)',
                transition: 'border-color 0.2s',
            }}
        >
            {/* Page header */}
            <div
                style={{
                    background: isActive ? `${typeColor}18` : 'var(--surface)',
                    borderBottom: `1px solid var(--border)`,
                    padding: '6px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                }}
            >
                <div
                    style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: typeColor,
                        flexShrink: 0,
                    }}
                />
                <span
                    style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: typeColor,
                        fontFamily: 'var(--font-mono)',
                        flex: 1,
                    }}
                >
                    P.{pageNum}
                </span>
                <span style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--font-ui)' }}>
                    {pageTitle}
                </span>
            </div>

            {/* Mini thumbnail */}
            <div
                style={{
                    margin: '8px 10px 6px',
                    width: pw,
                    height: ph,
                    background: '#0c0e14',
                    borderRadius: 4,
                    border: '1px solid var(--border)',
                    position: 'relative',
                    overflow: 'hidden',
                    flexShrink: 0,
                }}
            >
                {/* Header stripe */}
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: ph * 0.08,
                        background: '#1a1e2a',
                    }}
                />
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: 2,
                        height: ph * 0.08,
                        background: typeColor,
                    }}
                />

                {/* Content simulation */}
                {type === 'cover' && (
                    <>
                        <div
                            style={{
                                position: 'absolute',
                                left: 3,
                                top: ph * 0.12,
                                width: 3,
                                height: ph * 0.6,
                                background: typeColor,
                                borderRadius: 1,
                            }}
                        />
                        <div
                            style={{
                                position: 'absolute',
                                left: 9,
                                top: ph * 0.32,
                                width: pw * 0.55,
                                height: 3,
                                background: typeColor + '99',
                                borderRadius: 1,
                            }}
                        />
                        <div
                            style={{
                                position: 'absolute',
                                left: 9,
                                top: ph * 0.42,
                                width: pw * 0.7,
                                height: 6,
                                background: '#3a3f55',
                                borderRadius: 1,
                            }}
                        />
                        <div
                            style={{
                                position: 'absolute',
                                left: 9,
                                top: ph * 0.52,
                                width: pw * 0.5,
                                height: 4,
                                background: '#2a2f45',
                                borderRadius: 1,
                            }}
                        />
                        <div
                            style={{
                                position: 'absolute',
                                bottom: ph * 0.08,
                                left: 8,
                                right: 8,
                                height: 14,
                                background: '#1a1e2a',
                                borderRadius: 2,
                            }}
                        />
                    </>
                )}
                {type === 'summary' && (
                    <>
                        {[0, 1, 2, 3, 4].map(i => (
                            <div
                                key={i}
                                style={{
                                    position: 'absolute',
                                    left: 8 + (i * (pw - 16)) / 5,
                                    top: ph * 0.18,
                                    width: (pw - 16) / 5 - 2,
                                    height: 16,
                                    background: '#1a2030',
                                    borderRadius: 2,
                                    borderTop: `2px solid ${i < 2 ? '#4f6ef7' : i === 2 ? '#f74f4f' : i === 3 ? '#f7a44f' : '#4ff7a4'}`,
                                }}
                            />
                        ))}
                        {[0, 1, 2, 3].map(i => (
                            <div
                                key={i}
                                style={{
                                    position: 'absolute',
                                    left: 8,
                                    right: 8,
                                    top: ph * 0.45 + i * 10,
                                    height: 7,
                                    background: '#1a1e28',
                                    borderRadius: 1,
                                }}
                            />
                        ))}
                    </>
                )}
                {type === 'content' &&
                    items.map((item, i) => {
                        const top = ph * 0.15 + i * 12;
                        if (top > ph - 14) return null;
                        const isHighlight =
                            item.type === 'sensitivityText' || item.type === 'sensitivityImage';
                        const lvlColor = isHighlight
                            ? LEVELS[item.props?.level]?.dot || '#4ff7a4'
                            : null;
                        return (
                            <div
                                key={i}
                                style={{
                                    position: 'absolute',
                                    left: isHighlight ? 5 : 8,
                                    right: 8,
                                    top,
                                    height: item.type === 'sensitivityImage' ? 20 : 7,
                                    background: isHighlight ? lvlColor + '22' : '#1e2235',
                                    borderLeft: isHighlight ? `2px solid ${lvlColor}` : 'none',
                                    borderRadius: 1,
                                }}
                            />
                        );
                    })}

                {/* Footer stripe */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: ph * 0.06,
                        background: '#1a1e2a',
                    }}
                />
            </div>

            {/* Block list */}
            {items.length > 0 && (
                <div
                    style={{
                        padding: '0 10px 8px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                    }}
                >
                    {items.slice(0, 6).map((item, i) => {
                        const { icon, label, tag, level } = blockLabel(item);
                        const lvlDot = level ? LEVELS[level]?.dot : null;
                        return (
                            <div
                                key={i}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    fontSize: 10,
                                    padding: '2px 4px',
                                    borderRadius: 3,
                                    background: level ? LEVELS[level]?.dot + '0e' : 'transparent',
                                }}
                            >
                                <span style={{ fontSize: 10, flexShrink: 0 }}>{icon}</span>
                                <span
                                    style={{
                                        flex: 1,
                                        color: 'var(--muted)',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {label}
                                </span>
                                <span
                                    style={{
                                        fontSize: 8,
                                        fontFamily: 'var(--font-mono)',
                                        fontWeight: 700,
                                        color: lvlDot || 'var(--muted)',
                                        background: lvlDot ? lvlDot + '18' : 'var(--surface)',
                                        padding: '1px 3px',
                                        borderRadius: 2,
                                        flexShrink: 0,
                                    }}
                                >
                                    {tag}
                                </span>
                            </div>
                        );
                    })}
                    {items.length > 6 && (
                        <div
                            style={{
                                fontSize: 9,
                                color: 'var(--muted)',
                                paddingLeft: 4,
                                fontFamily: 'var(--font-mono)',
                            }}
                        >
                            +{items.length - 6} blocs…
                        </div>
                    )}
                </div>
            )}
            {type !== 'cover' && type !== 'summary' && items.length === 0 && (
                <div
                    style={{
                        padding: '4px 10px 8px',
                        fontSize: 10,
                        color: 'var(--muted)',
                        fontStyle: 'italic',
                    }}
                >
                    Page vide
                </div>
            )}
        </div>
    );
}

export default function PageMap({ blocks, docSensitivity }) {
    const contentPageGroups = useMemo(() => paginateBlocks(blocks), [blocks]);
    const totalPages = 2 + contentPageGroups.length;

    return (
        <div
            style={{
                width: 200,
                background: 'var(--surface)',
                borderLeft: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                flexShrink: 0,
            }}
        >
            {/* Header */}
            <div style={{ padding: '14px 14px 10px', borderBottom: '1px solid var(--border)' }}>
                <div
                    style={{
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: '2px',
                        color: 'var(--muted)',
                        textTransform: 'uppercase',
                        marginBottom: 4,
                    }}
                >
                    Aperçu PDF
                </div>
                <div
                    style={{
                        fontSize: 11,
                        color: 'var(--text)',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 600,
                    }}
                >
                    {totalPages} page{totalPages > 1 ? 's' : ''} · A4 ⟷
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                    {Object.entries(PAGE_TYPE_COLORS).map(([type, color]) => (
                        <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <div
                                style={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    background: color,
                                }}
                            />
                            <span
                                style={{
                                    fontSize: 9,
                                    color: 'var(--muted)',
                                    textTransform: 'capitalize',
                                }}
                            >
                                {type === 'cover'
                                    ? 'Titre'
                                    : type === 'summary'
                                      ? 'Résumé'
                                      : 'Contenu'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Page list */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
                <MiniPage pageNum={1} type="cover" items={[]} />
                <MiniPage pageNum={2} type="summary" items={[]} />
                {contentPageGroups.map((items, i) => (
                    <MiniPage key={i} pageNum={3 + i} type="content" pageIndex={i} items={items} />
                ))}
            </div>
        </div>
    );
}
