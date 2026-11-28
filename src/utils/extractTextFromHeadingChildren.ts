import type { SerializedLexicalNode } from '@payloadcms/richtext-lexical/lexical'

export const extractTextFromHeadingChildren = (children: Array<SerializedLexicalNode>): string =>
  children
    .map((child) =>
      child.type === 'text' && 'text' in child && typeof child.text === 'string' ? child.text : ''
    )
    .join('')
