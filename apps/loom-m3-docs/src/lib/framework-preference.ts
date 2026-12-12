import {
  defaultFramework, frameworkFromPath, frameworkMetadata, frameworkPath, frameworkSuffix, hasFrameworkPrefix, isFramework,
  type FrameworkId,
} from './frameworks'

const storageKey = 'loom-m3-docs-framework'
const sharedPageHrefs = new WeakMap<HTMLAnchorElement, string>()
let preference: FrameworkId | undefined

export function rememberFramework(framework: FrameworkId) {
  preference = framework
  try { sessionStorage.setItem(storageKey, framework) } catch {}
}

function savedFramework() {
  if (preference) return preference
  try {
    const value = sessionStorage.getItem(storageKey)
    if (isFramework(value)) return value
  } catch {}
}

export function syncFramework(pathname: string) {
  const shell = document.querySelector<HTMLElement>('[data-docs-scope]')
  if (!shell) return

  const shared = !frameworkSuffix(pathname)
  const framework = (shared ? savedFramework() : undefined) ?? frameworkFromPath(pathname)
  if (hasFrameworkPrefix(pathname)) rememberFramework(framework)

  const { label } = frameworkMetadata(framework)
  for (const element of shell.querySelectorAll('[data-framework-label]')) {
    element.textContent = label
    element.parentElement?.setAttribute('aria-label', 'Documentation framework, ' + label)
  }
  for (const item of shell.querySelectorAll<HTMLElement>('[data-framework]')) {
    if (item.dataset.framework === framework) item.setAttribute('aria-current', 'true')
    else item.removeAttribute('aria-current')
  }

  if (shared) {
    for (const link of shell.querySelectorAll<HTMLAnchorElement>('.docs-navigation a, .docs-pagination a, [data-framework-link]')) {
      const suffix = frameworkSuffix(link.pathname)
      if (suffix) link.href = frameworkPath(framework, suffix)
    }
    for (const link of shell.querySelectorAll<HTMLAnchorElement>('[data-docs-page] a[href^="/"]:not([data-framework-link], .docs-pagination a)')) {
      const href = sharedPageHrefs.get(link) ?? link.getAttribute('href') ?? ''
      const path = href.split(/[?#]/, 1)[0] ?? ''
      if (hasFrameworkPrefix(path)) continue
      const suffix = frameworkSuffix(path)
      if (!suffix) continue
      sharedPageHrefs.set(link, href)
      link.setAttribute('href', framework === defaultFramework ? href : frameworkPath(framework, suffix) + href.slice(path.length))
    }
  }

  if (shell.dataset.docsScope !== framework) {
    shell.dataset.docsScope = framework
    document.dispatchEvent(new Event('docs:scope-change'))
  }
}
