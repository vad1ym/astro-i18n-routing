import type { I18nConfig } from 'astro-i18n-routing'

export const i18nConfig: I18nConfig = {
  defaultLocale: 'en',
  locales: ['en', 'ru'],
  prefixDefaultLocale: true,
  localeCookie: 'locale',
  routes: {
    '/': { en: '/', ru: '/' },
    '/about': { en: '/about', ru: '/o-nas' },
    '/blog/:slug': { en: '/blog/:slug', ru: '/blog/:slug' },
    '/services/:category': {
      en: '/services/:category',
      ru: '/uslugi/:category',
    },
  },
  redirects: {
    '/old-about': '/about',
  },
}
