import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

// Create base Prisma client instance only on the server
export const prisma = isBrowser
  ? (null as unknown as PrismaClient) // Return null cast as PrismaClient when in browser
  : (globalForPrisma.prisma ??
    new PrismaClient({
      // Log queries, errors, and warnings in development mode
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    }));

if (process.env.NODE_ENV !== 'production' && !isBrowser) globalForPrisma.prisma = prisma;
