declare namespace App {
  interface Locals {
    locale: string
    i18nRoute: import('../core/types').I18nRoute
    config: { i18n: import('../core/types').I18nConfig }
    urlOriginal: string
  }
}
