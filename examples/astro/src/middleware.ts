import { createI18nMiddleware } from 'astro-i18n-routing/middleware'
import { i18nConfig } from './i18n'

export const onRequest = createI18nMiddleware(i18nConfig)
