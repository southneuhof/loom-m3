import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { preview } from 'astro'

const require = createRequire(new URL('../../../packages/loom-m3-astro/package.json', import.meta.url))
const { chromium, expect } = require('playwright/test')
const root = fileURLToPath(new URL('../', import.meta.url))
const labels = { web: 'Web', vue: 'Vue', react: 'React', astro: 'Astro' }
const families = [
  'accordion', 'app-bar', 'badge', 'button', 'button-group', 'card', 'carousel', 'checkbox',
  'chip', 'combobox', 'context-menu', 'date-picker', 'dialog', 'divider', 'fab', 'fab-menu',
  'icon-button', 'list-item', 'loading-indicator', 'menu', 'navigation-bar', 'navigation-rail',
  'popover', 'progress', 'radio-group', 'search-bar', 'search-view', 'select', 'sheet', 'skeleton',
  'slider', 'snackbar', 'split-button', 'switch', 'tabs', 'text-field', 'textarea', 'time-picker',
  'toolbar', 'tooltip',
]

let server
let browser
let origin
let closing
const errors = []
const hydrationScripts = new Set()

function close() {
  closing ??= (async () => {
    try {
      await browser?.close()
    } finally {
      await server?.stop()
    }
  })()
  return closing
}

for (const [signal, exitCode] of [['SIGINT', 130], ['SIGTERM', 143]]) {
  process.once(signal, () => void close().finally(() => process.exit(exitCode)))
}

async function newPage(options = {}) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
    ...options,
  })
  page.setDefaultTimeout(6000)
  page.on('console', message => {
    if (message.type() !== 'error') return
    const { url, lineNumber } = message.location()
    errors.push(`${page.url()} console error: ${message.text()} (${url}:${lineNumber})`)
  })
  page.on('pageerror', error => errors.push(`${page.url()} uncaught error: ${error.stack ?? error}`))
  page.on('crash', () => errors.push(`${page.url()} crashed`))
  return page
}

function assertClean() {
  assert.equal(errors.length, 0, errors.join('\n'))
}

async function open(page, path) {
  const response = await page.goto(origin + path, { waitUntil: 'load' })
  assert.equal(response?.status(), 200, path)
  assert.equal(new URL(page.url()).pathname, path)
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
}

function example(page) {
  return page.locator('.docs-example-demo')
}

function sidebar(page) {
  return page.locator('.docs-sidebar')
}

async function expectFramework(container, framework) {
  await expect(container.getByRole('button', { name: `Documentation framework, ${labels[framework]}` })).toHaveText(labels[framework])
}

async function expectSidebar(page, prefix) {
  const links = sidebar(page).locator(`a.docs-nav-link[href^="${prefix}/components/"]:not([href="${prefix}/components/"])`)
  const hrefs = await links.evaluateAll(elements => elements.map(link => link.getAttribute('href')).sort())
  assert.deepEqual(hrefs, families.map(name => `${prefix}/components/${name}/`).sort())
}

async function choose(page, from, to, path) {
  await sidebar(page).getByRole('button', { name: `Documentation framework, ${labels[from]}` }).click()
  await page.getByRole('menuitem', { name: labels[to], exact: true }).click()
  await page.waitForURL(origin + path)
  await expectFramework(sidebar(page), to)
  await expectSidebar(page, '/' + to)
}

async function expectInstallation(page, framework) {
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { name: `Installation for ${labels[framework]}`, exact: true })).toBeVisible()
  const command = framework === 'vue' ? 'npx shadcn-vue@latest add' : `npm install @southneuhof/loom-m3-${framework}`
  await expect(main).toContainText(command)
}

async function expectDemo(page, framework) {
  const live = example(page)
  await expect(live).toBeVisible()
  if (framework === 'react' || framework === 'vue') {
    const island = live.locator('astro-island[client="only"]:not([ssr])')
    await expect(island.locator(':scope > :visible').first()).toBeVisible()
    await expect(island).toHaveAttribute('opts', new RegExp(`"value":"${framework}"`))
  } else {
    await expect(page.locator('astro-island')).toHaveCount(0)
    await expect(live.locator('[data-slot]:visible').first()).toBeVisible()
    if (framework === 'web') {
      await expect(live.locator(':is([data-slot], [data-loom-slot]):not(:defined)')).toHaveCount(0)
    }
  }
}

