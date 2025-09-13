import { authService } from '@/services/authService';

/**
 * Gets the session, bypassing authentication checks in debug mode.
 * @param request Optionally pass the Next.js Request object to forward headers/cookies
 * @returns Session object or a mock session in debug mode.
 */
export async function getSessionWithDebugBypass(request?: Request | { headers: Headers }) {
  const result = await authService.getSessionWithUser(request);
  if (result.success) {
    return result.data;
  }
  return null;
}
