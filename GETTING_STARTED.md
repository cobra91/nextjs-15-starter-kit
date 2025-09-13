# Getting Started with Next.js Starter Kit

This guide will help you set up the Next.js Starter Kit for your new project.

## Prerequisites

- Node.js 18+
- pnpm package manager
- PostgreSQL database

## 1. Clone and Install

```bash
git clone <your-repo-url>
cd nextjs-starter-kit
pnpm install
```

## 2. Environment Setup

Copy the environment variables and configure them:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual values:

### Required Variables

- `NEXTAUTH_SECRET` - Generate a random secret
- `DATABASE_URL` - Your PostgreSQL connection string

### Optional Variables

- OAuth providers (Google, GitHub)
- Email configuration for password reset

## 3. Database Setup

Initialize your database:

```bash
pnpm prisma generate
pnpm prisma migrate dev
```

## 4. Start Development

```bash
pnpm dev
```

Visit `http://localhost:3000` to see your application.

## 5. Next Steps

### Customization

- **Branding**: Update the app name in `package.json` and `app/layout.tsx`
- **Styling**: Modify `app/globals.css` and Tailwind config
- **Components**: Add new components in `app/components/`
- **Pages**: Create new pages in `app/`

### Authentication

The starter kit includes:

- Google OAuth
- GitHub OAuth  
- Email/password authentication
- Email verification (optional)

### Internationalization

Supported languages:

- English (default)
- French
- Spanish

Add more languages by creating translation files in `messages/`.

#### Generic Translation Keys

To make this boilerplate reusable across different types of applications, specific text strings have been replaced with generic translation keys:

**Before (application-specific):**

```json
{
  "hero": {
    "title": "Track API Costs",
    "description": "Built for SaaS creators who need to track their margins by user."
  }
}
```

**After (generic and reusable):**

```json
{
  "hero": {
    "title": "hero.title",
    "description": "hero.description"
  }
}
```

This approach allows you to:

- Use the same boilerplate for different types of applications
- Easily customize text content without modifying the code structure
- Maintain consistent translation patterns across all languages
- Make the starter kit truly generic and reusable

## Project Structure

``` bash
├── app/                    # Next.js App Router
│   ├── components/         # Reusable components
│   ├── auth/              # Authentication pages
│   ├── api/               # API routes
│   └── utils/             # Utilities
├── lib/                   # Library files
├── messages/              # Translation files
├── prisma/                # Database schema
└── public/                # Static assets
```

## Deployment

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

## Need Help?

Check the [README.md](README.md) for detailed information about features and technologies used.
