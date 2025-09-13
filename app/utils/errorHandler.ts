// app/utils/errorHandler.ts
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

import { log } from './logger';

/**
 * Error types for classification
 */
export enum ErrorType {
  VALIDATION = 'VALIDATION',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT = 'RATE_LIMIT',
  EXTERNAL_SERVICE = 'EXTERNAL_SERVICE',
  DATABASE = 'DATABASE',
  INTERNAL = 'INTERNAL',
}

/**
 * Secure error response interface
 */
interface SecureErrorResponse {
  error: string;
  code?: string;
  timestamp: string;
  requestId?: string;
}

/**
 * Error classification and secure response mapping
 */
const ERROR_RESPONSES: Record<ErrorType, { status: number; message: string; code: string }> = {
  [ErrorType.VALIDATION]: {
    status: 400,
    message: 'Invalid request data',
    code: 'VALIDATION_ERROR',
  },
  [ErrorType.AUTHENTICATION]: {
    status: 401,
    message: 'Authentication required',
    code: 'AUTH_REQUIRED',
  },
  [ErrorType.AUTHORIZATION]: {
    status: 403,
    message: 'Access denied',
    code: 'ACCESS_DENIED',
  },
  [ErrorType.NOT_FOUND]: {
    status: 404,
    message: 'Resource not found',
    code: 'NOT_FOUND',
  },
  [ErrorType.RATE_LIMIT]: {
    status: 429,
    message: 'Too many requests',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  [ErrorType.EXTERNAL_SERVICE]: {
    status: 503,
    message: 'External service unavailable',
    code: 'SERVICE_UNAVAILABLE',
  },
  [ErrorType.DATABASE]: {
    status: 500,
    message: 'Database operation failed',
    code: 'DATABASE_ERROR',
  },
  [ErrorType.INTERNAL]: {
    status: 500,
    message: 'Internal server error',
    code: 'INTERNAL_ERROR',
  },
};

/**
 * Secure error handler that logs details but returns safe responses
 */
export class SecureErrorHandler {
  /**
   * Handle and classify errors securely
   */
  static handle(error: unknown, context: string, requestId?: string): NextResponse {
    const timestamp = new Date().toISOString();
    const errorType = SecureErrorHandler.classifyError(error);
    const response = ERROR_RESPONSES[errorType];

    // Log full error details for debugging (server-side only)
    SecureErrorHandler.logError(error, context, errorType, requestId);

    // Return sanitized response to client
    const secureResponse: SecureErrorResponse = {
      error: response.message,
      code: response.code,
      timestamp,
      ...(requestId && { requestId }),
    };

    return NextResponse.json(secureResponse, { status: response.status });
  }

  /**
   * Handle validation errors with limited field exposure
   */
  static handleValidation(error: ZodError, context: string, requestId?: string): NextResponse {
    const timestamp = new Date().toISOString();

    // Log full validation details
    log.warn(context, 'Validation error:', {
      requestId,
      fieldCount: error.issues.length,
      fields: error.issues.map(e => e.path.join('.')),
    });

    // Return generic validation error (don't expose field details)
    const secureResponse: SecureErrorResponse = {
      error: 'Invalid request data format',
      code: 'VALIDATION_ERROR',
      timestamp,
      ...(requestId && { requestId }),
    };

    return NextResponse.json(secureResponse, { status: 400 });
  }

  /**
   * Handle specific error types with custom messages
   */
  static handleSpecific(errorType: ErrorType, context: string, customMessage?: string, requestId?: string): NextResponse {
    const timestamp = new Date().toISOString();
    const response = ERROR_RESPONSES[errorType];

    log.error(context, `${errorType} error occurred`, { requestId });

    const secureResponse: SecureErrorResponse = {
      error: customMessage || response.message,
      code: response.code,
      timestamp,
      ...(requestId && { requestId }),
    };

    return NextResponse.json(secureResponse, { status: response.status });
  }

  /**
   * Classify error type based on error characteristics
   */
  private static classifyError(error: unknown): ErrorType {
    if (error instanceof ZodError) {
      return ErrorType.VALIDATION;
    }

    if (error instanceof Error) {
      const message = error.message ? error.message.toLowerCase() : '';

      // Network/fetch errors
      if (message.includes('fetch') || message.includes('network') || message.includes('timeout')) {
        return ErrorType.EXTERNAL_SERVICE;
      }

      // Database errors
      if (message.includes('prisma') || message.includes('database') || message.includes('connection')) {
        return ErrorType.DATABASE;
      }

      // Authentication errors
      if (message.includes('unauthorized') || message.includes('token') || message.includes('auth')) {
        return ErrorType.AUTHENTICATION;
      }

      // Authorization errors
      if (message.includes('forbidden') || message.includes('permission') || message.includes('access')) {
        return ErrorType.AUTHORIZATION;
      }

      // Not found errors
      if (message.includes('not found') || message.includes('404')) {
        return ErrorType.NOT_FOUND;
      }
    }

    return ErrorType.INTERNAL;
  }

  /**
   * Log error details securely (server-side only)
   */
  private static logError(error: unknown, context: string, errorType: ErrorType, requestId?: string): void {
    const errorDetails = {
      requestId,
      type: errorType,
      timestamp: new Date().toISOString(),
    };

    if (error instanceof Error) {
      // Always log basic error info
      log.error(context, 'Error occurred:', {
        ...errorDetails,
        name: error.name,
        message: error.message,
      });

      // Debug level for full details (only visible in development)
      log.debug(context, 'Full error details:', {
        ...errorDetails,
        name: error.name,
        message: error.message,
        stack: error.stack, // Full stack trace in debug
        cause: error.cause,
      });
    } else {
      log.error(context, 'Unknown error occurred:', {
        ...errorDetails,
        error: String(error),
      });

      log.debug(context, 'Unknown error full details:', {
        ...errorDetails,
        error,
        type: typeof error,
      });
    }
  }

  /**
   * Generate request ID for error tracking
   */
  static generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
}

/**
 * Convenience functions for common error scenarios
 */
export const handleError = (...args: Parameters<typeof SecureErrorHandler.handle>) => SecureErrorHandler.handle(...args);
export const handleValidationError = (...args: Parameters<typeof SecureErrorHandler.handleValidation>) => SecureErrorHandler.handleValidation(...args);
export const handleSpecificError = (...args: Parameters<typeof SecureErrorHandler.handleSpecific>) => SecureErrorHandler.handleSpecific(...args);
export const generateRequestId = () => SecureErrorHandler.generateRequestId();
