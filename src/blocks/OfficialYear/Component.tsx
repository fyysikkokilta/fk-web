import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import type {
  Division as DivisionType,
  Official as OfficialType,
  OfficialRole as OfficialRoleType,
  OfficialYearBlock as OfficialYearBlockType
} from '@/payload-types'
import { populated } from '@/utils/populated'

interface OfficialYearProps {
  block: OfficialYearBlockType
}

interface OfficialWithRoles {
  official: OfficialType
  roles: Array<OfficialRoleType>
}

const getOfficialsWithRoles = (division: DivisionType) => {
  const officialsMap = new Map<number, OfficialWithRoles>()

  // Process each role and its officials
  division.officialRoles?.forEach((role) => {
    if (typeof role !== 'object') {
      return
    }
    if (!role?.officials) {
      return
    }

    role.officials.forEach((official) => {
      if (typeof official !== 'object') {
        return
      }
      if (!official?.id) {
        return
      }

      if (officialsMap.has(official.id)) {
        const existingEntry = officialsMap.get(official.id)
        if (existingEntry) {
          existingEntry.roles.push(role)
        }
      } else {
        officialsMap.set(official.id, {
          official,
          roles: [role]
        })
      }
    })
  })

  // Sort officials by their first role's name
  return Array.from(officialsMap.values())
}

export const OfficialYear = async ({ block }: OfficialYearProps) => {
  const t = await getTranslations()

  if (!block.divisions) {
    return null
  }

  const officialCellsToShow = block.divisions?.flatMap(
    ({ division, backgroundColor, textColor }) => {
      if (typeof division !== 'object') {
        return []
      }
      return [
        {
          backgroundColor,
          textColor,
          title: division.name
        },
        ...getOfficialsWithRoles(division).map((official) => ({
          ...official,
          backgroundColor,
          textColor
        }))
      ]
    }
  )

  return (
    <div className="prose-h2:no-underline prose-img:my-0 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {officialCellsToShow.map((cell) => {
        const isOfficial = 'official' in cell

        if (isOfficial) {
          const { official, roles } = cell
          return (
            <div
              key={`${official.id}-${roles.map((role) => role.id).join('-')}`}
              className="flex flex-col overflow-hidden"
              style={{
                backgroundColor: cell.backgroundColor,
                color: cell.textColor
              }}
            >
              <div className="relative m-5 aspect-4/5">
                {official.photo ? (
                  <Image
                    src={populated(official.photo)?.url || ''}
                    alt={official.name || ''}
                    blurDataURL={populated(official.photo)?.blurDataUrl}
                    placeholder="blur"
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
                    className="object-cover"
                  />
                ) : block.defaultImage ? (
                  <Image
                    src={populated(block.defaultImage)?.url || ''}
                    alt={populated(block.defaultImage)?.alt || t('common.defaultImage')}
                    blurDataURL={populated(block.defaultImage)?.blurDataUrl}
                    placeholder="blur"
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="bg-fk-gray-lightest flex h-full w-full items-center justify-center">
                    <span className="text-fk-gray-light">{t('common.noImage')}</span>
                  </div>
                )}
              </div>
              <div className="pb-5 text-center">
                <span className="mb-1 text-lg font-semibold" style={{ color: cell.textColor }}>
                  {official.name}
                </span>
                <div className="px-2 text-sm opacity-90" style={{ color: cell.textColor }}>
                  {roles
                    .toSorted((a, b) => {
                      return a.name.localeCompare(b.name)
                    })
                    .map((role) => role.name || '')
                    .filter(Boolean)
                    .join(', ')}
                </div>
              </div>
            </div>
          )
        }

        return (
          <div key={cell.title} className="p-4" style={{ backgroundColor: cell.backgroundColor }}>
            <div
              className="flex h-full items-center text-xl font-bold"
              style={{ color: cell.textColor }}
            >
              {cell.title}
            </div>
          </div>
        )
      })}
    </div>
  )
}
