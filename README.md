# ♻️ RecyCongo — Plateforme de Recyclage et Économie Circulaire

> **Transformons les déchets en ressources au Congo-Brazzaville** 🌍

RecyCongo est une plateforme web moderne dédiée à la gestion du recyclage et de l'économie circulaire. Elle facilite la collecte de déchets, l'accès aux matériaux recyclés et le suivi de l'impact environnemental en temps réel.

## 🎯 Objectif du Projet

Créer un écosystème numérique durable pour :
- ♻️ Centraliser les demandes de collecte de déchets
- 🛒 Faciliter l'accès à une marketplace de matériaux recyclés
- 📊 Mesurer et visualiser l'impact environnemental
- 🌱 Sensibiliser à l'économie circulaire en Afrique Centrale

## 🚀 Fonctionnalités Principales

### 📦 Collecte de Déchets
- Formulaire intuitif de demande de collecte
- Gestion complète (CRUD) des collectes
- Tableau de suivi des demandes programmées
- Graphique d'analyse par type de déchet
- Export des données en **PDF** et **Excel**
- Historique des collectes utilisateur

### 🛒 Marketplace de Matériaux Recyclés
- Catalogue complet de produits recyclables (plastique, papier, verre)
- Filtrage par catégorie de matériau
- Prix en FCFA (devise locale)
- Ajout et gestion de produits par utilisateurs
- Disponibilité et quantités actualisées

### 👤 Authentification & Gestion Utilisateurs
- Inscription et connexion sécurisées
- Gestion de profil utilisateur
- Zones personnalisées par utilisateur
- Stockage de session via `localStorage`
- Menu utilisateur avec déconnexion

### 📊 Statistiques & Métriques
- **Compteurs animés** : kg recyclés, CO₂ évités, emplois créés
- **Graphiques dynamiques** : Chart.js pour visualisation
- **Tableaux de bord** : suivi de l'impact global
- Mise à jour en temps réel des données

### 🌐 Fonctionnalités Avancées
- 🌤️ **Widget Météo** — Affichage temps réel via Open-Meteo API
- 📍 **Géolocalisation** — Détection automatique de position
- 📧 **Formulaire de Contact** — Communication directe
- 🎨 **Interface Optimisée** — Ergonomie et fluidité

### ♿ Accessibilité & UX
- Conforme aux standards WCAG
- Balises ARIA et structure sémantique
- Navigation intuitive par sections
- **Menu burger mobile** — Navigation adaptée pour petits écrans
- Responsive design (mobile, tablette, desktop)
- Animations fluides et transitions
- Notifications toast pour feedback utilisateur

## 📋 Stack Technique

| Aspect | Technology |
|--------|-----------|
| **Frontend** | HTML5, CSS3, JavaScript Vanilla |
| **Stockage** | localStorage (aucun backend requis) |
| **Graphiques** | Chart.js |
| **Export** | jsPDF + jsPDF AutoTable (PDF) + SheetJS/XLSX (Excel) |
| **APIs** | Open-Meteo (Météo), Geolocation API |
| **Fonts** | Google Fonts (Inter) |

## 📁 Structure du Projet

```
site-de-recyclage-dechets/
├── README.md                      # Documentation complète
│
    ├── index.html                 # SPA principale
    │   ├── Header & Navigation
    │   ├── Sections : Accueil, Collecte, Marketplace, Contact
    │   ├── Modal Authentification
    │   └── Responsive Layout
    │
    ├── style.css                  # Styles & Mise en page
    │   ├── Variables CSS (couleurs, espacements)
    │   ├── Composants réutilisables
    │   ├── Menu burger mobile (768px breakpoint)
    │   ├── Mise en page responsive
    │   └── Animations & Transitions
    │
    └── script.js                  # Logique applicative
        ├── Gestion d'état
        ├── Navigation & Routing
        ├── Menu burger & Responsive
        ├── CRUD : Collectes & Produits
        ├── Authentification utilisateur
        ├── Graphiques & Statistiques
        └── Intégrations APIs
```

## 🎮 Démarrage Rapide

### ✅ Prérequis
- Un navigateur moderne (Chrome, Firefox, Safari, Edge)
- Connexion internet (pour APIs et CDN)
- *(Optionnel)* Un serveur HTTP local

### 📥 Installation

```bash
# 1. Clonez ou téléchargez le projet
git clone <repository-url>
cd site-de-recyclage-dechets

# 2. Lancez l'application
# Option 1 : Ouverture directe (rapide)
open frontend/index.html

# Option 2 : Serveur local (recommandé pour APIs)
cd frontend
python -m http.server 8000
# Puis visitez : http://localhost:8000
```

### 🔐 Comptes de Démonstration

Utilisez ces identifiants pour tester :

| Email | Mot de passe | Statut |
|-------|------------|--------|
| `jean@example.com` | `password123` | Demo Account |
| `marie@example.com` | `password123` | Demo Account |
| — | — | Créez votre propre compte dans l'app |

## 💾 Gestion des Données

