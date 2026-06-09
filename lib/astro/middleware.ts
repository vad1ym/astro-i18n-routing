import type { MiddlewareHandler } from 'astro'
import { createI18nRouter } from '../core/router'
import { createSetCookieHeader, resolveCookieAction } from '../core/cookies'
import type { I18nConfig } from '../core/types'

/**
 * Creates an Astro middleware that resolves i18n routing for every request.
 *
 * Redirects are returned immediately via `context.redirect()`.
 * On a successful match the resolved `locale` and `i18nRoute` are stored in
 * `context.locals` and the request is rewritten to the logical URL via
 * `next(logicalUrl)`, so pages live directly under `src/pages/` (e.g.
 * `/ru/o-nas` renders `src/pages/about.astro`).
 */
export function createI18nMiddleware(i18nConfig: I18nConfig): MiddlewareHandler {
  return async (context, next) => {
    const { request, locals, redirect } = context
    const url = new URL(request.url)

    // Skip static asset requests (anything with a file extension in the last segment)
    const lastSegment = url.pathname.split('/').pop() ?? ''
    if (lastSegment.includes('.')) {
      return next()
    }

    const pageContext = {
      urlOriginal: url.pathname + url.search,
      config: { i18n: i18nConfig },
      headers: Object.fromEntries(request.headers as unknown as Iterable<[string, string]>),
    }

    const i18nRoute = createI18nRouter(pageContext.urlOriginal, pageContext)

    if (i18nRoute.redirectTo) {
      return redirect(i18nRoute.redirectTo, (i18nRoute.redirectStatus ?? 302) as 301 | 302 | 307 | 308)
    }

    locals.locale = i18nRoute.locale
    locals.i18nRoute = i18nRoute
    locals.config = { i18n: i18nConfig }
    locals.urlOriginal = url.pathname + url.search

    // Rewrite to the logical URL so file-based pages match directly,
    // mirroring vike's `urlLogical` (e.g. /ru/o-nas -> /about).
    const response = i18nRoute.routeKey && i18nRoute.logicalUrl !== pageContext.urlOriginal
      ? await next(i18nRoute.logicalUrl)
      : await next()

    const cookieAction = resolveCookieAction(i18nRoute.locale, i18nConfig)
    if (cookieAction) {
      response.headers.append('Set-Cookie', createSetCookieHeader(cookieAction))
    }

    return response
  }
}
