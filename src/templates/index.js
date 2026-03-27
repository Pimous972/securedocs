// src/templates/index.js

export const TEMPLATES = [
  {
    id: 'rapport',
    icon: '📋',
    name: 'Rapport d\'analyse',
    desc: 'Rapport structuré avec classifications',
    initialContent: [
      {
        type: 'heading',
        props: { level: 1 },
        content: 'Rapport d\'analyse — Classifié',
      },
      {
        type: 'paragraph',
        content: 'Auteur : ___________   |   Date : ___________   |   Version : 1.0',
      },
      {
        type: 'sensitivityText',
        props: { level: 'high', subtype: 'paragraph' },
        content: 'Résumé exécutif confidentiel : décrire ici les conclusions principales de l\'analyse. Diffusion strictement limitée.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: '1. Contexte et périmètre',
      },
      {
        type: 'paragraph',
        content: 'Décrire le contexte général, les objectifs et le périmètre de l\'analyse.',
      },
      {
        type: 'sensitivityText',
        props: { level: 'med', subtype: 'paragraph' },
        content: 'Données de contexte intermédiaires — usage interne uniquement. Ne pas transmettre à des tiers sans autorisation.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: '2. Résultats et observations',
      },
      {
        type: 'sensitivityImage',
        props: { level: 'med', imageUrl: '', caption: 'Figure 1 — Graphique des résultats' },
      },
      {
        type: 'sensitivityText',
        props: { level: 'low', subtype: 'text' },
        content: 'Synthèse des résultats observés, accessible à l\'équipe projet.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: '3. Recommandations',
      },
      {
        type: 'paragraph',
        content: 'Lister les recommandations issues de l\'analyse.',
      },
    ],
  },
  {
    id: 'incident',
    icon: '🚨',
    name: 'Rapport d\'incident',
    desc: 'Déclaration et analyse de sécurité',
    initialContent: [
      {
        type: 'heading',
        props: { level: 1 },
        content: 'Rapport d\'incident de sécurité',
      },
      {
        type: 'paragraph',
        content: 'ID Incident : INC-000   |   Sévérité : CRITIQUE   |   Date : ___________',
      },
      {
        type: 'sensitivityText',
        props: { level: 'high', subtype: 'paragraph' },
        content: 'Description détaillée de l\'incident — CONFIDENTIEL. Accès restreint aux responsables sécurité uniquement.',
      },
      {
        type: 'sensitivityImage',
        props: { level: 'high', imageUrl: '', caption: 'Capture d\'écran ou preuve de l\'incident' },
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: 'Analyse des causes racines',
      },
      {
        type: 'sensitivityText',
        props: { level: 'med', subtype: 'paragraph' },
        content: 'Causes identifiées, vecteurs d\'attaque et chronologie — usage restreint à l\'équipe CERT.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: 'Mesures correctives',
      },
      {
        type: 'sensitivityText',
        props: { level: 'low', subtype: 'paragraph' },
        content: 'Actions de remédiation mises en place. Plan de correction et calendrier associé.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: 'Suivi et clôture',
      },
      {
        type: 'paragraph',
        content: 'Statut : En cours   |   Responsable : ___________   |   Échéance : ___________',
      },
    ],
  },
  {
    id: 'note',
    icon: '📝',
    name: 'Note de service',
    desc: 'Communication interne structurée',
    initialContent: [
      {
        type: 'heading',
        props: { level: 1 },
        content: 'Note de service',
      },
      {
        type: 'paragraph',
        content: 'À : ___________   |   De : ___________   |   Objet : ___________',
      },
      {
        type: 'sensitivityText',
        props: { level: 'med', subtype: 'text' },
        content: 'Objet de la note et contexte important à porter à la connaissance des destinataires.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: 'Corps du message',
      },
      {
        type: 'paragraph',
        content: 'Développer le contenu principal de la note ici.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: 'Actions requises',
      },
      {
        type: 'bulletListItem',
        content: 'Action 1 — Responsable : ___________',
      },
      {
        type: 'bulletListItem',
        content: 'Action 2 — Responsable : ___________',
      },
      {
        type: 'bulletListItem',
        content: 'Action 3 — Responsable : ___________',
      },
      {
        type: 'sensitivityText',
        props: { level: 'low', subtype: 'text' },
        content: 'Informations complémentaires non sensibles destinées à l\'ensemble de l\'équipe.',
      },
    ],
  },
  {
    id: 'audit',
    icon: '🔍',
    name: 'Rapport d\'audit',
    desc: 'Audit de conformité et risques',
    initialContent: [
      {
        type: 'heading',
        props: { level: 1 },
        content: 'Rapport d\'audit de conformité',
      },
      {
        type: 'paragraph',
        content: 'Référentiel : ___________   |   Périmètre : ___________   |   Date : ___________',
      },
      {
        type: 'sensitivityText',
        props: { level: 'high', subtype: 'paragraph' },
        content: 'Résultats d\'audit confidentiels — accès limité à la direction et aux auditeurs mandatés.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: 'Points de non-conformité majeurs',
      },
      {
        type: 'sensitivityText',
        props: { level: 'high', subtype: 'paragraph' },
        content: 'Décrire les non-conformités critiques identifiées lors de l\'audit.',
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: 'Risques identifiés',
      },
      {
        type: 'sensitivityText',
        props: { level: 'med', subtype: 'paragraph' },
        content: 'Évaluation des risques par niveau de criticité — usage restreint.',
      },
      {
        type: 'sensitivityImage',
        props: { level: 'med', imageUrl: '', caption: 'Cartographie des risques' },
      },
      {
        type: 'heading',
        props: { level: 2 },
        content: 'Plan d\'action',
      },
      {
        type: 'sensitivityText',
        props: { level: 'low', subtype: 'paragraph' },
        content: 'Plan de remédiation et calendrier de mise en conformité.',
      },
    ],
  },
  {
    id: 'blank',
    icon: '✦',
    name: 'Document vierge',
    desc: 'Partir de zéro',
    initialContent: [
      {
        type: 'heading',
        props: { level: 1 },
        content: '',
      },
      {
        type: 'paragraph',
        content: '',
      },
    ],
  },
]
