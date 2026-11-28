import type { SerializedLinkNode } from '@payloadcms/richtext-lexical'
import type { Locale } from 'next-intl'

import { prop } from '@/utils/prop'

export const internalDocToHref = (
  { linkNode }: { linkNode: SerializedLinkNode },
  locale: Locale
) => {
  const { doc } = linkNode.fields
  if (!doc || typeof doc !== 'object') {
    throw new Error('Expected value to be an object')
  }

  const url = prop(doc.value, 'url')
  if (doc.relationTo !== 'pages' && typeof url === 'string' && url) {
    return url
  }
  const path = prop(doc.value, 'path')
  return typeof path === 'string' && path ? `/${locale}/${path}` : ''
}
