# Params Translation

There are two separate layers to param localization:

1. **Localized route pattern** — the URL shape itself changes per locale (e.g. `/services/:category` → `/uslugi/:category`). This is static and goes in `routes` config.
2. **Param variants** — the dynamic value inside the param also changes per locale (e.g. `web-development` → `veb-razrabotka`). This is registered at runtime when you load the data.

Both layers are independent. You can use either or both.

## Route param syntax

Use `@paramName` to declare dynamic segments:

```ts
'/services/@category/@slug'
```

This is the preferred syntax. `@` is an alias provided by this library — it gets rewritten to `:` before being passed to [path-to-regexp](https://github.com/pillarjs/path-to-regexp), so all standard path-to-regexp syntax works too:

```ts
'/services/:category/:slug'    // same as above
'/services/@category{/@tab}'   // optional segment
'/files/@path*'                // zero or more segments
```

## Localized route pattern

```ts
routes: {
  '/services/@category{/@tab}': {
    en: '/services/@category{/@tab}',
    ru: '/uslugi/@category{/@tab}',
    fr: '/services-fr/@category{/@tab}',
  },
}
```

This translates the route shape, but not the actual param value.

## Param variants

If the param itself changes by locale, register variants at runtime.

```ts
const { setRouteParamVariants } = useI18nRoute(Astro.locals)

setRouteParamVariants('category', {
  en: 'web-development',
  ru: 'veb-razrabotka',
  fr: 'developpement-web',
})
```

## Why it matters

After variants are registered, the router can:

- resolve a localized slug to a canonical value
- build the correct slug for another locale
- normalize a foreign slug to the current locale slug automatically

Example:

- request `/ru/uslugi/veb-razrabotka`
- canonical route becomes `/services/web-development`
- `localizePath('/services/web-development', 'fr')` returns `/services-fr/developpement-web`

## Typical Astro page flow

```astro
---
import { useI18nRoute } from 'astro-i18n-routing'
import { loadItemFromDb } from '../data'

const { i18nRoute, setRouteParamVariants } = useI18nRoute(Astro.locals)
const requestedSlug = i18nRoute.params.item
const item = loadItemFromDb(requestedSlug)

if (!item) return Astro.redirect('/404')

setRouteParamVariants('item', item.slugVariants)
---
```

When `setRouteParamVariants()` changes the normalized route, the redirect is handled automatically.

## Query variants

Use `setRouteQueryVariants()` when a query-string value also has locale-specific variants.

```ts
const { setRouteQueryVariants } = useI18nRoute(Astro.locals)

setRouteQueryVariants('focus', {
  en: 'frontend',
  ru: 'frontend-ru',
})
```

After registration, the router can:

- canonicalize `?focus=frontend-ru` to `?focus=frontend`
- localize the active filter when switching locale
- redirect a foreign query value to the current locale automatically

This fits filter-link pages especially well.

Next: [Redirects](/guide/redirects)
