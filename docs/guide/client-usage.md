# Usage On Client

This package handles routing only. Text translation can be handled by any i18n library alongside it.

## Reading locale in Astro pages

The resolved locale is always available in `Astro.locals`:

```astro
---
const { locale, i18nRoute } = Astro.locals
---
<html lang={locale}>
  <body>
    <p>Locale: {locale}</p>
  </body>
</html>
```

## Using `useI18nRoute` for localized links

```astro
---
import { useI18nRoute } from 'astro-i18n-routing'

const { locale, localizePath, alternateUrls } = useI18nRoute(Astro.locals)
---

<nav>
  <a href={localizePath('/')}>Home</a>
  <a href={localizePath('/about')}>About</a>
  <a href={localizePath('/about', 'ru')}>О нас</a>
</nav>
```

## Using the `<Link>` component

```astro
---
import Link from 'astro-i18n-routing/astro/Link'
---

<Link to="/about">About</Link>
<Link to="/about" locale="ru">О нас</Link>
<Link to="/blog/:slug" params={{ slug: 'hello' }}>Blog post</Link>
```

## Integrating a translation library

The `locale` value from `Astro.locals` can be passed to any translation library:

```astro
---
import { useTranslations } from '../i18n/translations'

const { locale } = Astro.locals
const t = useTranslations(locale)
---
<h1>{t('home.title')}</h1>
```

Next: [I18n Routes](/guide/i18n-routes)
