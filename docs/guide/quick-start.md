# Quick Start

## Install

```bash
pnpm add astro-i18n-routing
```

```bash
npm install astro-i18n-routing
```

```bash
yarn add astro-i18n-routing
```

`astro` is a peer dependency and should already be installed in the app.

## Configure Astro for SSR

`astro-i18n-routing` runs as Astro middleware and requires SSR output.

```js
// astro.config.mjs
import { defineConfig } from 'astro/config'
import node from '@astrojs/node'

export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
})
```

## Define your i18n config

```ts
// src/i18n.ts
import type { I18nConfig } from 'astro-i18n-routing'

export const i18nConfig: I18nConfig = {
  defaultLocale: 'en',
  locales: ['en', 'ru'],
  prefixDefaultLocale: true,
  routes: {
    '/': { en: '/', ru: '/' },
    '/about': { en: '/about', ru: '/o-nas' },
  },
}
```

## Register the middleware

```ts
// src/middleware.ts
import { createI18nMiddleware } from 'astro-i18n-routing/middleware'
import { i18nConfig } from './i18n'

export const onRequest = createI18nMiddleware(i18nConfig)
```

## Keep page routes canonical

Your app uses normal Astro page files:

```text
src/pages/
  index.astro
  about.astro
```

There is no separate page file for `/o-nas`. The public path is localized, the file route is not.

## Read locale in pages

```astro
---
// src/pages/about.astro
const { locale, i18nRoute } = Astro.locals
---
<h1>{locale === 'ru' ? 'О нас' : 'About'}</h1>
```

## What this setup gives you

| Request URL | Result |
| --- | --- |
| `/en/about` | serves `about.astro`, locale `en` |
| `/ru/o-nas` | serves `about.astro`, locale `ru` |
| `/about` | redirects to `/en/about` |
| `/ru/about` | redirects to `/ru/o-nas` |

Next: [Base Config](/guide/base-config)
