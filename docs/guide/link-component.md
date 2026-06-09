# Link Component

The `<Link>` Astro component renders an `<a>` tag with a localized `href`, reading the current locale from `Astro.locals`.

## Import

```astro
---
import Link from 'astro-i18n-routing/astro/Link'
---
```

## Basic usage

```astro
<nav>
  <Link to="/">Home</Link>
  <Link to="/about">About</Link>
</nav>
```

The current locale is picked up automatically from `Astro.locals` — no need to pass it explicitly.

## Props

| Prop       | Type                      | Description                                                             |
|------------|---------------------------|-------------------------------------------------------------------------|
| `to`       | `string`                  | Canonical route key (e.g. `'/about'`)                                   |
| `locale`   | `string`                  | Target locale. Defaults to the current page locale.                     |
| `params`   | `Record<string, string>`  | Route parameters to interpolate (e.g. `{ slug: 'cardiology' }`)        |
| `query`    | `Record<string, string>`  | Query string parameters                                                  |
| `absolute` | `boolean`                 | Return an absolute URL. Requires `baseUrl` in config.                   |
| `prefix`   | `boolean`                 | Override whether to include the locale prefix. Default: `true`.         |

All other HTML anchor attributes (`class`, `style`, `aria-*`, etc.) are forwarded to the underlying `<a>` element.

## Explicit locale

```astro
<!-- always link to the Russian version -->
<Link to="/about" locale="ru">О нас</Link>
```

## Route with params

```astro
<Link to="/specialities/:speciality" params={{ speciality: 'cardiology' }}>
  Cardiology
</Link>
```

## Query string

```astro
<Link to="/search" query={{ q: 'astro' }}>Search</Link>
<!-- renders: /en/search?q=astro -->
```

## Without locale prefix

```astro
<Link to="/about" prefix={false}>About</Link>
<!-- renders: /about -->
```

## Absolute URL

Requires `baseUrl` in your `I18nConfig`:

```ts
export const i18nConfig: I18nConfig = {
  baseUrl: 'https://example.com',
  // ...
}
```

```astro
<Link to="/about" absolute={true}>About</Link>
<!-- renders: https://example.com/en/about -->
```

## Under the hood

`<Link>` is a thin wrapper around `localizePath()` from `useI18nRoute`. If you need more control, use `localizePath()` directly:

```astro
---
import { useI18nRoute } from 'astro-i18n-routing'
const { localizePath } = useI18nRoute(Astro.locals)
---
<a href={localizePath('/about')}>About</a>
```

See [useI18nRoute](/guide/use-i18n-route) for the full API.
