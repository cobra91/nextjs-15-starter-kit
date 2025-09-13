# Next.js Starter Kit

A production-ready Next.js boilerplate with authentication, database, internationalization, and modern UI components. Perfect for starting your next web project quickly.

## ✨ Features

- 🚀 **Next.js 15** with App Router and React 19
- 🔐 **Complete authentication** with NextAuth v5 (Google, GitHub, Email/Password)
- 🌍 **Internationalization** with next-intl (English, French, Spanish)
- 🎨 **Modern UI** with Tailwind CSS v4 and Shadcn/UI components
- 🗄️ **Database ready** with Prisma and PostgreSQL
- � **Responsive design** with mobile-first approach
- 🎯 **TypeScript** for type safety
- 🧪 **Testing setup** with Vitest and Playwright
- 📦 **Package management** with pnpm
- 🐳 **Docker configuration** included

## 🚀 Quick Start

Get your project running in minutes:

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd nextjs-starter-kit

# 2. Install dependencies
pnpm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# 4. Set up database
pnpm prisma generate
pnpm prisma migrate dev

# 5. Start development server
pnpm dev
```

Visit `http://localhost:3000` to see your application!

## 📜 Available Scripts

```bash
# Development
pnpm dev          # Start development server with hot reload
pnpm build        # Build for production
pnpm start        # Start production server

# Code Quality
pnpm lint         # Run ESLint
pnpm format       # Format code with Prettier
pnpm test         # Run tests with Vitest

# Database
pnpm prisma generate  # Generate Prisma client
pnpm prisma migrate dev  # Run development migrations
pnpm prisma studio      # Open database browser
```

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── components/         # React components
│   ├── auth/              # Authentication pages
│   ├── api/               # API routes
│   └── utils/             # Utility functions
├── lib/                   # Library files
├── messages/              # Translation files
├── prisma/                # Database schema
└── public/                # Static assets
```

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS v4, Shadcn/UI
- **Authentication**: NextAuth v5
- **Database**: Prisma with PostgreSQL
- **Internationalization**: next-intl
- **Testing**: Vitest, Playwright
- **Package Manager**: pnpm

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this boilerplate for your projects!

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing React framework
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [Shadcn/UI](https://ui.shadcn.com/) for the beautiful component library
- [NextAuth.js](https://next-auth.js.org/) for the complete authentication solution
