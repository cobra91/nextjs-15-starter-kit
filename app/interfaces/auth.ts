// app/interfaces/auth.ts

export interface AuthCacheEntry {
  session: AuthSession;
  user: AuthUser;
  timestamp: number;
  ttl: number;
}

export interface AuthSession {
  user: AuthUser;
  expires: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  emailVerified: Date | null;
  hasActiveSubscription: boolean;
}

export interface AuthServiceOptions {
  enableCaching?: boolean;
  cacheTimeout?: number;
  enableMetrics?: boolean;
  enableLogging?: boolean;
}

export interface AuthMetrics {
  totalRequests: number;
  cacheHits: number;
  cacheMisses: number;
  databaseQueries: number;
  averageResponseTime: number;
  errorCount: number;
  lastUpdated: Date;
}

export interface AuthError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}

export interface AuthServiceResult<T = AuthSession> {
  success: boolean;
  data?: T;
  error?: AuthError;
  fromCache?: boolean;
  responseTime?: number;
}
