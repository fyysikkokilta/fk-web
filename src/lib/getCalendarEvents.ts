import { env } from '@/env'
import { cache } from 'react'
import { z } from 'zod'

const eventTimeSchema = z.object({ date: z.string().optional(), dateTime: z.string().optional() })

const eventsSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      htmlLink: z.string(),
      summary: z.string().optional(),
      description: z.string().optional(),
      location: z.string().optional(),
      start: eventTimeSchema.optional(),
      end: eventTimeSchema.optional()
    })
  )
})

export const getCalendarEvents = cache(async function getCalendarEvents(
  calendarId: string,
  options: {
    maxResults: number
    timeMin: string
  }
) {
  const searchParams = new URLSearchParams()
  searchParams.set('orderBy', 'startTime')
  searchParams.set('singleEvents', 'true')
  searchParams.set('timeMin', options.timeMin)
  searchParams.set('maxResults', String(options.maxResults))
  searchParams.set('key', env.GOOGLE_API_KEY || '')

  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${searchParams.toString()}`

  try {
    const response = await fetch(url, {
      headers: {
        Referer: env.NEXT_PUBLIC_SERVER_URL
      },
      next: {
        revalidate: 60 * 60 // 1 hour
      }
    })
    return eventsSchema.parse(await response.json()).items
  } catch (error) {
    console.error(
      `Error fetching calendar events: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
    return []
  }
})
