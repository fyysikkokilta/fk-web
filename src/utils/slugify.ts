export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replaceAll('ä', 'a')
    .replaceAll('å', 'a')
    .replaceAll('ö', 'o')
    .replaceAll(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric chars with hyphens
    .replaceAll(/^-+|-+$/g, '') // Remove leading/trailing hyphens
    .replaceAll(/--+/g, '-') // Replace multiple hyphens with single hyphen
}
