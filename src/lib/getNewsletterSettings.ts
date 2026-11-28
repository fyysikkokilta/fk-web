import configPromise from '@payload-config'
import type { Locale } from 'next-intl'
import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'

import type { NewsletterSettings } from '@/payload-types'
import { cache } from 'react'

export const getNewsletterSettings = cache(async function getNewsletterSettings(
  locale: Locale,
  req?: PayloadRequest
) {
  const payload = await getPayload({
    config: configPromise
  })

  try {
    const result = await payload.findGlobal({
      slug: 'newsletter-settings',
      depth: 1,
      locale,
      fallbackLocale: locale === 'fi' ? 'en' : 'fi',
      req
    })

    return result
  } catch (error) {
    payload.logger.error(
      `Error fetching newsletter settings: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- callers fall back to empty settings when the fetch fails
    return {} as NewsletterSettings
  }
})
