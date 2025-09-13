// app/utils/logger.ts
// Logger with security levels and PII sanitization
// Security levels for logging
export type SecurityLevel = 'PUBLIC' | 'INTERNAL' | 'SENSITIVE' | 'AUDIT';

// Minimal log level management (env-configurable)
type LogLevel = 'debug' | 'info' | 'warn' | 'error';
const LOG_LEVEL_RANK: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };

function resolveMinLogLevel(): LogLevel {
  const raw = (process.env.NEXT_PUBLIC_DEBUG_LOG_LEVEL || process.env.DEBUG_LOG_LEVEL || '').toLowerCase();
  if (raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error') return raw as LogLevel;
  const isDev = process.env.NODE_ENV !== 'production';
  return isDev ? 'debug' : 'error';
}

const MIN_LOG_LEVEL: LogLevel = resolveMinLogLevel();

// Decide if current level should be logged
const shouldLog = (level: LogLevel, _context: string): boolean => {
  if (level === 'error') return true;
  return LOG_LEVEL_RANK[level] >= LOG_LEVEL_RANK[MIN_LOG_LEVEL];
};

function coerceErrorMessage(error: unknown): string {
  if (error instanceof Error) return 'An error occurred';
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

// PII sanitization patterns
const PII_PATTERNS = {
  email: /([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
  userId: /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i,
  sessionId: /^[a-f0-9]{32,}$/i,
  token: /^[A-Za-z0-9-_]{20,}$/,
  creditCard: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
  phone: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g,
};

// Sensitive field names to automatically sanitize
const SENSITIVE_FIELDS = [
  'password',
  'token',
  'secret',
  'key',
  'auth',
  'credential',
  'email',
  'userId',
  'sessionId',
  'customerId',
  'subscriptionId',
  'planType',
  'billingProvider',

  'currentPath',
  'redirectTo',
  'userEmail',
  'userName',
  'userImage',
  'githubUsername',
];

// Security event types for audit logging
export type SecurityEventType =
  | 'AUTH_LOGIN_SUCCESS'
  | 'AUTH_LOGIN_FAILED'
  | 'AUTH_LOGOUT'
  | 'AUTH_SIGNUP'
  | 'AUTH_PASSWORD_RESET'
  | 'AUTH_TOKEN_REFRESH'
  | 'ADMIN_FORCE_LOGOUT'
  | 'ADMIN_ACCESS'
  | 'ADMIN_ACTION'
  | 'API_RATE_LIMIT'
  | 'API_UNAUTHORIZED'
  | 'API_FORBIDDEN'
  | 'DATA_ACCESS'
  | 'DATA_MODIFICATION'
  | 'DATA_DELETION'
  | 'SECURITY_VIOLATION'
  | 'INTRUSION_ATTEMPT'
  | 'SUSPICIOUS_ACTIVITY';

/**
 * Sanitize sensitive data for logging
 */
function sanitizeData(data: any, level: SecurityLevel = 'INTERNAL'): any {
  if (!data || typeof data !== 'object') {
    return sanitizeValue(data, level);
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeData(item, level));
  }

  const sanitized: any = {};

  for (const [key, value] of Object.entries(data)) {
    const lowerKey = key.toLowerCase();

    // Check if field is sensitive
    const isSensitive = SENSITIVE_FIELDS.some(field => lowerKey.includes(field.toLowerCase()));

    if (isSensitive && level !== 'AUDIT') {
      sanitized[key] = maskSensitiveValue(value, key);
    } else {
      sanitized[key] = sanitizeData(value, level);
    }
  }

  return sanitized;
}

/**
 * Sanitize individual values
 */
function sanitizeValue(value: any, level: SecurityLevel): any {
  if (typeof value !== 'string') return value;

  // Don't sanitize in AUDIT level (for security logs)
  if (level === 'AUDIT') return value;

  let sanitized = value;

  // Sanitize emails
  sanitized = sanitized.replace(PII_PATTERNS.email, (match, local, domain) => {
    if (level === 'PUBLIC') return '***@***.***';
    return `${local.substring(0, 2)}***@${domain}`;
  });

  // Sanitize UUIDs (user IDs, session IDs)
  if (PII_PATTERNS.userId.test(sanitized) || PII_PATTERNS.sessionId.test(sanitized)) {
    return level === 'PUBLIC' ? '***' : `${sanitized.substring(0, 8)}...`;
  }

  // Sanitize tokens
  if (PII_PATTERNS.token.test(sanitized)) {
    return level === 'PUBLIC' ? '***' : `${sanitized.substring(0, 6)}...`;
  }

  return sanitized;
}

/**
 * Mask sensitive values based on field name
 */
function maskSensitiveValue(value: any, fieldName: string): any {
  if (!value) return value;

  const lowerField = fieldName.toLowerCase();

  if (lowerField.includes('email')) {
    return typeof value === 'string' ? value.replace(PII_PATTERNS.email, (match, local, domain) => `${local.substring(0, 2)}***@${domain}`) : '***@***.***';
  }

  if (lowerField.includes('id') || lowerField.includes('token') || lowerField.includes('key') || lowerField.includes('apiKey')) {
    return typeof value === 'string' ? `${value.substring(0, 8)}...` : '***';
  }

  if (lowerField.includes('path') || lowerField.includes('redirect')) {
    if (typeof value !== 'string') return '***';
    const obfuscatePart = (part: string, index: number) => {
      if (index === 0) return part;
      return part.length > 3 ? `${part.substring(0, 3)}...` : part;
    };
    return value.split('/').map(obfuscatePart).join('/');
  }

  return '***';
}

/**
 * Enhanced logging with security levels and PII sanitization
 */
export const log = {
  debug: (context: string, message: string, data?: unknown) => {
    if (!shouldLog('debug', context)) return;
    const sanitizedData = data ? sanitizeData(data, 'INTERNAL') : '';
    console.debug(`[${context}] ${message}`, sanitizedData);
  },

  info: (context: string, message: string, data?: unknown) => {
    if (!shouldLog('info', context)) return;
    const sanitizedData = data ? sanitizeData(data, 'INTERNAL') : '';
    console.info(`[${context}] ${message}`, sanitizedData);
  },

  warn: (context: string, message: string, data?: unknown) => {
    if (!shouldLog('warn', context)) return;
    const sanitizedData = data ? sanitizeData(data, 'INTERNAL') : '';
    console.warn(`[${context}] ${message}`, sanitizedData);
  },

  error: (context: string, message: string, error?: unknown) => {
    // Errors are always displayed, even without DEBUG
    const errorMessage = coerceErrorMessage(error);
    const sanitizedError = sanitizeData(errorMessage, 'INTERNAL');
    const isDev = process.env.NODE_ENV !== 'production';
    if (isDev) console.error(`[${context}] ${message}`, sanitizedError);
    else console.error(message, sanitizedError);
  },

  // Security-specific logging methods
  security: {
    /**
     * Log security events for audit trail
     */
    audit: (eventType: SecurityEventType, context: string, message: string, data?: unknown) => {
      const timestamp = new Date().toISOString();
      const auditData = {
        timestamp,
        eventType,
        context,
        message,
        ...(data ? { data: sanitizeData(data, 'AUDIT') } : {}),
      };

      // Always log security events
      console.info(`[SECURITY-AUDIT] ${eventType}:`, JSON.stringify(auditData));
    },

    /**
     * Log authentication events
     */
    auth: (action: string, userId?: string, details?: unknown) => {
      const sanitizedDetails = details ? sanitizeData(details, 'SENSITIVE') : {};
      log.security.audit(action.toUpperCase() as SecurityEventType, 'AUTH', `Authentication ${action}`, {
        userId: userId ? `${userId.substring(0, 8)}...` : undefined,
        ...sanitizedDetails,
      });
    },

    /**
     * Log admin actions
     */
    admin: (action: string, adminId: string, targetId?: string, details?: unknown) => {
      log.security.audit('ADMIN_ACTION', 'ADMIN', `Admin action: ${action}`, {
        adminId: `${adminId.substring(0, 8)}...`,
        targetId: targetId ? `${targetId.substring(0, 8)}...` : undefined,
        action,
        ...sanitizeData(details || {}, 'SENSITIVE'),
      });
    },

    /**
     * Log suspicious activities
     */
    suspicious: (reason: string, context: string, details?: unknown) => {
      log.security.audit('SUSPICIOUS_ACTIVITY', context, `Suspicious activity detected: ${reason}`, sanitizeData(details || {}, 'SENSITIVE'));
    },
  },

  // Secure helpers for common use cases
  secureUser: (context: string, message: string, user: any) => {
    const secureUserData = {
      hasUser: !!user,
      userId: user?.id ? `${user.id.substring(0, 8)}...` : undefined,
      email: user?.email
        ? user.email.replace(PII_PATTERNS.email, (match: string, local: string, domain: string) => `${local.substring(0, 2)}***@${domain}`)
        : undefined,
      planType: user?.planType || undefined,
    };
    log.info(context, message, secureUserData);
  },

  secureBilling: (context: string, message: string, billingData: any) => {
    const secureBilling = {
      hasPlan: !!billingData?.planType,
      planType: billingData?.planType || undefined,
      hasSubscription: !!billingData?.subscriptionId,
      provider: billingData?.provider || undefined,
      status: billingData?.status || undefined,
    };
    log.info(context, message, secureBilling);
  },

  secureSession: (context: string, message: string, session: any) => {
    const secureSession = {
      hasSession: !!session,
      hasUser: !!session?.user,
      userId: session?.user?.id ? `${session.user.id.substring(0, 8)}...` : undefined,
      isAuthenticated: !!session?.user?.id,
    };
    log.info(context, message, secureSession);
  },
};
