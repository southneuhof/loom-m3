export interface DocsLink {
  title: string
  href: string
  icon?: string
}

export interface DocsGroup {
  title: string
  icon?: string
  links: readonly DocsLink[]
}

export type DocsNavigation = readonly (DocsLink | DocsGroup)[]
