import { createPageContext } from '../../lib/core/pageContext'
import { createI18nRouter } from '../../lib/core/router'
import { useI18nRoute } from '../../lib/core/useI18nRoute'
import type { I18nConfig, I18nPageContext } from '../../lib/core/types'

export function makePageContext(
  urlOriginal: string,
  i18n: I18nConfig,
  options?: {
    headers?: Record<string, string>
    session?: Record<string, string | undefined>
  },
) {
  const urlPathname = new URL(urlOriginal, 'http://localhost').pathname

  return {
    urlOriginal,
    urlPathname,
    config: { i18n },
    headers: options?.headers,
    session: options?.session,
  }
}

/**
 * Thin shim that mirrors the old vike onBeforeRoute return shape.
 * Throws a redirect-error object for redirect responses so existing tests stay compatible.
 */
export function onBeforeRoute(pageContext: I18nPageContext & { urlOriginal: string }) {
  const i18nRoute = createI18nRouter(pageContext.urlOriginal, pageContext)

  if (i18nRoute.redirectTo) {
    const err: any = new Error('redirect')
    err._isAbortError = true
    err._pageContextAbort = {
      _urlRedirect: { url: i18nRoute.redirectTo, statusCode: i18nRoute.redirectStatus ?? 302 },
    }
    throw err
  }

  return {
    pageContext: {
      urlLogical: i18nRoute.logicalUrl,
      locale: i18nRoute.locale,
      i18nRoute,
    },
  }
}

export function getRedirectUrl(error: unknown): string | null {
  if (
    error &&
    typeof error === 'object' &&
    '_pageContextAbort' in error &&
    '_isAbortError' in error
  ) {
    return (error as any)._pageContextAbort._urlRedirect?.url ?? null
  }
  return null
}

export function createTestRouter(url: string, config: I18nConfig) {
  const pageContext = createPageContext(url, { config: { i18n: config } })
  const i18nRouteData = createI18nRouter(new URL(url, 'http://localhost').pathname, pageContext)
  return useI18nRoute({ ...pageContext, i18nRoute: i18nRouteData })
}

export function resolveRenderRedirect(pageContext: ReturnType<typeof makePageContext>): string | null {
  try {
    onBeforeRoute(pageContext as any)
  } catch (error) {
    return getRedirectUrl(error)
  }
  return null
}

export function resolveRouteResult(urlOriginal: string, i18n: I18nConfig, headers?: Record<string, string>) {
  const pageContext = makePageContext(urlOriginal, i18n, { headers })
  return createI18nRouter(urlOriginal, pageContext)
}
