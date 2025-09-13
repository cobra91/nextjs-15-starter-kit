import { auth } from '@auth';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { defaultLocale, locales } from './messages';

/**
 * Get user's preferred locale from various sources
 */
function getLocale(request: NextRequest): string {
  // 1. Check URL parameter (?lang=fr)
  const urlLocale = request.nextUrl.searchParams.get('lang');
  if (urlLocale && locales.includes(urlLocale as any)) {
    return urlLocale;
  }

  // 2. Check cookie
  const cookieLocale = request.cookies.get('locale')?.value;
  if (cookieLocale && locales.includes(cookieLocale as any)) {
    return cookieLocale;
  }

  // 3. Check Accept-Language header (improvement)
  const acceptLanguage = request.headers.get('accept-language');
  if (acceptLanguage) {
    if (acceptLanguage.includes('fr-FR') || acceptLanguage.includes('fr-CA') || acceptLanguage.includes('fr')) {
      return 'fr';
    }
    if (acceptLanguage.includes('en')) {
      return 'en';
    }
    if (acceptLanguage.includes('es')) {
      return 'es';
    }
  }

  return defaultLocale;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/auth/signin',
    '/auth/signup',
    '/auth/verify-email',
    '/auth/reset-password',
    '/api/auth',
    '/api/llms.txt',
    '/_next',
    '/favicon.ico',
    '/static',
  ];

  // Handle locale detection
  const locale = getLocale(request);
  const currentCookieLocale = request.cookies.get('locale')?.value;

  // Check if the current path is a public route
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(`${route}/`));

  // Skip middleware for static assets and API routes
  if (pathname.startsWith('/_next') || pathname.startsWith('/static')) {
    return NextResponse.next();
  }

  // For API routes, we handle authentication in the route handlers
  if (pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // For public routes, allow access but set locale headers
  if (isPublicRoute) {
    const response: NextResponse = NextResponse.next();

    // Set locale headers for public routes too
    response.headers.set('x-locale', locale);
    response.headers.set('x-next-intl-locale', locale);

    // Set/update cookie if needed
    if (currentCookieLocale !== locale) {
      response.cookies.set('locale', locale, {
        path: '/',
        maxAge: 365 * 24 * 60 * 60,
        sameSite: 'lax',
      });
    }

    return response;
  }

  // Protected routes - check authentication
  try {
    const session = await auth();

    // If no session and trying to access protected route, redirect to sign in
    if (!session?.user) {
      const signInUrl = new URL('/auth/signin', request.url);
      signInUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(signInUrl);
    }

    // Only check email verification for protected routes (not public routes)
    if (!isPublicRoute && pathname !== '/auth/verify-email' && !session.user.emailVerified) {
      const verifyUrl = new URL('/auth/verify-email', request.url);
      return NextResponse.redirect(verifyUrl);
    }

    // Optional: Role-based access control for admin routes
    if (pathname.startsWith('/admin') && session.user.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    const response: NextResponse = NextResponse.next();

    // Step 3: Add locale headers and cookies
    response.headers.set('x-locale', locale);

    // ✅ IMPORTANT: Header que next-intl attend
    response.headers.set('x-next-intl-locale', locale);

    // Set/update cookie if needed
    if (currentCookieLocale !== locale) {
      response.cookies.set('locale', locale, {
        path: '/',
        maxAge: 365 * 24 * 60 * 60,
        sameSite: 'lax',
      });
    }

    return response;
  } catch (error) {
    console.error('Middleware error:', error);
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
