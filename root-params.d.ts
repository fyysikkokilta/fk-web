// `next typegen` detects no root params here: the (payload) root layout resolves to `/`
// and shadows the [locale] root layouts, which would leave `locale()` typed as `any`.
declare module 'next/root-params' {
  export function locale(): Promise<string>
}
