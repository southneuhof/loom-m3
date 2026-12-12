import type { AstroIntegration } from 'astro'
import type { AstroExpressiveCodeOptions } from 'astro-expressive-code'

export const codeConfig: AstroExpressiveCodeOptions
export function docsIntegrations(options?: { wrap?: boolean; glob?: string }): AstroIntegration[]
