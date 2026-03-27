// src/App.jsx
import { BlockNoteSchema, defaultBlockSpecs } from '@blocknote/core';
import '@blocknote/core/fonts/inter.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import {
    SuggestionMenuController,
    getDefaultReactSlashMenuItems,
    useCreateBlockNote,
} from '@blocknote/react';
import { useCallback, useMemo, useState } from 'react';

import { SensitivityImageBlock, SensitivityTextBlock } from './blocks/SensitivityBlock.jsx';
import ExportModal from './components/ExportModal.jsx';
import PageMap from './components/PageMap.jsx';
import PdfExportModal from './components/PdfExportModal.jsx';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import { TEMPLATES } from './templates/index.js';

/* ── Custom schema with sensitivity blocks ────────────────────────── */
const schema = BlockNoteSchema.create({
    blockSpecs: {
        ...defaultBlockSpecs,
        sensitivityText: SensitivityTextBlock,
        sensitivityImage: SensitivityImageBlock,
    },
});

/* ── Custom slash menu items ──────────────────────────────────────── */
function getCustomSlashItems(editor) {
    const defaults = getDefaultReactSlashMenuItems(editor);

    const sensitivityItems = [
        {
            title: '🔴 Bloc Sensibilité HAUTE',
            subtext: 'Contenu confidentiel, accès très restreint',
            onItemClick: () => {
                editor.insertBlocks(
                    [{ type: 'sensitivityText', props: { level: 'high', subtype: 'text' } }],
                    editor.getTextCursorPosition().block,
                    'after'
                );
            },
            aliases: ['high', 'haute', 'confidentiel', 'sensibilite'],
            group: '🔐 Sensibilité',
        },
        {
            title: '🟠 Bloc Sensibilité MOYENNE',
            subtext: 'Usage interne, diffusion restreinte',
            onItemClick: () => {
                editor.insertBlocks(
                    [{ type: 'sensitivityText', props: { level: 'med', subtype: 'text' } }],
                    editor.getTextCursorPosition().block,
                    'after'
                );
            },
            aliases: ['med', 'moyenne', 'interne', 'sensibilite'],
            group: '🔐 Sensibilité',
        },
        {
            title: '🟢 Bloc Sensibilité FAIBLE',
            subtext: 'Faible risque, diffusion encadrée',
            onItemClick: () => {
                editor.insertBlocks(
                    [{ type: 'sensitivityText', props: { level: 'low', subtype: 'text' } }],
                    editor.getTextCursorPosition().block,
                    'after'
                );
            },
            aliases: ['low', 'faible', 'public', 'sensibilite'],
            group: '🔐 Sensibilité',
        },
        {
            title: '🖼 Image classifiée HAUTE',
            subtext: 'Image avec marquage de haute sensibilité',
            onItemClick: () => {
                editor.insertBlocks(
                    [{ type: 'sensitivityImage', props: { level: 'high' } }],
                    editor.getTextCursorPosition().block,
                    'after'
                );
            },
            aliases: ['image haute', 'photo confidentielle'],
            group: '🔐 Sensibilité',
        },
        {
            title: '🖼 Image classifiée MOYENNE',
            subtext: 'Image avec marquage de sensibilité moyenne',
            onItemClick: () => {
                editor.insertBlocks(
                    [{ type: 'sensitivityImage', props: { level: 'med' } }],
                    editor.getTextCursorPosition().block,
                    'after'
                );
            },
            aliases: ['image moyenne', 'photo interne'],
            group: '🔐 Sensibilité',
        },
        {
            title: '🖼 Image classifiée FAIBLE',
            subtext: 'Image avec marquage de faible sensibilité',
            onItemClick: () => {
                editor.insertBlocks(
                    [{ type: 'sensitivityImage', props: { level: 'low' } }],
                    editor.getTextCursorPosition().block,
                    'after'
                );
            },
            aliases: ['image faible', 'photo publique'],
            group: '🔐 Sensibilité',
        },
    ];

    return [...sensitivityItems, ...defaults];
}

