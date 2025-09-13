// auth.ts
import { PrismaAdapter } from '@auth/prisma-adapter';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import NextAuth, { CredentialsSignin } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Github from 'next-auth/providers/github';
import Google from 'next-auth/providers/google';

import { sendEmailVerification } from '@/utils/email';

const prisma = new PrismaClient();

// Custom error classes for better error messages
class UserNotFoundError extends CredentialsSignin {
  code = 'User not found';
}

class UserNotConfiguredError extends CredentialsSignin {
  code = 'User not configured';
}

class InvalidPasswordError extends CredentialsSignin {
  code = 'Invalid credentials';
}
// Custom types for NextAuth
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: string;
      emailVerified?: boolean | null;
    };
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
    image?: string | null;
    role: string;
    emailVerified?: boolean | null;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    // Add Google OAuth if environment variables are configured
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET ? [Google] : []),

    // Add GitHub OAuth if environment variables are configured
    ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET ? [Github] : []),

    // Always include credentials provider for email/password login
    Credentials({
      credentials: {
        email: { label: 'email', type: 'text' },
        password: { label: 'password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required.');
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() },
        });

        if (!user) {
          throw new UserNotFoundError();
        }

        // Check if user is verified (has email)
        if (user.email && !user.emailVerified) {
          throw new CredentialsSignin('Email not verified');
        }

        // For users without password (OAuth users), they should use OAuth login
        if (!user.password) {
          throw new UserNotConfiguredError();
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
          throw new InvalidPasswordError();
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          emailVerified: !!user.emailVerified,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }: { token: any; user: any; account?: any }) {
      if (user) {
        token.role = user.role;
        token.emailVerified = user.emailVerified;
      }

      // Auto-verify email for OAuth users (Google, GitHub)
      if (account && (account.provider === 'google' || account.provider === 'github')) {
        token.emailVerified = true;

        // Also update the user record in database
        if (token.sub) {
          await prisma.user.update({
            where: { id: token.sub },
            data: { emailVerified: new Date() },
          });
        }
      }

      return token;
    },
    async session({ session, token }: any) {
      if (token) {
        session.user.id = token.sub as string;
        session.user.role = token.role as string;
        session.user.emailVerified = token.emailVerified as boolean;
      }
      return session;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 2 * 60 * 60, // 2 hours
  },
  pages: {
    // Custom error page for OAuth errors
    error: '/auth/error',
  },
  events: {
    async createUser({ user }: any) {
      // Create log entry for user creation
      await prisma.log.create({
        data: {
          level: 'INFO',
          message: 'New user created',
          action: 'USER_CREATE',
          userId: user.id,
          metadata: {
            email: user.email,
            method: 'auth',
          },
        },
      });

      // For OAuth users (Google/GitHub), automatically verify email
      // since these providers already verify email addresses
      if (user.email && !user.emailVerified) {
        // Check if this is an OAuth user by looking for OAuth-specific data
        // This will be set during the signIn callback
        const userRecord = await prisma.user.findUnique({
          where: { id: user.id },
          select: { accounts: true },
        });

        const isOAuthUser = userRecord?.accounts && userRecord.accounts.length > 0;

        if (isOAuthUser) {
          // Auto-verify OAuth users
          await prisma.user.update({
            where: { id: user.id },
            data: { emailVerified: new Date() },
          });
        } else {
          // Only send verification email for credential-based users
          await sendEmailVerification(user.email);
        }
      }
    },
    async signIn({ user, account }: any) {
      // Create log entry for sign in
      await prisma.log.create({
        data: {
          level: 'INFO',
          message: 'User signed in',
          action: 'USER_SIGNIN',
          userId: user.id,
          metadata: {
            provider: account?.provider,
            email: user.email,
          },
        },
      });
    },
  },
  secret: process.env.AUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
});
