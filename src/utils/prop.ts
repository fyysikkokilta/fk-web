/**
 * Reads a property from a value of unknown shape (Payload hands hooks and callbacks untyped
 * documents). The caller narrows the result.
 */
// oxlint-disable-next-line quality/no-unknown-returns -- the property's type is not known here
export const prop = (value: unknown, key: string): unknown =>
  typeof value === 'object' && value !== null
    ? Object.entries(value).find(([name]) => name === key)?.[1]
    : undefined
