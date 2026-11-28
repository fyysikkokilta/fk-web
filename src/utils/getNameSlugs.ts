export const getNameSlugs = (name: string) => {
  return [name, name.replaceAll(' ', '_'), name.replaceAll(' ', '-')].flatMap((namePart) => [
    name,
    namePart.replaceAll('å', 'a'),
    namePart.replaceAll('ä', 'a'),
    namePart.replaceAll('ö', 'o')
  ])
}