### Stockage
- ✅ **Local & Persistant** — `localStorage` du navigateur
- ✅ **Pas de serveur requis** — Données centralisées côté client
- ✅ **Export facile** — Téléchargez en PDF/Excel
- ✅ **Confidentialité** — Données stockées localement

### Données Initiales
```javascript
// Produits par défaut dans la marketplace
- Bouteilles plastique recyclées (FCFA 16,500)
- Cartons pliés pour recyclage (FCFA 12,000)
- Briques de verre nettoyées (FCFA 26,000)
```

## � Menu Burger Mobile

Le projet inclut un **menu burger responsive** pour une expérience optimale sur mobile :

### Caractéristiques
- 🍔 Bouton burger animé (hamburger ↔ croix)
- 📲 Menu plein écran sur mobile (breakpoint 768px)
- ⚡ Animations fluides avec transitions CSS
- 🎯 Fermeture automatique après navigation
- ♿ Support complet WCAG (aria-expanded, aria-labels)
- 🖱️ Fermeture au clic en dehors du menu
- 📱 Responsive automatique au redimensionnement

### Fonctions JavaScript
```javascript
toggleMobileMenu()      // Bascule l'ouverture/fermeture du menu
closeMobileMenu()       // Ferme le menu
```

### Comportement
- **Desktop** : Navigation horizontale classique
- **Tablette** : Menu burger actif (< 768px)
- **Mobile** : Menu plein écran avec animation

## �🔧 Configuration & Personnalisation

Les paramètres principaux sont dans `script.js` :

```javascript
// Devise locale
FCFA = 'FCFA'

// Système de stockage
STORE.get(key, fallback)      // Récupérer une valeur
STORE.set(key, value)         // Définir une valeur

// État global
currentUser                   // Utilisateur connecté
collectes[]                   // Collectes programmées
products[]                    // Catalogue de produits
messages[]                    // Messages reçus
users[]                       // Comptes utilisateurs
```

## 📈 Métriques Suivies

| Métrique | Description |
|----------|------------|
| **kg recyclés** | Poids total des déchets collectés |
| **CO₂ évités** | Impact carbone estimé (kg CO₂ eq) |
| **Emplois créés** | Nombre de jobs générés par le recyclage |
| **Types de déchets** | Répartition par catégorie |

## 🌍 Localisation

| Paramètre | Valeur |
|-----------|--------|
| **Langue** | Français |
| **Devise** | FCFA (Franc CFA) |
| **Zone** | Congo-Brazzaville, Afrique Centrale |
| **Capitale** | Brazzaville |
| **Fuseau horaire** | GMT+1 |

## 🔐 Recommandations Sécurité

⚠️ **Important pour la production :**

```
❌ Ne pas déployer tel quel en production
✅ Ajouter un backend sécurisé (Node.js, Django, etc.)
✅ Implémenter HTTPS obligatoire
✅ Valider tous les inputs côté serveur
✅ Authentification robuste (OAuth2, JWT)
✅ Base de données centralisée (MongoDB, PostgreSQL)
✅ Chiffrer les données sensibles
```

## 🛣️ Roadmap & Améliorations Futures

**Phase 1 (Court terme)**
- [ ] Backend Node.js/Express
- [ ] Base de données MongoDB
- [ ] API REST documentée (Swagger/OpenAPI)

**Phase 2 (Moyen terme)**
- [ ] Authentification OAuth2 / SSO
- [ ] Paiements Mobile Money (MTN, Vodafone)
- [ ] Dashboard administrateur
- [ ] Gestion des rôles (Collecteur, Vendeur, Admin)

**Phase 3 (Long terme)**
- [ ] Application mobile native (React Native)
- [ ] Notifications push
- [ ] Carte interactive avec géolocalisation
- [ ] Partenaires API (collecteurs, recycleurs)
- [ ] Système de score/récompenses

## 📚 Documentation Supplémentaire

### APIs Utilisées
- **Open-Meteo** : Météo gratuite et sans clé API
- **Geolocation API** : Détection position via navigateur
- **Chart.js** : Visualisation des données

### Bibliothèques CDN
```html
<!-- Tous les CDN sont chargés depuis le fichier index.html -->
Chart.js, jsPDF, SheetJS, Google Fonts
```

## 📞 Support & Contact

**Dans l'application :**
- 📧 Formulaire de contact (section Contact)
- 👤 Menu utilisateur (coin supérieur droit)

**Informations Projet :**
- 📍 Brazzaville, Congo-Brazzaville
- 📱 +242 06 593 68 20

## 🤝 Contribution

Les contributions sont bienvenues ! Pour contribuer :

1. Forkez le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add AmazingFeature'`)
4. Pushez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

**MIT License** — Libre d'utilisation et de modification

```
Copyright (c) 2024 RecyCongo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software...
```

## ❤️ Merci

Créé avec ❤️ pour un **Congo-Brazzaville plus vert et durable**.

---

**Version** : 1.0.0  
**Dernière mise à jour** : Juillet 2024  
**Status** : ✅ Production Ready (avec backend recommandé)
