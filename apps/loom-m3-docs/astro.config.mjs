import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import vue from '@astrojs/vue'
import { docsIntegrations } from '@southneuhof/loom-m3-docs-kit/integrations'
import { defineConfig } from 'astro/config'

const site = process.env.LOOM_M3_DOCS_URL
const reactUi = [
  'accordion', 'button', 'calendar', 'checkbox', 'combobox', 'dialog', 'menu', 'popover',
  'primitive', 'radio', 'select', 'separator', 'slider', 'switch', 'tabs', 'toggle', 'toolbar', 'tooltip',
]

export default defineConfig({
  site,
  server: { port: 5181 },
  vite: {
    build: { cssMinify: 'lightningcss' },
    resolve: {
      alias: [{ find: /^(\..*\/media\/carousel\/[^/]+\.webp)$/u, replacement: '$1?url' }],
    },
    ssr: {
      noExternal: [
        '@southneuhof/loom-m3-core',
        '@southneuhof/loom-m3-vue',
        '@southneuhof/loom-m3-react',
        '@southneuhof/loom-m3-astro',
        '@southneuhof/loom-m3-web',
      ],
    },
    optimizeDeps: {
      include: [
        ...reactUi.map(part => `@southneuhof/loom-m3-react > @ui-sdk/react/${part}`),
        '@southneuhof/loom-m3-astro > @ui-sdk/web/accordion',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/button',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/checkbox',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/dialog',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/menu',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/popover',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/radio',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/select',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/switch',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/tabs',
        '@southneuhof/loom-m3-astro > @ui-sdk/web/tooltip',
        '@southneuhof/loom-m3-web > @ui-sdk/web/calendar',
        '@southneuhof/loom-m3-web > @ui-sdk/web/dialog',
        '@southneuhof/loom-m3-web > @ui-sdk/web/popover',
        '@southneuhof/loom-m3-vue > @ui-sdk/core',
        '@southneuhof/loom-m3-vue > @ui-sdk/core/calendar',
        '@southneuhof/loom-m3-vue > @ui-sdk/core/combobox',
        '@southneuhof/loom-m3-vue > @ui-sdk/core/menu',
        '@southneuhof/loom-m3-vue > @ui-sdk/core/popover',
        '@southneuhof/loom-m3-vue > @ui-sdk/core/select',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/accordion',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/button',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/calendar',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/checkbox',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/combobox',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/dialog',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/menu',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/popover',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/radio',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/select',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/separator',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/slider',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/switch',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/tabs',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/toggle',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/toolbar',
        '@southneuhof/loom-m3-vue > @ui-sdk/vue/tooltip',
        'astro/virtual-modules/transitions-router.js',
        'astro/virtual-modules/transitions-types.js',
        'astro/virtual-modules/transitions-events.js',
        'astro/virtual-modules/transitions-swap-functions.js',
        'gsap',
        'gsap/MotionPathPlugin',
      ],
      exclude: ['tailwind-merge'],
    },
  },
  integrations: [
    ...docsIntegrations(),
    mdx(),
    vue(),
    react({ include: ['**/*.tsx', '**/*.jsx'] }),
    ...(site ? [sitemap()] : []),
  ],
})
