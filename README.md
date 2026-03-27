# 🔐 SecureDocs — Éditeur de Documents Classifiés

Éditeur de documents avec **BlockNote**, blocs personnalisés de sensibilité (haute / moyenne / faible) et templates prédéfinis.

---

## 🚀 Installation & démarrage

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer en développement
npm run dev

# 3. Build production
npm run build
```

Ouvrir : **http://localhost:5173**

---

## 📁 Structure du projet

```
securedocs/
├── src/
│   ├── App.jsx                    # Composant principal, schema BlockNote
│   ├── main.jsx                   # Point d'entrée React
│   │
│   ├── blocks/
│   │   └── SensitivityBlock.jsx   # Blocs personnalisés (texte + image)
│   │
│   ├── templates/
│   │   └── index.js               # 5 templates de documents
│   │
│   ├── components/
│   │   ├── Sidebar.jsx            # Barre latérale (templates + légende)
│   │   ├── Topbar.jsx             # Barre supérieure (titre + badge)
│   │   └── ExportModal.jsx        # Modal d'export JSON
│   │
│   └── styles/
│       └── global.css             # Styles globaux + surcharges BlockNote
│
├── index.html
├── vite.config.js
└── package.json
```

---

## 🧱 Blocs personnalisés

### `sensitivityText` — Bloc texte classifié

| Prop      | Valeurs               | Description             |
|-----------|-----------------------|-------------------------|
| `level`   | `high`, `med`, `low`  | Niveau de sensibilité   |
| `subtype` | `text`, `paragraph`   | Format du contenu       |

### `sensitivityImage` — Bloc image classifiée

| Prop       | Valeurs              | Description               |
|------------|----------------------|---------------------------|
| `level`    | `high`, `med`, `low` | Niveau de sensibilité     |
| `imageUrl` | string (base64/URL)  | Image encodée             |
| `caption`  | string               | Légende de l'image        |

---

## 📋 Templates inclus

| Template            | Description                            |
|---------------------|----------------------------------------|
| 📋 Rapport d'analyse | Rapport structuré avec classifications |
| 🚨 Rapport d'incident | Déclaration et analyse de sécurité    |
| 📝 Note de service   | Communication interne structurée       |
| 🔍 Rapport d'audit   | Audit de conformité et risques         |
| ✦ Document vierge    | Partir de zéro                        |

---

## 💡 Utilisation du slash menu

Tapez `/` dans l'éditeur pour accéder aux blocs personnalisés :

- `/haute` — Bloc sensibilité HAUTE
- `/moyenne` — Bloc sensibilité MOYENNE  
- `/faible` — Bloc sensibilité FAIBLE
- `/image haute` — Image classifiée HAUTE
- `/sensibilite` — Tous les blocs de sensibilité

---

## 🎨 Personnalisation

### Ajouter un template

Dans `src/templates/index.js`, ajouter un objet au tableau `TEMPLATES` :

```js
{
  id: 'mon-template',
  icon: '📊',
  name: 'Mon template',
  desc: 'Description courte',
  initialContent: [
    { type: 'heading', props: { level: 1 }, content: 'Mon titre' },
    { type: 'sensitivityText', props: { level: 'med', subtype: 'paragraph' }, content: 'Contenu classifié...' },
  ]
}
```

### Modifier les niveaux de sensibilité

Dans `src/blocks/SensitivityBlock.jsx`, éditer l'objet `LEVELS` :

```js
export const LEVELS = {
  high: { label: 'HAUTE', dot: '#f74f4f', ... },
  med:  { label: 'MOYENNE', dot: '#f7a44f', ... },
  low:  { label: 'FAIBLE', dot: '#4ff7a4', ... },
}
```

---

## 📦 Dépendances principales

| Package              | Version  | Rôle                        |
|----------------------|----------|-----------------------------|
| `@blocknote/core`    | ^0.25    | Moteur de l'éditeur         |
| `@blocknote/react`   | ^0.25    | Hooks et composants React   |
| `@blocknote/mantine` | ^0.25    | UI par défaut (thème dark)  |
| `react`              | ^18      | Framework UI                |
| `vite`               | ^5       | Build tool                  |
