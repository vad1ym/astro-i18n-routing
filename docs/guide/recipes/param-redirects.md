# Param Redirects

Register translated param variants in your Astro page's frontmatter. If the requested slug belongs to another locale, URL normalization happens automatically.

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

No manual `redirectTo` check is needed in this flow.
