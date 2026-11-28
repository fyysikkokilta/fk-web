import { BlocksFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { addHours, isAfter, parse, parseISO, startOfHour } from 'date-fns'
import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  CollectionConfig
} from 'payload'

import { admin } from '@/access/admin'
import { publishedOrSignedIn } from '@/access/published-or-signed-in'
import { env } from '@/env'
import { prop } from '@/utils/prop'
import { revalidateCollection } from '@/hooks/revalidateCollection'
import { revalidateDeletedCollection } from '@/hooks/revalidateDeletedCollection'
import type { Newsletter as NewsletterType } from '@/payload-types'
import { getNextNewsletterNumber } from '@/utils/getNewsletterNumber'

const getNextClockHour = () => {
  return startOfHour(addHours(new Date(), 1))
}

const updateReadyToSend: CollectionBeforeChangeHook<NewsletterType> = async ({
  originalDoc,
  data,
  req
}) => {
  // Skip if the document is not yet created or has already been sent or is being sent
  if (!originalDoc || originalDoc.sent || data.sent || data['_status'] === 'draft') {
    return data
  }

  // Cancel the previous job if it exists
  if (originalDoc.jobId) {
    await req.payload.jobs.cancelByID({
      id: originalDoc.jobId,
      req
    })

    data.jobId = null
  }

  return data
}

const scheduleReadyNewsletter: CollectionAfterChangeHook<NewsletterType> = async ({ doc, req }) => {
  if (doc['_status'] !== 'published' || !doc.readyToSend || doc.sent || doc.jobId) {
    return doc
  }

  const parsedSendTime = doc.sendTime ? parseISO(doc.sendTime) : null
  const sendTime = doc.sendNow
    ? new Date()
    : parsedSendTime && isAfter(parsedSendTime, new Date())
      ? parsedSendTime
      : getNextClockHour()

  const job = await req.payload.jobs.queue({
    task: 'sendNewsletter',
    waitUntil: sendTime,
    input: {
      newsletterId: doc.id
    },
    req
  })

  await req.payload.update({
    collection: 'newsletters',
    id: doc.id,
    data: {
      jobId: job.id
    },
    req
  })

  return doc
}

export const Newsletters: CollectionConfig = {
  slug: 'newsletters',
  defaultPopulate: {
    type: true,
    newsletterNumber: true,
    greetings: true,
    closingWords: true,
    newsItems: true
  },
  admin: {
    useAsTitle: 'newsletterNumber',
    defaultColumns: ['newsletterNumber', 'type', 'newsItems', 'sent'],
    preview: (doc, { req }) => {
      const baseUrl = env.NEXT_PUBLIC_SERVER_URL
      const locale = typeof req.query?.locale === 'string' ? req.query.locale : req.locale || 'fi'
      return `${baseUrl}/api/draft?slug=/newsletters/${locale}/${String(doc.id)}`
    },
    group: 'Newsletters',
    description:
      'Manage newsletters. You can change the settings for the newsletter in the "Newsletter Settings" section.'
  },
  access: {
    read: publishedOrSignedIn,
    create: admin,
    update: admin,
    delete: admin
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      options: [
        {
          label: 'Weekly',
          value: 'weekly'
        },
        {
          label: 'Career',
          value: 'career'
        }
      ],
      defaultValue: 'weekly',
      required: true,
      admin: {
        description:
          'Type of the newsletter. Career newsletter is currently only in use for English.'
      }
    },
    {
      name: 'newsletterNumber',
      type: 'text',
      defaultValue: getNextNewsletterNumber,
      required: true,
      admin: {
        description: 'Newsletter week number and year in format "1/2025"'
      },
      validate: (value: string | null | undefined) => {
        if (!value) {
          return 'Newsletter number is required'
        }
        const [week, year] = value.split('/')
        if (!week || !year) {
          return 'Week and year are required'
        }
        if (Number(week) < 1 || Number(week) > 53) {
          return 'Week must be between 1 and 53'
        }
        return true
      }
    },
    {
      name: 'greetings',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: [] }),
            BlocksFeature({
              blocks: [],
              inlineBlocks: []
            })
          ]
        }
      }),
      admin: {
        description:
          'Greetings to be included in the newsletter. This is shown at the beginning of the newsletter.'
      },
      localized: true
    },
    {
      name: 'closingWords',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: [] }),
            BlocksFeature({
              blocks: [],
              inlineBlocks: []
            })
          ]
        }
      }),
      admin: {
        description:
          'Closing words (for example "Viikon töherrys") to be included in the newsletter. This is shown at the end of the newsletter.'
      },
      localized: true
    },
    {
      name: 'newsItems',
      type: 'relationship',
      relationTo: 'news-items',
      localized: true,
      hasMany: true,
      admin: {
        description:
          'News items to be included in the newsletter. Only future news items are shown based on the newsletter number.'
      },
      filterOptions: ({ data }) => {
        const newsletterNumber = prop(data, 'newsletterNumber')
        return (
          typeof newsletterNumber === 'string' &&
          !!newsletterNumber && {
            date: {
              greater_than_equal: parse(newsletterNumber, 'I/R', new Date())
            }
          }
        )
      },
      required: true,
      minRows: 1
    },
    {
      name: 'readyToSend',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Whether the newsletter is ready to be sent. The newsletter will be sent automatically when this is checked at the time specified below or the next clock hour. Unchecking will cancel the scheduled email. Remember to save the newsletter when changing this. The newsletter needs to also be updated to the weekly page.'
      }
    },
    {
      name: 'sendNow',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Send as soon as the newsletter is published instead of waiting for the scheduled time.'
      }
    },
    {
      name: 'sendTime',
      type: 'date',
      timezone: true,
      defaultValue: getNextClockHour,
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd.MM.YYYY HH:mm',
          timeIntervals: env.NODE_ENV === 'production' ? 60 : 1
        },
        description:
          'The time of day to send the newsletter. Make sure the time is in the future, else it will be sent at the next clock hour.'
      }
    },
    {
      name: 'sent',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Whether the newsletter has been sent',
        readOnly: env.NODE_ENV === 'production'
      }
    },
    {
      name: 'jobId',
      type: 'number',
      admin: {
        hidden: true
      }
    }
  ],
  versions: {
    maxPerDoc: env.NODE_ENV === 'production' ? 5 : 2,
    drafts: {
      autosave: {
        interval: 1000
      },
      validate: true
    }
  },
  hooks: {
    beforeChange: [updateReadyToSend],
    afterChange: [scheduleReadyNewsletter, revalidateCollection('newsletters')],
    afterDelete: [revalidateDeletedCollection('newsletters')]
  }
}
