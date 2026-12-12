import { fileURLToPath } from 'node:url'
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers'
import expressiveCode from 'astro-expressive-code'
import { close, createIndex } from 'pagefind'

export const codeConfig = {
  plugins: [pluginLineNumbers()],
  defaultProps: { frame: 'none', showLineNumbers: false },
  styleOverrides: { frames: { frameBoxShadowCssValue: 'none' } },
  useDarkModeMediaQuery: false,
  themeCssSelector: theme => `[data-theme="${theme.type}"]`,
}

export function docsIntegrations({ wrap = false, glob = '**/*.html' } = {}) {
  const search = {
    name: 'pagefind',
    hooks: {
      async 'astro:build:done'({ dir, logger }) {
        try {
          const { index, errors } = await createIndex()
          if (!index || errors.length) throw new Error(errors.join('\n') || 'Pagefind could not create the index.')

          const indexed = await index.addDirectory({ path: fileURLToPath(dir), glob })
          if (indexed.errors.length) throw new Error(indexed.errors.join('\n'))

          const written = await index.writeFiles({ outputPath: fileURLToPath(new URL('pagefind/', dir)) })
          if (written.errors.length) throw new Error(written.errors.join('\n'))
          logger.info(`Scanned ${indexed.page_count} pages for search.`)
        } finally {
          await close()
        }
      },
    },
  }

  return [expressiveCode({ defaultProps: { wrap } }), search]
}