async function togglePin(page) {
  const pin = example(page).getByRole('button', { name: 'Pin', exact: true })
  await expect(pin).toHaveAttribute('aria-pressed', 'false')
  await pin.click()
  await expect(pin).toHaveAttribute('aria-pressed', 'true')
  await pin.click()
  await expect(pin).toHaveAttribute('aria-pressed', 'false')
}

async function expectButton(page, framework) {
  await expectDemo(page, framework)
  if (framework === 'vue' || framework === 'react') {
    const island = example(page).locator('astro-island')
    for (const attribute of ['component-url', 'renderer-url']) {
      const source = await island.getAttribute(attribute)
      assert.ok(source, `Missing ${framework} island ${attribute}`)
      hydrationScripts.add(new URL(source, origin).pathname)
    }
  }
  const api = page.locator(`#${framework}-api`)
  const table = api.getByRole('table')
  await expect(table).toBeVisible()
  if (framework === 'web') {
    await expect(example(page).locator('loom-button:defined').first()).toBeVisible()
    await expect(api.getByRole('heading', { name: '<loom-button>', exact: true })).toBeVisible()
    await expect(table.getByRole('rowheader', { name: 'selected', exact: true })).toBeVisible()
    await expect(api).toContainText('selectedchange')
    await expect(api).toContainText(/Slots.*leading.*trailing/)
  } else if (framework === 'vue') {
    await expect(table.getByRole('rowheader', { name: 'v-model:selected', exact: true })).toBeVisible()
    await expect(page.locator('#vue-installation')).toContainText('npx shadcn-vue@latest add')
  } else if (framework === 'react') {
    for (const prop of ['onSelectedChange', 'leading', 'trailing']) {
      await expect(table.getByRole('rowheader', { name: prop, exact: true })).toBeVisible()
    }
  } else {
    await expect(example(page).locator('button[data-slot="button"]').first()).toBeVisible()
    await expect(table.getByRole('rowheader', { name: 'toggle', exact: true })).toBeVisible()
    await expect(api).toContainText(/Slots.*leading.*trailing/)
    await page.locator('.docs-example-toggle[aria-controls="astro-code"]').click()
    const code = page.locator('#astro-code pre > code')
    await expect(code).toBeVisible()
    await expect(code).toContainText("import { Button } from '@southneuhof/loom-m3-astro'")
    await expect(code).toContainText('<Button toggle>')
  }
  await togglePin(page)
}

