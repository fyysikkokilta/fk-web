/** Payload relations are a bare id until populated; returns the populated document, if any. */
export const populated = <T extends object>(
  relation: number | string | T | null | undefined
): T | undefined => (typeof relation === 'object' && relation !== null ? relation : undefined)
