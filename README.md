# astro-i18n-routing

<div align="center">

**Add multiple languages to your Astro app without duplicating pages**

[![NPM Version](https://img.shields.io/npm/v/astro-i18n-routing?style=flat&colorA=18181B&colorB=C96B36)](https://www.npmjs.com/package/astro-i18n-routing)
[![NPM Downloads](https://img.shields.io/npm/dm/astro-i18n-routing?style=flat&colorA=18181B&colorB=C96B36)](https://www.npmjs.com/package/astro-i18n-routing)
[![License](https://img.shields.io/npm/l/astro-i18n-routing?style=flat&colorA=18181B&colorB=C96B36)](./LICENSE)

[**Documentation**](https://vad1ym.github.io/astro-i18n-routing/) • [**Quick Start**](https://vad1ym.github.io/astro-i18n-routing/guide/quick-start) • [**API**](https://vad1ym.github.io/astro-i18n-routing/guide/use-i18n-route)

</div>

> [!WARNING]
> This library is already usable in real projects, but it is still not battle-tested across a wide range of production setups. Use it deliberately and validate the behavior against your routing, i18n, and deployment edge cases.

---

Declare your locales and routes in config — the middleware handles routing, redirects, locale detection, localized links, SEO alternates, and more.

```ts
// src/i18n.ts
import type { I18nConfig } from 'astro-i18n-routing'

export const i18nConfig: I18nConfig = {
  defaultLocale: 'en',
  locales: ['en', 'ru'],
  prefixDefaultLocale: true,
  routes: {
    '/about': { en: '/about', ru: '/o-nas' },
  },
}
```

```ts
// src/middleware.ts
import { createI18nMiddleware } from 'astro-i18n-routing/middleware'
import { i18nConfig } from './i18n'

export const onRequest = createI18nMiddleware(i18nConfig)
```

- Resolves `/ru/o-nas` → page `about`, locale `ru`
- Resolves `/en/about` → page `about`, locale `en`
- Redirects `/about` → `/en/about` (missing prefix)
- Redirects `/ru/about` → `/ru/o-nas` (wrong-locale URL)
- Detects locale from URL, query param, cookie, session, `Accept-Language`
- Provides `localizePath()` for building locale-aware links
- Generates `alternateUrls` for SEO hreflang tags

Your page files stay at canonical paths — one file per page, no duplication:

```
src/pages/
  about.astro     ← serves /en/about AND /ru/o-nas
```

## Setup

```bash
pnpm add astro-i18n-routing
```

See [Quick Start](https://vad1ym.github.io/astro-i18n-routing/guide/quick-start) for full setup instructions.

## Using locale in pages

The middleware stores the resolved locale and i18n route in `Astro.locals`:

```astro
---
// src/pages/about.astro
const { locale, i18nRoute } = Astro.locals
---
<h1>{locale === 'ru' ? 'О нас' : 'About'}</h1>
```

Or use `useI18nRoute` for the full routing API:

```astro
---
import { useI18nRoute } from 'astro-i18n-routing'

const { locale, localizePath, alternateUrls } = useI18nRoute(Astro.locals)
---
<!-- Always pass the canonical route key, not the localized URL -->
<a href={localizePath('/about')}>About</a>
<a href={localizePath('/about', 'ru')}>О нас</a>
```

> This package handles routing only. For translating text content use any i18n library alongside it.

## More features

**Translated URL slugs** — not just the path shape, but the param values too:

```ts
// src/i18n.ts
export const i18nConfig: I18nConfig = {
  // ...
  routes: {
    '/services/:category': {
      en: '/services/:category',
      ru: '/uslugi/:category',
    },
  },
}
```

```ts
// in data loader — register per-item slug variants
setRouteParamVariants('category', { en: 'web-development', ru: 'veb-razrabotka' })
// /ru/uslugi/web-development now auto-redirects to /ru/uslugi/veb-razrabotka
```

**Config-level redirects** — locale-aware, supports `path-to-regexp` patterns:

```ts
// src/i18n.ts
export const i18nConfig: I18nConfig = {
  // ...
  redirects: {
    '/old-about': '/about',                                       // applies to all locales
    '/medicines/:country': '/drugs/:country',                     // transfers named params
    '/old-page': { url: '/about', locales: ['en'] },             // locale-scoped
  },
}
```

**Route aliases** — serve a page at an additional URL without a redirect:

```ts
// src/i18n.ts
export const i18nConfig: I18nConfig = {
  // ...
  aliases: {
    '/company': '/about',                          // simple — renders /about at /company
    '/spain/about': {                              // localized — own paths per locale
      target: '/about',
      en: '/spain/about',
      ru: '/spain/o-nas',
    },
    '/blog/:country/:slug': '/blog/:slug',         // parametric — extra URL segment
  },
}
```

**Multi-domain** — different locale sets and default locales per domain:

```ts
// src/i18n.ts
export const i18nConfig: I18nConfig = {
  // ...
  domains: {
    'site.com': { defaultLocale: 'en', locales: ['en', 'ru'] },
    'site.fr':  { defaultLocale: 'fr', locales: ['fr', 'en'], prefixDefaultLocale: false },
  },
}
```

**Locale detection** — automatically from URL prefix, query param (`?locale=ru`), cookie, session, or `Accept-Language` header.

**SEO** — `i18nRoute.alternateUrls` gives you all locale URLs for `<link rel="alternate" hreflang>` tags.

## Documentation

Full docs with API reference, all config options, and recipes:

**[vad1ym.github.io/astro-i18n-routing](https://vad1ym.github.io/astro-i18n-routing/)**

- [Quick Start](https://vad1ym.github.io/astro-i18n-routing/guide/quick-start)
- [I18n Routes](https://vad1ym.github.io/astro-i18n-routing/guide/i18n-routes)
- [Params Translation](https://vad1ym.github.io/astro-i18n-routing/guide/params-translation)
- [Redirects](https://vad1ym.github.io/astro-i18n-routing/guide/redirects)
- [Aliases](https://vad1ym.github.io/astro-i18n-routing/guide/aliases)
- [Domains](https://vad1ym.github.io/astro-i18n-routing/guide/domains)
- [useI18nRoute API](https://vad1ym.github.io/astro-i18n-routing/guide/use-i18n-route)
- [Recipes](https://vad1ym.github.io/astro-i18n-routing/guide/recipes/)

## License

MIT