/* ── Helpers ──────────────────────────────────────────────────────── */
function computeStats(blocks) {
    const stats = { high: 0, med: 0, low: 0 };
    function walk(list) {
        for (const b of list) {
            if (b.type === 'sensitivityText' || b.type === 'sensitivityImage') {
                const lvl = b.props?.level;
                if (lvl && stats[lvl] !== undefined) stats[lvl]++;
            }
            if (b.children?.length) walk(b.children);
        }
    }
    walk(blocks);
    return stats;
}

function computeDocSensitivity(stats) {
    if (stats.high > 0) return 'high';
    if (stats.med > 0) return 'med';
    return 'low';
}

/* ── Editor wrapper (re-mounts on template change) ────────────────── */
function Editor({ initialContent, onBlocksChange }) {
    const editor = useCreateBlockNote({
        schema,
        initialContent,
    });

    const handleChange = useCallback(() => {
        onBlocksChange(editor.document);
    }, [editor, onBlocksChange]);

    return (
        <BlockNoteView
            editor={editor}
            theme="dark"
            onChange={handleChange}
            style={{ width: '100%' }}
            slashMenu={false}
        >
            <SuggestionMenuController
                triggerCharacter="/"
                getItems={async query => {
                    const items = getCustomSlashItems(editor);
                    if (!query) return items;
                    return items.filter(
                        item =>
                            item.title.toLowerCase().includes(query.toLowerCase()) ||
                            (item.aliases || []).some(a =>
                                a.toLowerCase().includes(query.toLowerCase())
                            )
                    );
                }}
            />
        </BlockNoteView>
    );
}

/* ── Main App ─────────────────────────────────────────────────────── */
export default function App() {
    const [activeTemplateId, setActiveTemplateId] = useState(null);
    const [activeTemplateName, setActiveTemplateName] = useState('');
    const [editorKey, setEditorKey] = useState(0);
    const [initialContent, setInitialContent] = useState(null);
    const [blocks, setBlocks] = useState([]);
    const [docTitle, setDocTitle] = useState('');
    const [docType, setDocType] = useState('');
    const [docDate, setDocDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [summaryFields, setSummaryFields] = useState({
        text1: '',
        text2: '',
        text3: '',
        text4: '',
        text5: '',
    });
    const [showExportJson, setShowExportJson] = useState(false);
    const [showExportPdf, setShowExportPdf] = useState(false);

    const stats = useMemo(() => computeStats(blocks), [blocks]);
    const docSensitivity = useMemo(() => computeDocSensitivity(stats), [stats]);

    function handleSelectTemplate(template) {
        setActiveTemplateId(template.id);
        setActiveTemplateName(template.name);
        setInitialContent(template.initialContent);
        setDocTitle(template.name);
        setDocType(template.name);
        setEditorKey(k => k + 1);
        setBlocks(template.initialContent || []);
    }

    function updateSummaryField(key, value) {
        setSummaryFields(prev => ({ ...prev, [key]: value }));
    }

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            <Sidebar
                activeTemplate={activeTemplateId}
                onSelectTemplate={handleSelectTemplate}
                stats={stats}
            />

            <div
                style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    minWidth: 0,
                }}
            >
                <Topbar
                    docTitle={docTitle}
                    setDocTitle={setDocTitle}
                    docType={docType}
                    setDocType={setDocType}
                    docDate={docDate}
                    setDocDate={setDocDate}
                    docSensitivity={docSensitivity}
                    onExportJson={() => setShowExportJson(true)}
                    onExportPdf={() => setShowExportPdf(true)}
                    hasBlocks={blocks.length > 0}
                />

                <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minWidth: 0 }}>
                    {/* Editor zone */}
                    <div
                        style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '24px 60px 40px',
                            minWidth: 0,
                        }}
                    >
                        {!initialContent ? (
                            <EmptyState onSelectTemplate={handleSelectTemplate} />
                        ) : (
                            <>
                                <SummaryInputsPanel
                                    summaryFields={summaryFields}
                                    onChange={updateSummaryField}
                                />
                                <Editor
                                    key={editorKey}
                                    initialContent={initialContent}
                                    onBlocksChange={setBlocks}
                                />
                            </>
                        )}
                    </div>

                    {/* PageMap panel */}
                    {initialContent && <PageMap blocks={blocks} docSensitivity={docSensitivity} />}
                </div>
            </div>

            {showExportJson && (
                <ExportModal
                    title={docTitle}
                    blocks={blocks}
                    sensitivity={docSensitivity}
                    metadata={{ type: docType, date: docDate, summaryFields }}
                    onClose={() => setShowExportJson(false)}
                />
            )}

            {showExportPdf && (
                <PdfExportModal
                    title={docTitle}
                    blocks={blocks}
                    sensitivity={docSensitivity}
                    templateName={activeTemplateName}
                    metadata={{ type: docType, date: docDate, summaryFields }}
                    onClose={() => setShowExportPdf(false)}
                />
            )}
        </div>
    );
}

