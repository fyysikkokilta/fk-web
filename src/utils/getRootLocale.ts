import { notFound } from 'next/navigation'
import { locale } from 'next/root-params'
import { hasLocale } from 'next-intl'

import { routing } from '@/i18n/routing'

export const getRootLocale = async () => {
  const param = await locale()
  return hasLocale(routing.locales, param) ? param : notFound()
}
