# Architecture - Next.js Starter Kit

## 🏗️ Architecture Générale

### Vue d'ensemble

Next.js Starter Kit est une base de projet moderne et complète pour construire des applications web avec Next.js 15, conçue avec les meilleures pratiques actuelles du développement web.

### Architecture Technique

```
┌─────────────────────────────────────────────────────────────┐
│                   Application Host                        │
├─────────────────────────────────────────────────────────────┤
│  Web Server                                                │
│  ├─────────────────┬─────────────────┬─────────────────────┤
│  │   Next.js App   │   PostgreSQL     │   Redis (cache)     │
│  │  (Frontend +    │    (Database)    │   (Memory cache)   │
│  │   API Routes)   │                  │                    │
│  └─────────────────┴─────────────────┴─────────────────────┤
│                    Docker Containers                        │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ Stack Technique

### Frontend

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4 + Shadcn/UI
- **State Management**: Zustand
- **Authentication**: NextAuth v5 (OAuth Google, GitHub + Email/Password)
- **Internationalization**: next-intl

### Backend

- **API Routes**: Next.js API Routes (serverless)
- **Database**: PostgreSQL
- **ORM**: Prisma (type-safe, auto-generated)
- **Cache**: Next.js In-memory cache + Redis optionnel
- **Security**: Chiffrement bcrypt pour mots de passe

### DevOps

- **Package Manager**: pnpm
- **Containers**: Docker + Docker Compose
- **Testing**: Vitest + Playwright
- **Code Quality**: ESLint + Prettier

### Services externes

- **Email Service**: SMTP (pour vérifications et notifications)
- **OAuth Providers**: Google, GitHub
- **Payment**: Stripe (optionnel)

## 🗄️ Architecture des Données

### Modèle de données Prisma

```prisma
// User (compte utilisateur)
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  password      String?
  emailVerified DateTime?
  image         String?
  role          Role      @default(USER)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relations
  accounts      Account[]
  sessions      Session[]
  projects      Project[]
  profiles      Profile[]
  subscriptions Subscription[]
  documents     Document[]
  logs          Log[]
}

// Project (projets utilisateur)
model Project {
  id          String   @id @default(cuid())
  name        String
  description String?
  userId      String
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  profiles    Profile[]
  documents   Document[]
}

// Profile (profils détaillés)
model Profile {
  id          String    @id @default(cuid())
  name        String
  userId      String
  projectId   String?
  bio         String?
  avatar      String?
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  project     Project?  @relation(fields: [projectId], references: [id], onDelete: Cascade)
}

// Document (documents et contenu)
model Document {
  id          String           @id @default(cuid())
  title       String
  type        DocumentType
  content     String           @db.Text
  userId      String?
  projectId   String?
  isPublished Boolean          @default(false)
  version     Int              @default(1)
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
  
  user        User?            @relation(fields: [userId], references: [id], onDelete: Cascade)
  project     Project?         @relation(fields: [projectId], references: [id], onDelete: Cascade)
}

// Subscription (abonnements)
model Subscription {
  id                String   @id @default(cuid())
  userId            String
  stripePriceId     String?
  stripeCustomerId  String?
  stripeSubscriptionId String?
  status            String
  periodStart       DateTime
  periodEnd         DateTime
  planType          PlanType @default(FREE)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

// Log (journal d'audit)
model Log {
  id        String      @id @default(cuid())
  level     LogLevel    // INFO, WARN, ERROR, DEBUG
  message   String
  metadata  Json?
  action    String?
  userId    String?
  timestamp DateTime    @default(now())
  ipAddress String?
  userAgent String?
  
  user      User?       @relation(fields: [userId], references: [id], onDelete: Cascade)
}

// Enums
enum Role {
  USER
  ADMIN
}

enum DocumentType {
  TERMS_OF_SERVICE
  PRIVACY_POLICY
  COOKIE_POLICY
  FAQ
  ABOUT
  ADMIN_GUIDE
}

enum PlanType {
  FREE
  PRO
  ENTERPRISE
}

enum LogLevel {
  INFO
  WARN
  ERROR
  DEBUG
}
```

## 🔐 Sécurité

### Authentification

- **NextAuth v5**: Gestion complète des sessions
- **OAuth Providers**: Google, GitHub
- **Email/Password**: Authentification traditionnelle
- **Email Verification**: Vérification des adresses email
- **Password Reset**: Réinitialisation sécurisée

### Protection des données

- **Mots de passe**: bcrypt + salting
- **Sessions**: Tokens JWT sécurisés
- **CSRF Protection**: Intégrée à NextAuth
- **Rate Limiting**: Middleware de limitation de débit
- **HTTPS**: Recommandé en production

## 🔄 Architecture d'Application

### Flux d'authentification

``` bash
1. Utilisateur visite l'application
   ↓
2. Vérification de session (NextAuth)
   ↓
3. Si non connecté : redirection vers /auth/signin
   ↓
4. Connexion via OAuth ou email/password
   ↓
5. Création de session et redirection
   ↓
6. Accès aux fonctionnalités protégées
```

### Structure des composants

``` bash
app/
├── components/          # Composants réutilisables
│   ├── ui/             # Composants UI de base (Shadcn)
│   ├── Navigation.tsx  # Navigation principale
│   └── ...             # Autres composants métier
├── auth/               # Pages d'authentification
├── api/                # Routes API
├── utils/              # Utilitaires
└── lib/                # Bibliothèques partagées
```

## 📊 Fonctionnalités Inclues

### Système d'authentification complet

- OAuth Google et GitHub
- Email/password avec vérification
- Gestion des sessions sécurisée
- Pages d'authentification pré-construites

### Base de données prête à l'emploi

- Schéma Prisma avec modèles de base
- Migrations incluses
- Relations bien définies
- Extensible pour les besoins métier

### Internationalisation

- Support multi-langues (EN, FR, ES)
- Gestion des traductions avec next-intl
- Structure facile à étendre

### UI moderne et accessible

- Composants Shadcn/UI
- Design responsive
- Accessibilité ARIA
- Thèmes clair/sombre

## 🚀 Configuration de Déploiement

### Docker Compose

```yaml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/nextjs_starter_kit
      - NEXTAUTH_URL=http://localhost:3000
      - NEXTAUTH_SECRET=your-secret
    depends_on:
      - db

  db:
    image: postgres:17
    environment:
      POSTGRES_DB: nextjs_starter_kit
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Configuration Environment

```bash
# .env.local
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here
DATABASE_URL=postgresql://user:pass@localhost:5432/nextjs_starter_kit

# OAuth (optionnel)
AUTH_GOOGLE_ID=your-google-id
AUTH_GOOGLE_SECRET=your-google-secret
AUTH_GITHUB_ID=your-github-id
AUTH_GITHUB_SECRET=your-github-secret

# Email (optionnel)
EMAIL_FROM=noreply@yourapp.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## 📈 Performance et Optimisation

### Optimisations incluses

- **Next.js 15**: Dernières optimisations de performance
- **TypeScript**: Sécurité des types et meilleure DX
- **Tailwind CSS**: CSS optimisé et purgé
- **Code Splitting**: Automatic avec Next.js
- **Image Optimization**: Composant Next.js Image

### Meilleures pratiques

- **Server Components**: Utilisation du SSR quand approprié
- **State Management**: Zustand pour un state management léger
- **Error Boundaries**: Gestion des erreurs graceful
- **Loading States**: UI d'attente pendant les chargements

---

**Architecture documentée** - Version 1.0
_Last updated: 2025_
