// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },

  // Server-only secrets. Diisi otomatis dari env var berprefix NUXT_:
  //   NUXT_SHEETS_WEBHOOK_URL    → runtimeConfig.sheetsWebhookUrl
  //   NUXT_SHEETS_WEBHOOK_SECRET → runtimeConfig.sheetsWebhookSecret
  // Tidak pernah ikut terkirim ke browser.
  runtimeConfig: {
    sheetsWebhookUrl: '',
    sheetsWebhookSecret: '',
    public: {
      // Auto-refresh interval (ms). 0 = mati.
      refreshInterval: 60000
    }
  },

  app: {
    head: {
      title: 'RuangRasa · Lead Dashboard',
      htmlAttrs: { lang: 'id' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'robots', content: 'noindex, nofollow' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@400;600;700;800&display=swap'
        }
      ]
    }
  },

  css: ['~/assets/css/main.css']
})
