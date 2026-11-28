import type {
  DefaultNodeTypes,
  SerializedLinkNode,
  SerializedRelationshipNode,
  SerializedUploadNode
} from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { JSXConverter, JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import { LinkJSXConverter, RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import { Img, Link } from 'react-email'
import type { Locale } from 'next-intl'

import { env } from '@/env'
import { prop } from '@/utils/prop'

interface RichTextProps {
  data: SerializedEditorState
  locale: Locale
}

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }, locale: Locale) => {
  const { doc } = linkNode.fields
  if (!doc || typeof doc !== 'object') {
    throw new Error('Expected value to be an object')
  }

  const serverUrl = env.NEXT_PUBLIC_SERVER_URL

  const url = prop(doc.value, 'url')
  if (doc.relationTo !== 'pages' && typeof url === 'string' && url) {
    return url
  }
  const path = prop(doc.value, 'path')
  return typeof path === 'string' && path ? `${serverUrl}/${locale}/${path}` : ''
}

const renderCustomLinkComponent: (locale: Locale) => JSXConverter<SerializedLinkNode> =
  (locale) =>
  // eslint-disable-next-line react/display-name
  ({ node, nodesToJSX }) => {
    const href = node.fields.url || internalDocToHref({ linkNode: node }, locale)
    return (
      <Link href={href} className="text-orange">
        {nodesToJSX({ nodes: node.children })}
      </Link>
    )
  }

const renderCustomUploadComponent: JSXConverter<SerializedUploadNode> = ({ node }) => {
  const serverUrl = env.NEXT_PUBLIC_SERVER_URL
  if (node.relationTo === 'media') {
    const uploadDoc = node.value
    if (typeof uploadDoc !== 'object') {
      return null
    }
    const { alt, height, url, width } = uploadDoc

    let widthToUse = width
    let heightToUse = height

    if (width && width > 600) {
      widthToUse = 600
      heightToUse = (height ?? 0) * (600 / (width ?? 0))
    }

    return (
      <Img
        alt={alt ?? ''}
        height={heightToUse ?? 0}
        src={encodeURI(url ?? '')}
        width={widthToUse ?? 0}
        className="object-contain"
      />
    )
  }
  if (node.relationTo === 'documents') {
    const uploadDoc = node.value
    if (typeof uploadDoc !== 'object') {
      return null
    }
    return (
      <Link href={encodeURI(`${serverUrl}${uploadDoc.url}`)} className="text-orange">
        {uploadDoc.filename}
      </Link>
    )
  }

  return null
}

const renderCustomRelationshipComponent: (
  locale: Locale
) => JSXConverter<SerializedRelationshipNode> =
  (locale) =>
  // eslint-disable-next-line react/display-name
  ({ node }) => {
    const { relationTo, value } = node
    const serverUrl = env.NEXT_PUBLIC_SERVER_URL
    switch (relationTo) {
      case 'pages':
        if (typeof value !== 'object') {
          return null
        }
        return (
          <Link href={encodeURI(`${serverUrl}/${locale}/${value.path}`)} className="text-orange">
            {value.title}
          </Link>
        )
      default:
        return null
    }
  }

export const EmailRichText = ({ data, locale }: RichTextProps) => {
  const jsxConverters: JSXConvertersFunction<DefaultNodeTypes> = ({ defaultConverters }) => ({
    ...defaultConverters,
    ...LinkJSXConverter({
      internalDocToHref: (linkNode) => internalDocToHref(linkNode, locale)
    }),
    link: renderCustomLinkComponent(locale),
    relationship: renderCustomRelationshipComponent(locale),
    upload: renderCustomUploadComponent
  })

  return <LexicalRichText disableContainer data={data} converters={jsxConverters} />
}
