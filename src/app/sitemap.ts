import configPromise from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import { env } from '@/env'
import { routing } from '@/i18n/routing'
import { localizedValues } from '@/utils/localizedValues'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({
    config: configPromise
  })

  const pages = await payload.find({
    collection: 'pages',
    select: {
      path: true,
      updatedAt: true
    },
    where: {
      and: [
        {
          _status: {
            equals: 'published'
          }
        },
        {
          hidden: {
            equals: false
          }
        }
      ]
    },
    depth: 0,
    locale: 'all',
    limit: 0
  })

  const landingPage = await payload.findGlobal({
    slug: 'landing-page',
    select: {
      updatedAt: true
    },
    depth: 0,
    locale: 'all'
  })

  const pageEntries = pages.docs.flatMap((page) => {
    const path = localizedValues(page.path)
    return routing.locales
      .map((locale) => {
        const localizedPath = path[locale] ?? path[routing.defaultLocale]
        if (!localizedPath) {
          return null
        }

        return {
          url: `${env.NEXT_PUBLIC_SERVER_URL}/${locale}/${localizedPath}`,
          lastModified: page.updatedAt,
          changeFrequency: 'daily' as const,
          priority: 0.7,
          alternates: {
            languages: Object.fromEntries(
              routing.locales
                .map((innerLocale) => {
                  const innerLocalizedPath = path[innerLocale] ?? path[routing.defaultLocale]

                  if (!innerLocalizedPath) {
                    return null
                  }

                  return [
                    innerLocale,
                    `${env.NEXT_PUBLIC_SERVER_URL}/${innerLocale}/${innerLocalizedPath}`
                  ] as const
                })
                .filter((item) => !!item)
            )
          }
        }
      })
      .filter((item) => !!item)
  })

  const landingPageEntries = routing.locales.map((locale) => ({
    url: `${env.NEXT_PUBLIC_SERVER_URL}/${locale}`,
    lastModified: landingPage.updatedAt ?? new Date(),
    changeFrequency: 'daily' as const,
    priority: 1,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((innerLocale) => [
          innerLocale,
          `${env.NEXT_PUBLIC_SERVER_URL}/${innerLocale}`
        ])
      )
    }
  }))

  return [...pageEntries, ...landingPageEntries]
}
