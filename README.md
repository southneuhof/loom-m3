# Loom M3

Material 3 Expressive components for Vue, React, Astro, and Web. The packages share design tokens, styles, and behavior from Loom M3 Core.

Use Node.js 24 and pnpm. Run `pnpm install` and `pnpm dev` to open the docs. Run `pnpm dev:m3` for the Vue workbench or `pnpm dev:m3:react` for React.

Read the [live Loom M3 docs](https://loom-m3.southneuhof.tech). See the [docs and registry deployment guide](apps/loom-m3-docs/README.md) for the static site build and shadcn install paths.

## Release packages

The npm packages use the `@southneuhof` scope. Keep their versions aligned. Publish Core first, then Web, Vue, React, and Astro. Astro depends on both Core and Web.

For a GitHub Actions release, configure npm Trusted Publishing for each package. Use this repository and the `publish.yml` workflow. Run the workflow on the release commit. The workflow packs the workspace packages before it publishes, so the archives use released dependency versions.
