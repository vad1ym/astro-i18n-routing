# Static Generation

::warning Domains
`generateStaticPaths()` ignores `domains`.

Static output for domain-based routing is not supported yet.
::

In Astro, use `getStaticPaths()` in each page file and use `generateStaticPaths()` to produce the localized URL list.

```ts
import { generateStaticPaths } from 'astro-i18n-routing'
import { i18nConfig } from '../../i18n'

export async function getStaticPaths() {
  const paths = await generateStaticPaths(i18nConfig)
  return paths.map((path) => ({ params: { path } }))
}
```

`generateStaticPaths()`:

- includes localized paths for every configured locale
- respects `prefixDefaultLocale`
- supports dynamic routes when you provide `routeParams`
- skips dynamic routes without `routeParams` and logs a warning

## Dynamic routes

Pass a second argument with param sets keyed by canonical route key:

```ts
import { generateStaticPaths } from 'astro-i18n-routing'
import { i18nConfig } from '../../i18n'

export async function getStaticPaths() {
  const paths = await generateStaticPaths(i18nConfig, {
    routeParams: {
      '/blog/:slug': [
        { slug: 'hello-world' },
        { slug: 'pricing' },
      ],
    },
  })
  return paths.map((path) => ({ params: { path } }))
}
```

This generates:

- `/en/blog/hello-world`
- `/ru/blog/hello-world`
- `/en/blog/pricing`
- `/ru/blog/pricing`

If a dynamic route has no matching `routeParams`, `generateStaticPaths()` skips it and logs a warning.

If `domains` is configured, `generateStaticPaths()` logs a warning and ignores it for now. Static output for domain-based routing is not supported yet.

See also: [`examples/astro`](https://github.com/vad1ym/astro-i18n-routing/tree/dev/examples/astro) for a working Astro example.
