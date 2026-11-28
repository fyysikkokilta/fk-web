import configPromise from '@payload-config'
import type { Locale } from 'next-intl'
import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { MainNavigation } from '@/payload-types'

export const getMainNavigation = cache(async function getMainNavigation(
  locale: Locale,
  req?: PayloadRequest
) {
  const payload = await getPayload({
    config: configPromise
  })

  try {
    const result = await payload.findGlobal({
      slug: 'main-navigation',
      depth: 2,
      locale,
      fallbackLocale: locale === 'fi' ? 'en' : 'fi',
      req
    })

    return result
  } catch (error) {
    payload.logger.error(
      `Error fetching main navigation: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- callers fall back to empty navigation when the fetch fails
    return {} as MainNavigation
  }
})
