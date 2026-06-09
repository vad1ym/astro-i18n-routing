# Getting Current Locale

The middleware resolves the locale and stores it on `Astro.locals.locale`.

## In Astro pages and layouts

```astro
---
const { locale } = Astro.locals
---
<html lang={locale}>
```

## Through `useI18nRoute()`

`useI18nRoute` also exposes locale and localeMeta:

```ts
import { useI18nRoute } from 'astro-i18n-routing'

const { locale, localeMeta } = useI18nRoute(Astro.locals)
const localeCurrency = localeMeta?.currency
```

See [useI18nRoute](/guide/use-i18n-route) for the full API.

## `localeDetector`

Use `localeDetector` when locale should be derived from your own app state before fallback detection runs, or when you need to disable specific built-in detection sources.

```ts
// src/i18n.ts
export const i18nConfig: I18nConfig = {
  // ...
  localeDetector(pageContext) {
    if (pageContext.session?.locale) return pageContext.session.locale
    return null
  },
}
```

Return a locale code to stop detection.

Return `null` or `undefined` to continue with the built-in flow.

You can also pass an object to disable specific built-in sources:

```ts
localeDetector: {
  acceptLanguageHeader: false,
  localeCookie: false,
  queryParams: false,
  session: true,
},
```

Flags default to `true`. Setting a flag to `false` skips that source.

## `debug`

Locale negotiation logging is enabled by default on the dev server. Set `debug: true` to force it on, or `debug: false` to force it off.

```ts
{
  debug: true,
}
```

Example output:

```text
[astro-i18n-routing] locale resolved: ru
[astro-i18n-routing]   ✗ localeDetector fn -> null
[astro-i18n-routing]   ✗ query ?locale -> not present
[astro-i18n-routing]   ✓ cookie 'i18n-locale' -> 'ru'
```

## Detection order

For requests without an explicit locale prefix, locale resolution checks:

1. `localeDetector(pageContext)` if `localeDetector` is a function
2. query `locale` unless `localeDetector.queryParams === false`
3. query `lang` unless `localeDetector.queryParams === false`
4. locale cookie unless `localeDetector.localeCookie === false`
5. `session.locale` unless `localeDetector.session === false`
6. `Accept-Language` unless `localeDetector.acceptLanguageHeader === false`
7. `defaultLocale`

Next: [Usage On Client](/guide/client-usage)