function SummaryInputsPanel({ summaryFields, onChange }) {
    const fields = [
        ['text1', 'Text 1'],
        ['text2', 'Text 2'],
        ['text3', 'Text 3'],
        ['text4', 'Text 4'],
        ['text5', 'Text 5'],
    ];

    return (
        <div
            style={{
                marginBottom: 24,
                border: '1px solid var(--border2)',
                borderRadius: 12,
                background: 'var(--surface)',
                padding: 16,
            }}
        >
            <div
                style={{
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '1.5px',
                    color: 'var(--muted)',
                    textTransform: 'uppercase',
                    marginBottom: 12,
                }}
            >
                Informations Page 2 (Text 1 à Text 5)
            </div>
            <div
                style={{
                    display: 'grid',
                    gap: 10,
                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                }}
            >
                {fields.map(([key, label]) => (
                    <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span
                            style={{
                                fontSize: 11,
                                color: 'var(--muted)',
                                fontFamily: 'var(--font-mono)',
                            }}
                        >
                            {label}
                        </span>
                        <textarea
                            value={summaryFields[key]}
                            onChange={e => onChange(key, e.target.value)}
                            placeholder={`Contenu ${label}...`}
                            rows={2}
                            style={{
                                width: '100%',
                                resize: 'vertical',
                                background: 'var(--surface2)',
                                border: '1px solid var(--border2)',
                                borderRadius: 8,
                                padding: '9px 10px',
                                color: 'var(--text)',
                                fontFamily: 'var(--font-ui)',
                                fontSize: 13,
                                outline: 'none',
                            }}
                        />
                    </label>
                ))}
            </div>
        </div>
    );
}

/* ── Empty state ──────────────────────────────────────────────────── */
function EmptyState({ onSelectTemplate }) {
    const quickTemplates = TEMPLATES.filter(t => t.id !== 'blank').slice(0, 3);

    return (
        <div style={{ textAlign: 'center', paddingTop: 80 }}>
            <div style={{ fontSize: 56, marginBottom: 20 }}>📄</div>
            <div style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
                Choisissez un template
            </div>
            <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 40 }}>
                Sélectionnez un template dans la barre de gauche, ou démarrez avec un suggéré
                ci-dessous.
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                {quickTemplates.map(t => (
                    <button
                        key={t.id}
                        onClick={() => onSelectTemplate(t)}
                        style={{
                            background: 'var(--surface)',
                            border: '1px solid var(--border2)',
                            borderRadius: 12,
                            padding: '16px 20px',
                            cursor: 'pointer',
                            color: 'var(--text)',
                            fontFamily: 'var(--font-ui)',
                            textAlign: 'center',
                            width: 160,
                            transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.borderColor = 'var(--accent)';
                            e.currentTarget.style.background = 'var(--accent-dim)';
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.borderColor = 'var(--border2)';
                            e.currentTarget.style.background = 'var(--surface)';
                        }}
                    >
                        <div style={{ fontSize: 28, marginBottom: 8 }}>{t.icon}</div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{t.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                            {t.desc}
                        </div>
                    </button>
                ))}
            </div>
            <div style={{ marginTop: 40, fontSize: 13, color: 'var(--muted)' }}>
                💡 Utilisez{' '}
                <kbd
                    style={{
                        background: 'var(--surface2)',
                        border: '1px solid var(--border2)',
                        borderRadius: 4,
                        padding: '1px 6px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 12,
                    }}
                >
                    /
                </kbd>{' '}
                dans l'éditeur pour insérer un bloc de sensibilité
            </div>
        </div>
    );
}
