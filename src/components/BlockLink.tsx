import { ExternalLink, FileText, Folder } from 'lucide-react'

import { Link } from '@/i18n/navigation'
import type { Document, Page } from '@/payload-types'

type LinkType = 'file' | 'page'

interface BlockLinkProps {
  document: Document | Page
  type?: LinkType
  className?: string
}

const icons = {
  file: <FileText size={24} />,
  page: <Folder size={24} />
} satisfies Record<LinkType, React.ReactNode>

const labels = {
  file: 'PDF Document',
  page: 'Page'
} satisfies Record<LinkType, string>

const getUrl = (document: Document | Page, type: LinkType): string => {
  if (type === 'file' && 'url' in document) {
    return document.url || ''
  }
  if (type === 'page' && 'path' in document) {
    return `/${document.path}`
  }
  return '#'
}

export const BlockLink = ({ document, type = 'file', className = '' }: BlockLinkProps) => {
  const url = getUrl(document, type)

  return (
    <Link
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`border-fk-gray bg-fk-white hover:bg-fk-gray-lightest flex h-fit w-fit items-center gap-5 rounded-lg border p-4 shadow-sm ${className}`}
    >
      {icons[type]}
      <div className="flex-1">
        <p className="text-fk-gray font-medium">{document.title}</p>
        <p className="text-fk-gray-light text-xs">{labels[type]}</p>
      </div>
      <ExternalLink size={24} />
    </Link>
  )
}
