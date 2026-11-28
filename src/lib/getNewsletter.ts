import configPromise from '@payload-config'
import type { Locale } from 'next-intl'
import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'

import { isDraftMode } from '../utils/draftMode'

export const getNewsletter = async function getNewsletter(
  id: string | number,
  locale: Locale,
  req?: PayloadRequest
) {
  const payload = await getPayload({ config: configPromise })

  const isDraft = await isDraftMode()

  try {
    const newsletter = await payload.findByID({
      collection: 'newsletters',
      id,
      depth: 4,
      draft: isDraft,
      locale,
      fallbackLocale: locale === 'fi' ? 'en' : 'fi',
      req
    })

    return newsletter
  } catch (error) {
    payload.logger.error(
      `Error fetching newsletter: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
    return null
  }
}
