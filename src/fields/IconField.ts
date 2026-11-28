import type { TextField, TextFieldManyValidation, TextFieldValidation } from 'payload'

export const IconField = (
  base: Omit<TextField, 'name' | 'type'> & { name?: string } = {}
): TextField => {
  const baseTextField = {
    name: 'icon',
    label: 'Icon',
    required: true,
    ...base,
    type: 'text' as const,
    admin: {
      description: 'You can find all icons on the page https://lucide.dev/icons/',
      components: {
        Field: '@/components/IconPicker'
      }
    },
    validate: (value: string | Array<string> | undefined | null) => {
      if (!value) {
        return 'Please select an icon'
      }
      return true
    },
    localized: false
  }

  if (base.hasMany) {
    return {
      ...baseTextField,
      hasMany: true,
      maxRows: base.maxRows,
      minRows: base.minRows,
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Omit collapses TextField's hasMany union, so validate cannot be narrowed
      validate: base.validate as TextFieldManyValidation
    }
  }
  return {
    ...baseTextField,
    hasMany: false,
    maxRows: undefined,
    minRows: undefined,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Omit collapses TextField's hasMany union, so validate cannot be narrowed
    validate: base.validate as TextFieldValidation
  }
}
