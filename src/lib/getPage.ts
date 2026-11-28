import configPromise from '@payload-config'
import type { Locale } from 'next-intl'
import type { PayloadRequest, Where } from 'payload'
import { getPayload } from 'payload'
import { cache } from 'react'

import { isDraftMode } from '../utils/draftMode'
import { localizedValues } from '../utils/localizedValues'

export const getPage = cache(async function getPage(
  path: string,
  locale: Locale,
  req?: PayloadRequest
) {
  const payload = await getPayload({
    config: configPromise
  })

  const isDraft = await isDraftMode()
  const visibility: Where = isDraft ? {} : { hidden: { equals: false } }

  const { docs: pathDocs } = await payload.find({
    collection: 'pages',
    select: {
      path: true
    },
    where: {
      path: { equals: path },
      ...visibility
    },
    depth: 0,
    limit: 1,
    draft: isDraft,
    locale: 'all',
    req
  })

  if (pathDocs.length === 0) {
    return { page: null, canonicalPath: null }
  }

  const paths = localizedValues(pathDocs[0].path)
  const canonicalPath = paths[locale] ?? null
  const isPageAvailableForLocale = !!paths[locale]
  const pathToUse = isPageAvailableForLocale ? paths[locale] : paths[locale === 'fi' ? 'en' : 'fi']

  try {
    const { docs } = await payload.find({
      collection: 'pages',
      where: {
        path: { equals: pathToUse },
        ...visibility
      },
      depth: 5,
      limit: 1,
      draft: isDraft,
      locale: isPageAvailableForLocale ? locale : locale === 'fi' ? 'en' : 'fi',
      fallbackLocale: locale === 'fi' ? 'en' : 'fi',
      req
    })

    return { page: docs[0] || null, canonicalPath }
  } catch (error) {
    payload.logger.error(
      `Error fetching page: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
    return { page: null, canonicalPath: null }
  }
})
