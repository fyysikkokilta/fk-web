/**
 * With `locale: 'all'` Payload returns a localized field as `{ [locale]: value }`,
 * but still types it as the plain value.
 */
export const localizedValues = (field: unknown): Record<string, string> =>
  typeof field === 'object' && field !== null
    ? Object.fromEntries(
        Object.entries(field).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string'
        )
      )
    : {}
