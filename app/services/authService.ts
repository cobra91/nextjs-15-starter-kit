// app/services/authService.ts
import { auth } from '@auth';

import { AuthMetrics, AuthServiceOptions, AuthServiceResult, AuthSession, AuthUser } from '@/interfaces/auth';
import { prisma } from '@/lib/prisma';
import { log } from '@/utils/logger';

import { authCacheService } from './authCacheService';

/**
 * Centralized authentication service with caching and performance monitoring
 * NextAuth v5 implementation
 */
export class AuthService {
  private static instance: AuthService;
  private readonly options: AuthServiceOptions;
  private metrics: AuthMetrics;
  private responseTimes: number[] = [];

  private constructor(options: AuthServiceOptions = {}) {
    this.options = {
      enableCaching: true,
      cacheTimeout: 5 * 60 * 1000, // 5 minutes
      enableMetrics: true,
      enableLogging: true,
      ...options,
    };

    this.metrics = {
      totalRequests: 0,
      cacheHits: 0,
      cacheMisses: 0,
      databaseQueries: 0,
      averageResponseTime: 0,
      errorCount: 0,
      lastUpdated: new Date(),
    };
  }

  /**
   * Get singleton instance
   */
  static getInstance(options?: AuthServiceOptions): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService(options);
    }
    return AuthService.instance;
  }

  /**
   * Private helper methods
   */
  private incrementMetric(metric: keyof AuthMetrics): void {
    if (this.options.enableMetrics) {
      (this.metrics[metric] as number)++;
    }
  }

  private recordResponseTime(time: number): void {
    if (this.options.enableMetrics) {
      this.responseTimes.push(time);
      // Keep only last 100 measurements
      if (this.responseTimes.length > 100) {
        this.responseTimes.shift();
      }
    }
  }

  private calculateAverageResponseTime(): number {
    if (this.responseTimes.length === 0) return 0;
    const sum = this.responseTimes.reduce((a, b) => a + b, 0);
    return sum / this.responseTimes.length;
  }

  private log(level: 'info' | 'error' | 'warn', message: string, error?: any): void {
    if (this.options.enableLogging) {
      const timestamp = new Date().toISOString();
      const logMessage = `[AuthService] ${timestamp} - ${message}`;

      if (level === 'error') {
        log.error(logMessage, error);
      } else if (level === 'warn') {
        log.warn(logMessage, error);
      } else {
        log.info('AUTH_SERVICE', logMessage);
      }
    }
  }

  /**
   * Get authenticated session with caching - NextAuth v5 version
   */
  async getSession(_request?: Request): Promise<AuthServiceResult<AuthSession>> {
    const startTime = Date.now();

    try {
      this.incrementMetric('totalRequests');

      // Get NextAuth v5 session
      const session = await auth();

      if (!session?.user) {
        return {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'No authenticated session found',
            timestamp: new Date(),
          },
          responseTime: Date.now() - startTime,
        };
      }

      const userResult = await this.getUserData(session.user.id);
      if (!userResult.success || !userResult.data) {
        return {
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: `User with ID ${session.user.id} not found`,
            timestamp: new Date(),
          },
          responseTime: Date.now() - startTime,
        };
      }
      const result: AuthServiceResult<AuthSession> = {
        success: true,
        data: {
          user: userResult.data,
          expires: session.expires || new Date(Date.now() + 1000 * 60 * 60).toISOString(),
        },
        fromCache: false,
        responseTime: Date.now() - startTime,
      };

      this.recordResponseTime(result.responseTime!);

      return result;
    } catch (error) {
      this.incrementMetric('errorCount');
      this.log('error', 'Failed to get session', error);

      return {
        success: false,
        error: {
          code: 'SESSION_ERROR',
          message: 'Failed to retrieve session',
          details: error,
          timestamp: new Date(),
        },
        responseTime: Date.now() - startTime,
      };
    }
  }

  /**
   * Get user data with caching
   */
  async getUserData(userId: string): Promise<AuthServiceResult<AuthUser>> {
    const startTime = Date.now();
    const cacheKey = `user:${userId}`;

    try {
      this.incrementMetric('totalRequests');

      // Check cache first
      if (this.options.enableCaching) {
        const cached = authCacheService.get(cacheKey);
        if (cached) {
          this.incrementMetric('cacheHits');
          this.log('info', `User data retrieved from cache for ${userId}`);

          return {
            success: true,
            data: cached.user,
            fromCache: true,
            responseTime: Date.now() - startTime,
          };
        }
      }

      this.incrementMetric('cacheMisses');
      this.incrementMetric('databaseQueries');

      // Fetch from database
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          image: true, // NextAuth v5 includes image
          emailVerified: true, // NextAuth v5 includes emailVerified
        },
      });

      if (!user) {
        return {
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: `User with ID ${userId} not found`,
            timestamp: new Date(),
          },
          responseTime: Date.now() - startTime,
        };
      }

      const authUser: AuthUser = {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        emailVerified: user.emailVerified || null,
        hasActiveSubscription: false,
      };

      // Cache the result
      if (this.options.enableCaching) {
        const session: AuthSession = {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            emailVerified: user.emailVerified || null,
            hasActiveSubscription: false,
          },
          expires: new Date(Date.now() + 1000 * 60 * 60).toISOString(), // or any valid expiry logic
        };

        authCacheService.set(cacheKey, session, authUser, this.options.cacheTimeout);
      }

      const result: AuthServiceResult<AuthUser> = {
        success: true,
        data: authUser,
        fromCache: false,
        responseTime: Date.now() - startTime,
      };

      if (result.responseTime) this.recordResponseTime(result.responseTime);
      this.log('info', `User data retrieved from database for ${userId}`);

      return result;
    } catch (error) {
      this.incrementMetric('errorCount');
      this.log('error', `Failed to get user data for ${userId}`, error);

      return {
        success: false,
        error: {
          code: 'DATABASE_ERROR',
          message: 'Failed to retrieve user data',
          details: error,
          timestamp: new Date(),
        },
        responseTime: Date.now() - startTime,
      };
    }
  }

  /**
   * Get session with full user data (cached)
   */
  async getSessionWithUser(_request?: Request | { headers: Headers }) {
    // Get NextAuth v5 session
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'No authenticated session found',
          timestamp: new Date(),
        },
        responseTime: 0,
      };
    }

    // Get user information
    const userResult = await this.getUserData(session.user.id);
    if (!userResult.success || !userResult.data) {
      return {
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: `User with ID ${session.user.id} not found`,
          timestamp: new Date(),
        },
        responseTime: 0,
      };
    }

    // Build object conforming to AuthSession & { userData: AuthUser }
    return {
      success: true,
      data: {
        user: userResult.data,
        expires: session.expires || new Date(Date.now() + 1000 * 60 * 60).toISOString(),
        userData: userResult.data,
      },
      responseTime: 0,
    };
  }

  /**
   * Sign out user - NextAuth v5 version
   */
  async signOut(_request?: Request): Promise<AuthServiceResult<void>> {
    const startTime = Date.now();

    try {
      // NextAuth v5 signOut is handled client-side
      // Server-side signOut would require different approach

      this.log('info', 'User signed out successfully');

      return {
        success: true,
        data: undefined,
        responseTime: Date.now() - startTime,
      };
    } catch (error) {
      this.incrementMetric('errorCount');
      this.log('error', 'Failed to sign out user', error);

      return {
        success: false,
        error: {
          code: 'SIGNOUT_ERROR',
          message: 'Failed to sign out user',
          details: error,
          timestamp: new Date(),
        },
        responseTime: Date.now() - startTime,
      };
    }
  }

  /**
   * Invalidate cache for specific user
   */
  invalidateUserCache(userId: string): void {
    authCacheService.invalidateUser(userId);
    this.log('info', `Cache invalidated for user ${userId}`);
  }

  /**
   * Clear all authentication cache
   */
  clearCache(): void {
    authCacheService.clear();
    this.log('info', 'All authentication cache cleared');
  }

  /**
   * Get performance metrics
   */
  getMetrics(): AuthMetrics {
    return {
      ...this.metrics,
      averageResponseTime: this.calculateAverageResponseTime(),
      lastUpdated: new Date(),
    };
  }

  /**
   * Reset metrics
   */
  resetMetrics(): void {
    this.metrics = {
      totalRequests: 0,
      cacheHits: 0,
      cacheMisses: 0,
      databaseQueries: 0,
      averageResponseTime: 0,
      errorCount: 0,
      lastUpdated: new Date(),
    };
    this.responseTimes = [];
  }

  /**
   * Get cache hit rate
   */
  getCacheHitRate(): number {
    const total = this.metrics.cacheHits + this.metrics.cacheMisses;
    return total > 0 ? (this.metrics.cacheHits / total) * 100 : 0;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    healthy: boolean;
    cache: boolean;
    database: boolean;
    auth: boolean;
    metrics: AuthMetrics;
    cacheStats: { size: number; keys: string[] };
  }> {
    const results = {
      healthy: true,
      cache: true,
      database: true,
      auth: true,
      metrics: this.getMetrics(),
      cacheStats: authCacheService.getStats(),
    };

    try {
      // Test database connection
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      results.database = false;
      results.healthy = false;
      this.log('error', 'Database health check failed', error);
    }

    try {
      // Test NextAuth v5 session retrieval
      await auth();
    } catch (error) {
      results.auth = false;
      results.healthy = false;
      this.log('error', 'Auth health check failed', error);
    }

    return results;
  }
}

/**
 * Export singleton instance
 */
export const authService = AuthService.getInstance();

/**
 * Convenience wrapper for NextAuth v5 session with caching
 */
export async function getOptimizedServerSession(request?: Request): Promise<AuthServiceResult<AuthSession>> {
  return authService.getSession(request);
}

/**
 * Convenience wrapper for getting session with user data
 */
export async function getServerSessionWithUser(request?: Request): Promise<AuthServiceResult<AuthSession & { userData: AuthUser }>> {
  return await authService.getSessionWithUser(request);
}