async function home() {
  for (const width of [1440, 375]) {
    for (const colorScheme of ['light', 'dark']) {
      const page = await newPage({ colorScheme, viewport: { width, height: 900 } })
      try {
        await open(page, '/')
        await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
        if (width === 375) {
          await page.getByRole('button', { name: 'Open navigation', exact: true }).click()
          const drawer = page.getByRole('dialog', { name: 'Documentation navigation' })
          await expectFramework(drawer, 'web')
          await drawer.getByRole('button', { name: 'Close navigation', exact: true }).click()
          await expect(drawer).toBeHidden()
        } else {
          await expectFramework(sidebar(page), 'web')
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
        assertClean()
      } finally {
        await page.context().close()
      }
    }
  }
  console.log('Passed home at 1440 px and 375 px in light and dark themes.')
}

async function routing(page) {
  await open(page, '/installation/')
  await expectFramework(sidebar(page), 'web')
  await expectInstallation(page, 'web')
  await open(page, '/components/')
  await expectFramework(sidebar(page), 'web')
  await expectSidebar(page, '')
  const hrefs = await page.locator('[data-docs-component-card]').evaluateAll(cards => cards.map(card => card.getAttribute('href')).sort())
  assert.deepEqual(hrefs, families.map(name => `/components/${name}/`).sort())
  await page.getByRole('link', { name: 'Button', exact: true }).and(page.locator('[data-docs-component-card]')).click()
  await page.waitForURL(origin + '/components/button/')
  await expectFramework(sidebar(page), 'web')
  await expectButton(page, 'web')

  let current = 'web'
  for (const framework of ['vue', 'react', 'astro', 'web']) {
    await choose(page, current, framework, `/${framework}/components/button/`)
    await expectButton(page, framework)
    current = framework
  }

  await open(page, '/vue/installation/')
  await expectFramework(sidebar(page), 'vue')
  await expectInstallation(page, 'vue')
  current = 'vue'
  for (const framework of ['react', 'astro', 'web']) {
    await choose(page, current, framework, `/${framework}/installation/`)
    await expectInstallation(page, framework)
    current = framework
  }

  await open(page, '/theming/')
  await choose(page, 'web', 'react', '/theming/')
  const accordion = page.locator('[data-docs-page]').getByRole('link', { name: 'Accordion', exact: true })
  await expect(accordion).toHaveAttribute('href', '/react/components/accordion/')
  await accordion.click()
  await page.waitForURL(origin + '/react/components/accordion/')
  await expectFramework(sidebar(page), 'react')
  assertClean()
  console.log('Passed Web defaults, framework switching, sidebar and Theming links, and Button API references.')
}

async function interactions(page, framework) {
  const path = name => `/${framework}/components/${name}/`
  const live = example(page)

  await open(page, path('dialog'))
  await live.getByRole('button', { name: /^basic dialog$/i }).click()
  const dialog = page.getByRole('dialog', { name: 'Review changes', exact: true })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(dialog).toBeHidden()

  await open(page, path('tabs'))
  const overview = live.getByRole('tab', { name: 'Overview', exact: true })
  const files = live.getByRole('tab', { name: 'Files', exact: true })
  await expect(overview).toHaveAttribute('aria-selected', 'true')
  await files.click()
  await expect(files).toHaveAttribute('aria-selected', 'true')
  await expect(overview).toHaveAttribute('aria-selected', 'false')
  await expect(live.getByRole('tabpanel', { name: 'Files', exact: true })).toContainText('Project files are available to all members.')

  await open(page, path('select'))
  const delivery = live.getByRole('combobox', { name: 'Delivery method', exact: true })
  await delivery.click()
  await page.getByRole('option', { name: 'Express', exact: true }).click()
  await expect(delivery).toContainText('Express')

  await open(page, path('menu'))
  await live.getByRole('button', { name: 'Standard menu', exact: true }).click()
  const rename = page.getByRole('menuitem', { name: 'Rename', exact: true })
  await expect(rename).toBeVisible()
  await rename.click()
  await expect(rename).toBeHidden()
  await expect(live.getByRole('status')).toContainText('Rename')

  await textFields(page, framework)
  assertClean()
}

const emailHelp = 'Project updates go to this address.'

async function expectTrailingTarget(button, input) {
  await button.scrollIntoViewIfNeeded()
  const inputBox = await input.boundingBox()
  const labelBox = await input.locator('xpath=ancestor::*[@data-slot="text-field"]')
    .locator('[data-slot="text-field-label"]').boundingBox()
  const buttonBox = await button.boundingBox()
  assert.ok(inputBox && labelBox && buttonBox, 'Field and trailing control must have a visible layout')
  const targetLeft = buttonBox.x + buttonBox.width / 2 - 24
  assert.ok(inputBox.x + inputBox.width <= targetLeft + 0.5, 'Trailing hit target overlaps the text input')
  assert.ok(labelBox.x + labelBox.width <= targetLeft + 0.5, 'Trailing hit target overlaps the label')
  assert.ok(inputBox.width > 0, 'Text input has no remaining width')
  const hits = await button.evaluate(element => {
    const { x, y, width, height } = element.getBoundingClientRect()
    const centerX = x + width / 2
    const centerY = y + height / 2
    return [[-23, 0], [23, 0], [0, -23], [0, 23]].map(([dx, dy]) =>
      element.contains(document.elementFromPoint(centerX + dx, centerY + dy)))
  })
  assert.deepEqual(hits, [true, true, true, true], 'Trailing button must provide a 48px touch target')
}

async function textFields(page, framework) {
  const path = `/${framework}/components/text-field/`
  await open(page, path)
  const live = example(page)
  const field = live.getByRole('textbox', { name: 'Project name', exact: true })
  const email = live.getByRole('textbox', { name: 'Email address', exact: true })
  const workspace = live.getByRole('textbox', { name: 'Workspace URL', exact: true })
  const clear = live.getByRole('button', { name: 'Clear project name', exact: true })
  const info = live.getByRole('button', { name: 'Email address information', exact: true })
  const help = live.getByText(emailHelp, { exact: true })
  const tooltip = page.getByRole('tooltip')
  const container = live.locator('[data-slot="text-field"]').filter({
    has: page.getByRole('textbox', { name: 'Project name', exact: true }),
  })
  const outlined = live.locator('[data-slot="text-field"]').filter({
    has: page.getByRole('textbox', { name: 'Email address', exact: true }),
  })
  await expect(container).toHaveAttribute('data-variant', 'filled')
  await expect(outlined).toHaveAttribute('data-variant', 'outlined')
  await expect(container.locator('[data-slot="text-field-indicator"]')).toHaveCount(0)
  await expect(outlined.locator('[data-slot="text-field-notch"]')).toHaveCount(0)
  const errorField = workspace.locator('xpath=ancestor::*[@data-slot="text-field"]')
  await expect(workspace).toHaveAttribute('aria-invalid', 'true')
  await expect(errorField.getByText('Enter a valid URL.', { exact: true })).toBeVisible()
  await expect(errorField.locator('[data-slot="text-field-trailing"] svg[aria-hidden="true"]')).toBeVisible()
  await expect(errorField.getByRole('button')).toHaveCount(0)
  await expect(outlined.locator('[data-slot="text-field-leading"] svg[aria-hidden="true"]')).toBeVisible()
  await expect(outlined.locator('[data-slot="text-field-leading"]').getByRole('button')).toHaveCount(0)
  await expect(clear).toBeHidden()
  const projectChrome = container.locator('[data-slot="text-field-container"]')
  await field.click()
  await field.fill('Trail guide')
  await expect(field).toHaveValue('Trail guide')
  await expect(projectChrome).toHaveCSS('outline-style', 'none')
  await expect(live).toContainText(/11\s*\/\s*32/)
  await expect(clear).toBeVisible()
  await expectTrailingTarget(clear, field)
  await clear.click()
  await expect(field).toHaveValue('')
  await expect(field).toBeFocused()
  await expect(projectChrome).toHaveCSS('outline-style', 'none')
  await expect(clear).toBeHidden()
  await expect(live).toContainText(/0\s*\/\s*32/)
  await field.fill('Trail guide')
  await page.getByRole('main').getByRole('heading', { level: 1 }).click()
  await expect(field).not.toBeFocused()
  await clear.click()
  await expect(field).toHaveValue('')
  await expect(field).toBeFocused()
  await expect(projectChrome).toHaveCSS('outline-style', 'none')
  await field.fill('Trail guide')
  await page.keyboard.press('Tab')
  await expect(clear).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(field).toHaveValue('')
  await expect(field).toBeFocused()
  await expect(projectChrome).toHaveCSS('outline-style', 'solid')
  await expect(projectChrome).toHaveCSS('outline-width', '3px')
  await expect(live).toContainText(/0\s*\/\s*32/)

  await expect(info).toHaveAttribute('aria-expanded', 'false')
  await expect(help).toBeHidden()
  await expectTrailingTarget(info, email)
  await info.hover()
  await expect(tooltip).toBeVisible()
  await expect(tooltip).toHaveText('Show email help')
  await expect(info).toHaveAttribute('aria-expanded', 'false')
  await expect(help).toBeHidden()
  await info.click()
  await expect(info).toHaveAttribute('aria-expanded', 'true')
  await expect(help).toBeVisible()
  await expect(tooltip).toBeHidden()
  const helpId = await help.getAttribute('id')
  assert.ok(helpId, 'Email support text must have an accessible description ID')
  assert.ok((await email.getAttribute('aria-describedby'))?.split(/\s+/).includes(helpId))
  await page.mouse.move(0, 0)
  await info.hover()
  await expect(tooltip).toHaveText('Hide email help')
  await info.click()
  await expect(info).toHaveAttribute('aria-expanded', 'false')
  await expect(help).toBeHidden()
  await page.mouse.move(0, 0)
  await email.click()
  await email.fill('guide@example.com')
  await page.keyboard.press('Tab')
  await expect(info).toBeFocused()
  await expect(tooltip).toBeVisible()
  await expect(tooltip).toHaveText('Show email help')
  await expect(help).toBeHidden()
  await page.keyboard.press('Enter')
  await expect(info).toHaveAttribute('aria-expanded', 'true')
  await expect(help).toBeVisible()
  await page.keyboard.press('Space')
  await expect(info).toHaveAttribute('aria-expanded', 'false')
  await expect(help).toBeHidden()
  await page.keyboard.press('Space')
  await expect(help).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(help).toBeHidden()
  await expect(info).toHaveAttribute('aria-expanded', 'false')
  await expect(info).toBeFocused()
  await expect(email).toHaveValue('guide@example.com')

  if (framework === 'web') {
    await page.getByRole('button', { name: 'View code', exact: true }).click()
    const code = page.locator('#web-code pre > code')
    await expect(code).toBeVisible()
    await expect(code).toContainText('Clear project name')
    await expect(code).toContainText('Email address information')
    await expect(code).toContainText(emailHelp)
    await expect(code).toContainText('addEventListener')
    await expect(code).not.toContainText('mountDemo(')
  }

  const mobile = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  try {
    await open(mobile, path)
    const demo = example(mobile)
    const project = demo.getByRole('textbox', { name: 'Project name', exact: true })
    const mobileClear = demo.getByRole('button', { name: 'Clear project name', exact: true })
    const mobileEmail = demo.getByRole('textbox', { name: 'Email address', exact: true })
    const mobileInfo = demo.getByRole('button', { name: 'Email address information', exact: true })
    const mobileHelp = demo.getByText(emailHelp, { exact: true })
    const mobileChrome = project.locator('xpath=ancestor::*[@data-slot="text-field-container"]')
    await project.tap()
    await project.fill('A very long project name')
    await expect(mobileChrome).toHaveCSS('outline-style', 'none')
    await expectTrailingTarget(mobileClear, project)
    await mobileClear.tap()
    await expect(project).toHaveValue('')
    await expect(project).toBeFocused()
    await expect(mobileChrome).toHaveCSS('outline-style', 'none')
    await expect(mobileClear).toBeHidden()
    await project.fill('A very long project name')
    await mobile.getByRole('main').getByRole('heading', { level: 1 }).tap()
    await expect(project).not.toBeFocused()
    await mobileClear.tap()
    await expect(project).toHaveValue('')
    await expect(project).toBeFocused()
    await expect(mobileChrome).toHaveCSS('outline-style', 'none')
    await mobileEmail.fill('long-email-address@example.com')
    await expectTrailingTarget(mobileInfo, mobileEmail)
    await mobileInfo.tap()
    await expect(mobileHelp).toBeVisible()
    await expect(mobileInfo).toHaveAttribute('aria-expanded', 'true')
    await expect(mobile.getByRole('tooltip')).toBeHidden()
    await mobileInfo.tap()
    await expect(mobileHelp).toBeHidden()
    await expect(mobileInfo).toHaveAttribute('aria-expanded', 'false')
    assertClean()
  } finally {
    await mobile.context().close()
  }
}

async function search(page) {
  for (const framework of ['react', 'web']) {
    await open(page, `/${framework}/components/button/`)
    await page.getByRole('button', { name: 'Search docs', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Search docs', exact: true })
    const path = `/${framework}/components/dialog/`
    await dialog.getByRole('searchbox', { name: 'Search docs', exact: true }).fill('dialog')
    const hit = dialog.locator(`#docs-search-results a[href="${path}"]`)
    await expect(hit).toBeVisible()
    const links = await dialog.locator('#docs-search-results a').evaluateAll(results => results.map(link => link.getAttribute('href')))
    for (const url of links) {
      const [prefix, section] = url.split('/').filter(Boolean)
      if (section === 'components' || section === 'installation') assert.equal(prefix, framework, url)
    }
    await hit.click()
    await page.waitForURL(origin + path)
    await expect(page.getByRole('heading', { name: 'Dialog', level: 1, exact: true })).toBeVisible()
    await expect(dialog).toBeHidden()
    assertClean()
  }
  console.log('Passed framework-scoped Pagefind search for React and Web.')
}

async function astroSnackbar() {
  const page = await newPage()
  try {
    await page.addInitScript(() => {
      window.addEventListener('astro:page-load', event => event.stopImmediatePropagation(), { capture: true })
    })
    await open(page, '/astro/components/snackbar/')
    const live = example(page)
    const notice = live.getByRole('status')
    await live.getByRole('button', { name: 'Archive draft' }).click()
    await expect(notice).toContainText('Draft archived')
    await notice.getByRole('button', { name: 'Undo' }).click()
    await expect(notice).toContainText('Draft restored')
    assertClean()
  } finally {
    await page.context().close()
  }
  console.log('Passed Astro Snackbar archive and undo without astro:page-load.')
}

async function smoke() {
  for (const prefix of ['web', 'vue', 'react', 'astro', '']) {
    const framework = prefix || 'web'
    const base = prefix ? '/' + prefix : ''
    if (prefix) {
      const catalog = await newPage()
      try {
        await open(catalog, `${base}/components/`)
        await expectFramework(sidebar(catalog), framework)
        await expectSidebar(catalog, base)
      } finally {
        await catalog.context().close()
      }
    }
    for (const family of families) {
      const path = `${base}/components/${family}/`
      const page = await newPage()
      try {
        await open(page, path)
        await expectDemo(page, framework)
        if (framework === 'astro') {
          const assets = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => new URL(entry.name).pathname))
          assert.deepEqual(assets.filter(asset => hydrationScripts.has(asset)), [], 'Astro loaded a Vue or React island script')
        }
        if (family === 'carousel') {
          const photo = example(page).locator('[data-slot="carousel-item"] img').first()
          await photo.scrollIntoViewIfNeeded()
          await expect.poll(() => photo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
        }
        await expect(page.locator(`#${framework}-code`)).toBeAttached()
        await expect(page.locator(`#${framework}-api .docs-api-name`).first()).toBeVisible()
        assertClean()
      } catch (error) {
        throw new Error(`Smoke check failed for ${path}`, { cause: error })
      } finally {
        await page.context().close()
      }
    }
    console.log(`Passed ${families.length} component pages under ${base || '/'}.`)
  }
}

try {
  server = await preview({ root, server: { host: '127.0.0.1', port: 0 } })
  const address = server.server.address()
  assert.ok(address && typeof address === 'object', 'Astro preview did not bind to a TCP port')
  origin = `http://127.0.0.1:${address.port}`
  browser = await chromium.launch()
  await astroSnackbar()
  await home()
  const page = await newPage()
  try {
    await routing(page)
    for (const framework of Object.keys(labels)) await interactions(page, framework)
    console.log('Passed toggles, dialogs, tabs, selects, menus, and text fields in all four frameworks.')
    await search(page)
  } finally {
    await page.context().close()
  }
  await smoke()
  assertClean()
  console.log('Verified 200 component pages with zero console or uncaught page errors.')
} catch (error) {
  console.error(error)
  for (const message of errors) console.error(message)
  process.exitCode = 1
} finally {
  await close()
}
