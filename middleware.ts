import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { ENV } from './src/constants/env';
import { routing } from './src/i18n/routing';

export default async function middleware(request: NextRequest) {
  let locales = [...routing.locales];
  
  if (ENV.API_URL) {
    try {
      const response = await fetch(`${ENV.API_URL}/region/get-all`, {
         next: { revalidate: 3600 }
      });
      if (response.ok) {
         const json = await response.json();
         if (json.data && Array.isArray(json.data)) {
             // eslint-disable-next-line @typescript-eslint/no-explicit-any
             const apiLocales = json.data.map((r: any) => r.languageCode);
             locales = Array.from(new Set([...routing.locales, ...apiLocales]));
         }
      }
    } catch (error) {
        console.error("Middleware fetch error:", error);
    }
  }

  const handleI18nRouting = createMiddleware({
    locales,
    defaultLocale: routing.defaultLocale
  });

  return handleI18nRouting(request);
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)']
};