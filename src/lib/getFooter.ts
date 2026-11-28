import configPromise from '@payload-config'
import type { Locale } from 'next-intl'
import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Footer } from '@/payload-types'

export const getFooter = cache(async function getFooter(locale: Locale, req?: PayloadRequest) {
  const payload = await getPayload({
    config: configPromise
  })

  try {
    const footer = await payload.findGlobal({
      slug: 'footer',
      depth: 1,
      locale,
      fallbackLocale: locale === 'fi' ? 'en' : 'fi',
      req
    })

    return footer
  } catch (error) {
    payload.logger.error(
      `Error fetching footer: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- callers fall back to empty footer when the fetch fails
    return {} as Footer
  }
})
