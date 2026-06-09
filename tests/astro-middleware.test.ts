import { afterEach, describe, expect, it, vi } from 'vitest'
import { createI18nMiddleware } from '../lib/astro/middleware'
import { createI18nRouter } from '../lib/core/router'
import { useI18nRoute } from '../lib/core/useI18nRoute'
import { createPageContext } from '../lib/core/pageContext'
import type { I18nConfig } from '../lib/core/types'

const config: I18nConfig = {
  defaultLocale: 'en',
  locales: ['en', 'ru'],
  prefixDefaultLocale: true,
  localeCookie: 'locale',
  routes: {
    '/about': { en: '/about', ru: '/o-nas' },
    '/services/:category': {
      en: '/services/:category',
      ru: '/uslugi/:category',
    },
  },
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function makeRequest(pathname: string, headers?: Record<string, string>) {
  return new Request(`http://localhost${pathname}`, { headers })
}

function makeContext(request: Request) {
  const locals: Record<string, unknown> = {}
  return {
    request,
    locals,
    redirect(url: string, status?: number) {
      return new Response(null, { status: status ?? 302, headers: { location: url } })
    },
    rewrite(urlOrRequest: URL | Request | string) {
      const url = urlOrRequest instanceof URL ? urlOrRequest.pathname
        : urlOrRequest instanceof Request ? new URL(urlOrRequest.url).pathname
        : urlOrRequest
      return Promise.resolve(new Response(`rewritten:${url}`, { status: 200 }))
    },
  }
}

describe('createI18nMiddleware', () => {
  it('populates locals.locale and locals.i18nRoute on a matched route', async () => {
    const middleware = createI18nMiddleware(config)
    const ctx = makeContext(makeRequest('/en/about'))
    const next = async () => new Response('ok')

    const response = (await middleware(ctx as any, next)) as Response

    expect(ctx.locals.locale).toBe('en')
    expect((ctx.locals.i18nRoute as any).routeKey).toBe('/about')
    expect(response.status).toBe(200)
  })

  it('returns a redirect response when route should redirect', async () => {
    const middleware = createI18nMiddleware(config)
    const ctx = makeContext(makeRequest('/ru/about'))
    const next = async () => new Response('ok')

    const response = (await middleware(ctx as any, next)) as Response

    expect(response.status).toBeGreaterThanOrEqual(301)
    expect(response.status).toBeLessThanOrEqual(308)
    expect(response.headers.get('location')).toBe('/ru/o-nas')
  })

  it('uses configured redirect status code', async () => {
    const configWithRedirect: I18nConfig = {
      ...config,
      redirects: { '/about/old': { url: '/about', status: 301 } },
    }
    const middleware = createI18nMiddleware(configWithRedirect)
    const ctx = makeContext(makeRequest('/en/about/old'))
    const next = async () => new Response('ok')

    const response = (await middleware(ctx as any, next)) as Response

    expect(response.status).toBe(301)
    expect(response.headers.get('location')).toBe('/en/about')
  })

  it('appends locale cookie Set-Cookie header on successful render', async () => {
    const middleware = createI18nMiddleware(config)
    const ctx = makeContext(makeRequest('/ru/o-nas'))
    const next = async () => new Response('ok')

    const response = (await middleware(ctx as any, next)) as Response

    const setCookie = response.headers.get('set-cookie')
    expect(setCookie).toContain('locale=ru')
  })

  it('does not append cookie when localeCookie is disabled', async () => {
    const noCookieConfig: I18nConfig = { ...config, localeCookie: false }
    const middleware = createI18nMiddleware(noCookieConfig)
    const ctx = makeContext(makeRequest('/ru/o-nas'))
    const next = async () => new Response('ok')

    const response = (await middleware(ctx as any, next)) as Response

    expect(response.headers.get('set-cookie')).toBeNull()
  })
})

describe('useI18nRoute hydration restore', () => {
  it('restores param and query variants passed from SSR', () => {
    const pageContext = createPageContext('https://site.com/en/services/web-development?focus=frontend', {
      config: { i18n: config },
      headers: { host: 'site.com' },
    })
    const i18nRoute = createI18nRouter('/en/services/web-development?focus=frontend', pageContext)

    expect(i18nRoute.paramVariants).toEqual({})
    expect(i18nRoute.queryVariants).toEqual({})

    const restored = useI18nRoute({
      ...pageContext,
      urlOriginal: '/en/services/web-development?focus=frontend',
      i18nRoute,
      i18nParamVariants: {
        category: {
          variants: { en: 'web-development', ru: 'veb-razrabotka' },
        },
      },
      i18nQueryVariants: {
        focus: {
          variants: { en: 'frontend', ru: 'frontend-ru' },
        },
      },
    } as any)

    expect(restored.paramVariants).toEqual({
      category: {
        variants: { en: 'web-development', ru: 'veb-razrabotka' },
      },
    })
    expect(restored.queryVariants).toEqual({
      focus: {
        variants: { en: 'frontend', ru: 'frontend-ru' },
      },
    })
    expect(restored.localizePath('/services/:category', 'ru', {
      params: { category: 'web-development' },
      query: { focus: 'frontend' },
    })).toBe('/ru/uslugi/veb-razrabotka?focus=frontend-ru')
    expect(restored.alternateUrls).toEqual([
      { locale: 'en', url: '/en/services/web-development?focus=frontend' },
      { locale: 'ru', url: '/ru/uslugi/veb-razrabotka?focus=frontend-ru' },
    ])
  })
})
