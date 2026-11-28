import type { IconName } from 'lucide-react/dynamic'
import { DynamicIcon } from 'lucide-react/dynamic'

import type { IconBlock as IconBlockType } from '@/payload-types'

interface IconBlockProps {
  block: IconBlockType
}

export const Icon = ({ block }: IconBlockProps) => {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- icon names are stored as plain strings; IconPicker only offers lucide's icon names
  return <DynamicIcon className="inline-block" name={block.icon as IconName} />
}
