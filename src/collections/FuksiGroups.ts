import type { CollectionConfig } from 'payload'

import { admin } from '@/access/admin'
import { revalidateCollection } from '@/hooks/revalidateCollection'
import { revalidateDeletedCollection } from '@/hooks/revalidateDeletedCollection'
import { prop } from '@/utils/prop'

export const FuksiGroups: CollectionConfig = {
  slug: 'fuksi-groups',
  defaultPopulate: {
    name: true,
    fuksis: true
  },
  admin: {
    useAsTitle: 'name',
    group: 'Fuksis',
    description:
      'Manage fuksi groups. When creating the fuksi groups for the new year, you should use the upload panel found in "/admin/actions" to upload the fuksi groups.',
    defaultColumns: ['name', 'year', 'fuksis']
  },
  access: {
    read: () => true,
    create: admin,
    update: admin,
    delete: admin
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true
    },
    {
      name: 'year',
      type: 'number',
      required: true
    },
    {
      name: 'fuksis',
      type: 'relationship',
      relationTo: 'fuksis',
      filterOptions: ({ data }) => {
        const year = prop(data, 'year')
        return { year: { equals: typeof year === 'number' ? year : undefined } }
      },
      hasMany: true,
      required: true
    }
  ],
  hooks: {
    afterChange: [revalidateCollection('fuksi-groups')],
    afterDelete: [revalidateDeletedCollection('fuksi-groups')]
  }
}
