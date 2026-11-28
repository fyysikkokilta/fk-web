import cloudflare from '@cloudflare/oxlint-config'
import { defineConfig } from 'oxlint'

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  plugins: [...new Set([...(cloudflare.plugins ?? []), 'eslint', 'nextjs'] as const)],
  options: {
    typeAware: true,
    typeCheck: true
  },
  categories: {
    correctness: 'error',
    suspicious: 'warn'
  },
  ignorePatterns: [
    ...cloudflare.ignorePatterns,
    'dist/**',
    'public/**',
    'test-results/**',
    'playwright-report/**',
    'blob-report/**',
    'playwright/.cache/**',
    'src/app/(payload)/**',
    'src/migrations/**',
    'src/payload-types.ts'
  ],
  overrides: [
    {
      // Lexical JSX converters are render callbacks, not components
      files: ['src/components/RichText/**'],
      rules: { 'react/no-unstable-nested-components': 'off' }
    }
  ],
  rules: {
    'react/react-in-jsx-scope': 'off',
    // There is no logging library; server code reports through console.error/warn/info
    'no-console': ['error', { allow: ['error', 'warn', 'info'] }],
    // Side-effect imports that are meant to be unassigned
    'import/no-unassigned-import': ['warn', { allow: ['**/*.css'] }],
    // Payload's draft status field and the ESM __dirname shim
    'no-underscore-dangle': ['warn', { allow: ['_status', '__dirname'] }],
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'next/link',
            message: 'Please import from `@/i18n/routing` instead.'
          },
          {
            name: 'next/navigation',
            importNames: ['redirect', 'permanentRedirect', 'useRouter', 'usePathname'],
            message: 'Please import from `@/i18n/routing` instead.'
          }
        ]
      }
    ]
  }
})
