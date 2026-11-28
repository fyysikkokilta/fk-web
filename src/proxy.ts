import type { NextRequest } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'

import { routing } from '@/i18n/routing'

const intlMiddleware = createIntlMiddleware(routing)

export default async function proxy(req: NextRequest) {
  return intlMiddleware(req)
}

export const config = {
  // oxlint-disable-next-line unicorn/prefer-string-raw -- Next.js only reads the matcher when it is a plain string literal
  matcher: ['/', '/(fi|en)/:path*', '/((?!newsletters|api|_next|_vercel|admin|.*\\..*).*)']
}
