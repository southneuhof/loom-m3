export interface DocsLink {
  title: string
  href: string
  icon?: string
}

export interface DocsGroup {
  title: string
  links: readonly DocsLink[]
}

export type DocsNavigation = readonly (DocsLink | DocsGroup)[]
