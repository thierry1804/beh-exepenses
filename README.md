# ExpenseTracker - Système de Suivi des Dépenses Commerciales

Une application React + Supabase complète pour gérer les dépenses d'une activité commerciale avec gestion des rôles et clôture journalière.

## 🚀 Fonctionnalités

### Authentification et Rôles
- **Connexion sécurisée** (pas d'inscription publique)
- **Rôles utilisateurs** : Admin et Employee
- **Permissions différenciées** selon le rôle

### Dashboard
- **Métriques en temps réel** : Total mensuel, dépenses du jour, moyennes
- **Graphique de répartition** par catégorie (Chart.js)
- **Liste des 5 dernières dépenses** avec statuts visuels

### Gestion des Dépenses
- **CRUD complet** avec validation en temps réel
- **Catégories et fournisseurs** avec création rapide
- **Filtres avancés** (date, catégorie, fournisseur)
- **Système de verrouillage** après clôture journalière

### Clôture Journalière (Admin uniquement)
- **Interface calendrier** avec statuts visuels
- **Verrouillage automatique** des dépenses
- **Génération de rapports** CSV/PDF

### Interface Utilisateur
- **Design responsive** mobile-first
- **Navigation intuitive** avec sidebar collapsible
- **États visuels** pour dépenses verrouillées
- **Notifications toast** pour feedback utilisateur

## 🛠️ Stack Technique

- **Frontend** : React 18 + Vite + TypeScript
- **Backend** : Supabase (PostgreSQL + Auth)
- **Styling** : Tailwind CSS
- **State Management** : Context API
- **Routing** : React Router v6
- **Forms** : React Hook Form + Yup
- **Charts** : Recharts
- **Icons** : Lucide React

## 📦 Installation

1. **Cloner le projet**
   ```bash
   git clone [repository-url]
   cd expense-tracker
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configuration Supabase**
   ```bash
   # Copier le fichier d'exemple
   cp .env.example .env
   
   # Remplir avec vos clés Supabase
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Créer les tables Supabase**
   - Aller dans votre projet Supabase
   - Dans l'onglet "SQL Editor", exécuter le contenu de `supabase/migrations/create_expense_schema.sql`

5. **Créer un premier utilisateur admin**
   - Dans l'onglet "Authentication" de Supabase, créer un utilisateur
   - Insérer un profil admin dans la table `user_profiles` :
   ```sql
   INSERT INTO user_profiles (user_id, role, full_name)
   VALUES ('user_uuid_from_auth', 'admin', 'Admin User');
   ```

6. **Démarrer le serveur de développement**
   ```bash
   npm run dev
   ```

## 🗄️ Structure de la Base de Données

### Tables Principales

- **user_profiles** : Profils utilisateurs avec rôles
- **categories** : Catégories de dépenses
- **suppliers** : Informations fournisseurs
- **expenses** : Dépenses principales avec relations
- **closures** : Suivi des clôtures journalières

### Sécurité RLS

Toutes les tables utilisent Row Level Security (RLS) avec des politiques spécifiques :
- **Admins** : Accès complet à toutes les données
- **Employees** : Lecture seule + création de leurs propres dépenses
- **Verrouillage** : Modifications bloquées après clôture

## 🔐 Permissions par Rôle

### Admin
- ✅ CRUD complet sur toutes les entités
- ✅ Clôture/déclôture des journées
- ✅ Gestion des utilisateurs
- ✅ Accès à tous les exports
- ✅ Vue d'ensemble complète

### Employee
- ✅ Création de dépenses
- ✅ Consultation en lecture seule
- ❌ Pas de modification/suppression
- ❌ Pas de clôture
- ❌ Pas de gestion utilisateurs

## 📱 Responsive Design

L'application est optimisée pour tous les appareils :
- **Mobile** : Navigation drawer, formulaires adaptés
- **Tablet** : Layout en colonnes, sidebar collapsible
- **Desktop** : Sidebar fixe, vue d'ensemble complète

## 🚧 Développement

### Architecture
```
src/
├── components/          # Composants réutilisables
│   ├── Auth/           # Authentification
│   ├── Dashboard/      # Widgets dashboard
│   └── Layout/         # Layout principal
├── contexts/           # Contexts React (Auth)
├── hooks/             # Hooks personnalisés
├── lib/               # Configuration (Supabase)
├── pages/             # Pages principales
└── types/             # Types TypeScript
```

### Hooks Personnalisés
- `useAuth` : Gestion authentification et profils
- `useExpenses` : CRUD dépenses avec filtres
- `useCategories` : Gestion catégories
- `useSuppliers` : Gestion fournisseurs

### Scripts Disponibles
```bash
npm run dev          # Serveur de développement
npm run build        # Build production
npm run preview      # Aperçu build local
npm run lint         # Vérification ESLint
```

## 🔧 Configuration Avancée

### Variables d'Environnement
Toutes les variables commencent par `VITE_` pour être accessibles côté client.

### Politiques RLS Personnalisées
Les politiques peuvent être ajustées dans le fichier SQL de migration selon vos besoins spécifiques.

### Customisation UI
Le thème Tailwind peut être étendu dans `tailwind.config.js` pour personnaliser les couleurs, espacements, etc.

## 📊 Métriques et Analytics

L'application track automatiquement :
- Totaux par période (jour/mois)
- Répartition par catégorie
- Moyennes et tendances
- Historique des clôtures

## 🛡️ Sécurité

- **Authentication** : Supabase Auth avec JWT
- **Authorization** : RLS au niveau base de données
- **Validation** : Côté client (Yup) + serveur (PostgreSQL)
- **HTTPS** : Toutes les communications chiffrées

## 📈 Performance

- **Code Splitting** : Routes lazy-loaded
- **Caching** : Supabase RealTime subscriptions
- **Optimizations** : React.memo pour composants statiques
- **Bundle Size** : Analysé avec Vite bundle analyzer

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/amazing-feature`)
3. Commit les changes (`git commit -m 'Add amazing feature'`)
4. Push la branche (`git push origin feature/amazing-feature`)
5. Ouvrir une Pull Request

## 📄 License

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème :
1. Vérifier les issues existantes
2. Créer une nouvelle issue avec les détails
3. Inclure les logs d'erreur et étapes de reproduction

## 🎯 Roadmap

- [ ] Export PDF avancé avec graphiques
- [ ] Notifications push pour rappels
- [ ] Mode hors-ligne avec synchronisation
- [ ] API REST complète
- [ ] Application mobile (React Native)
- [ ] Intégration comptabilité (QuickBooks, etc.)