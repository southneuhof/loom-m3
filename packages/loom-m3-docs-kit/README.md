# Loom M3 docs kit

Use this private Astro package to build the Loom M3 and Carta docs. Edit the shared layout, navigation, search, motion, typography, and article components here.

## Connect a site

1. Call `...docsIntegrations()` before the MDX integration in `astro.config.mjs`. Set `glob` to limit the Pagefind index to the docs directory. Set `wrap: true` to wrap long code lines.
2. Re-export `codeConfig` as the default export of `ec.config.mjs`.
3. Import `@southneuhof/loom-m3-docs-kit/theme.css` in the site stylesheet. Use the Tailwind PostCSS plugin.
4. Give `DocsLayout.astro` the site name, theme storage key, page title, and navigation. Supply the logo in the `brand` slot. Use the same navigation order for every page. The shell keeps the sidebar open during navigation and updates the links in place.
5. Put `DocsArticle.astro` inside the layout for a guide. Pass the title, headings, and adjacent links. Use the default slot for page content.

See [the Loom M3 layout](../../apps/loom-m3-docs/src/layouts/DocsLayout.astro) for the framework selector and search scopes.

## Update Carta

Run `pnpm build` in the Loom M3 workspace and check the docs. Increase the kit version before you replace a previous archive. Run `pnpm pack --pack-destination <carta>/apps/carta-site/vendor` in this directory. In Carta, update the file dependency and run `pnpm install`. Remove the previous archive. Build and check both sites before deployment.
