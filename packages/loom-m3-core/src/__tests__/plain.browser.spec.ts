import { commands, page, userEvent } from 'vitest/browser'
import { afterEach, expect, it } from 'vitest'

import { installEditableFocus, installRipple, syncTriggerWidth } from '../index'
import base from '@southneuhof/loom-m3-core/styles/base.css?inline'
import containment from '@southneuhof/loom-m3-core/styles/components/containment.css?inline'
import menus from '@southneuhof/loom-m3-core/styles/components/menus.css?inline'
import pickers from '@southneuhof/loom-m3-core/styles/components/pickers.css?inline'
import core from '@southneuhof/loom-m3-core/styles/core.css?inline'

declare module 'vitest/browser' {
  interface BrowserCommands {
    swipeUp: (selector: string) => Promise<void>
    actionPointer: (action: 'down' | 'up') => Promise<void>
    setReducedMotion: (reduced: boolean) => Promise<void>
  }
}

function mount(html: string, css = core) {
  const stylesheet = document.createElement('style')
  stylesheet.textContent = css
  stylesheet.setAttribute('data-test-sheet', '')
  document.head.append(stylesheet)
  document.body.innerHTML = html
}

function element(id: string) {
  const result = document.getElementById(id)
  if (!result) throw new Error(`Missing element ${id}`)
  return result
}

function style(id: string, pseudo?: string) {
  return getComputedStyle(element(id), pseudo)
}

afterEach(() => {
  document.body.replaceChildren()
  document.documentElement.classList.remove('light', 'dark')
  for (const sheet of document.head.querySelectorAll('style[data-test-sheet]')) sheet.remove()
})

const palettes = [
  {
    theme: 'light',
    primary: 'rgb(103, 80, 164)',
    onPrimary: 'rgb(255, 255, 255)',
    tonal: 'rgb(232, 222, 248)',
    outline: 'rgb(202, 196, 208)',
    surface: 'rgb(254, 247, 255)',
    surfaceLow: 'rgb(247, 242, 250)',
    surfaceContainer: 'rgb(243, 237, 247)',
    surfaceHigh: 'rgb(236, 230, 240)',
    surfaceHighest: 'rgb(230, 224, 233)',
    error: 'rgb(179, 38, 30)',
    tertiaryContainer: 'rgb(255, 216, 228)',
    tertiary: 'rgb(125, 82, 96)',
    primaryContainer: 'rgb(234, 221, 255)',
  },
  {
    theme: 'dark',
    primary: 'rgb(208, 188, 255)',
    onPrimary: 'rgb(56, 30, 114)',
    tonal: 'rgb(74, 68, 88)',
    outline: 'rgb(73, 69, 79)',
    surface: 'rgb(20, 18, 24)',
    surfaceLow: 'rgb(29, 27, 32)',
    surfaceContainer: 'rgb(33, 31, 38)',
    surfaceHigh: 'rgb(43, 41, 48)',
    surfaceHighest: 'rgb(54, 52, 59)',
    error: 'rgb(242, 184, 181)',
    tertiaryContainer: 'rgb(99, 59, 72)',
    tertiary: 'rgb(239, 184, 200)',
    primaryContainer: 'rgb(79, 55, 139)',
  },
]

it.each(palettes)('renders semantic Material 3 components in the $theme theme without Tailwind', async palette => {
  mount(`
    <button id="filled" data-slot="button" data-variant="filled">Save</button>
    <a id="tonal" data-slot="button" data-variant="tonal" href="#field">Edit</a>
    <button id="outlined" data-slot="button" data-variant="outlined">Outline</button>
    <button id="text" data-slot="button" data-variant="text">Cancel</button>
    <button id="disabled" data-slot="button" data-variant="filled" disabled data-highlighted>Disabled</button>
    <button id="square" data-slot="button" data-variant="filled" data-shape="square" data-size="lg">Square</button>
    <article id="card" data-slot="card" data-variant="elevated">Card</article>
    <span id="badge" data-slot="badge">8</span>
    <button id="chip" data-slot="chip" data-variant="filter" aria-pressed="true">Filter</button>
    <div id="field" data-slot="text-field" data-variant="outlined">
      <div id="field-container" data-slot="text-field-container">
        <fieldset id="outline" data-slot="text-field-outline" aria-hidden="true">
          <legend id="notch" data-slot="text-field-notch">Name</legend>
        </fieldset>
        <label id="label" data-slot="text-field-label" for="field-input">Name</label>
        <input id="field-input" data-slot="text-field-input" placeholder="Your name">
      </div>
    </div>
    <div id="filled-field" data-slot="text-field" data-variant="filled">
      <span data-slot="text-field-indicator"></span>
      <input data-slot="text-field-input" aria-label="Notes">
    </div>
    <button id="switch" data-slot="switch" role="switch" aria-checked="true" aria-label="Wi-Fi">
      <span id="thumb" data-slot="switch-thumb"><span id="thumb-shape" data-slot="switch-thumb-shape"></span></span>
    </button>
    <div id="menu" data-slot="menu-content" data-surface="standard" role="menu">
      <div id="menu-first" data-slot="menu-item" role="menuitem">First</div>
      <div id="menu-middle" data-slot="menu-item" role="menuitem" data-highlighted>Middle</div>
      <div id="menu-last" data-slot="menu-item" role="menuitem">Last</div>
      <div id="menu-hidden" data-slot="menu-item" role="menuitem" hidden>Hidden</div>
    </div>
    <div id="grouped" data-slot="menu-content" data-surface="grouped" role="menu">
      <div id="menu-group" data-slot="menu-group" role="group">
        <div id="grouped-item" data-slot="menu-item" role="menuitemcheckbox" data-state="checked">Grouped</div>
      </div>
      <div data-slot="menu-group" role="group">
        <div data-slot="menu-item" role="menuitem">Other group</div>
      </div>
    </div>
    <div id="vibrant" data-slot="menu-content" data-surface="vibrant" role="menu">
      <div id="vibrant-item" data-slot="menu-item" role="menuitemcheckbox" data-selected>Checked</div>
    </div>
    <button id="select-trigger" data-slot="select-trigger" style="width: 224px" aria-haspopup="listbox">Choose</button>
    <div id="select" data-slot="select-content" role="listbox">
      <div data-slot="select-viewport">
        <div id="option" data-slot="select-item" role="option" aria-selected="true">An option</div>
      </div>
    </div>
    <section id="dialog" data-slot="dialog-content" role="dialog" aria-labelledby="dialog-title">
      <header data-slot="dialog-header">
        <h2 id="dialog-title" data-slot="dialog-title">Confirm</h2>
      </header>
    </section>
    <nav id="rail" data-slot="navigation-rail">
      <a data-slot="navigation-rail-item" data-active="true" href="#field">
        <span id="rail-mark" data-slot="navigation-rail-item-indicator"></span>
        <span data-slot="navigation-rail-item-label">Home</span>
      </a>
    </nav>
    <div id="loading" data-slot="loading-indicator" data-contained="true" role="progressbar" aria-label="Loading">
      <svg id="loading-shape" data-slot="loading-indicator-shape" viewBox="0 0 48 48"><path id="morph"></path></svg>
    </div>
  `)
  document.documentElement.classList.add(palette.theme)

  expect(style('filled').backgroundColor).toBe(palette.primary)
  expect(style('filled').color).toBe(palette.onPrimary)
  expect(style('filled').height).toBe('40px')
  expect(style('filled', '::after').minHeight).toBe('48px')
  expect(style('tonal').backgroundColor).toBe(palette.tonal)
  expect(style('tonal').textDecorationLine).toBe('none')
  expect(style('outlined').borderTop).toBe(`1px solid ${palette.outline}`)
  expect(style('outlined').backgroundColor).toBe('rgba(0, 0, 0, 0)')
  expect(style('text').color).toBe(palette.primary)
  expect(style('text').backgroundColor).toBe('rgba(0, 0, 0, 0)')
  expect(style('disabled').backgroundColor).toContain('/ 0.1)')
  expect(style('disabled').pointerEvents).toBe('none')
  expect(style('disabled', '::before').opacity).toBe('0')
  expect(style('square').height).toBe('96px')
  expect(style('square').borderTopLeftRadius).toBe('28px')

  expect(style('card').backgroundColor).toBe(palette.surfaceLow)
  expect(style('card').borderRadius).toBe('12px')
  expect(style('card').boxShadow).not.toBe('none')
  expect(style('badge').backgroundColor).toBe(palette.error)
  expect(style('badge').height).toBe('16px')
  expect(style('chip').backgroundColor).toBe(palette.tonal)
  expect(style('chip').height).toBe('32px')

  expect(style('field-container').minHeight).toBe('56px')
  expect(style('field-container').borderRadius).toBe('16px')
  expect(style('filled-field').backgroundColor).toBe(palette.surfaceContainer)
  expect(style('notch').display).toBe('none')
  expect(style('outline').borderTopColor).toBe(palette.outline)
  element('field-input').focus()
  expect(style('notch').display).toBe('none')
  expect(style('outline').borderTopWidth).toBe('1px')
  expect(style('field-container').outlineWidth).toBe('3px')
  expect(style('field-container').outlineColor).toBe(palette.primary)
  await expect.poll(() => style('label').fontSize).toBe('11px')
  expect(style('label')).toMatchObject({ lineHeight: '16px', letterSpacing: '0.5px', fontWeight: '500' })
  await expect.poll(() => style('label').top).toBe('8px')
  expect(style('outline').borderTopColor).toBe(palette.outline)
  expect(style('field-input').caretColor).toBe(palette.primary)
  element('field-input').setAttribute('aria-invalid', 'true')
  await expect.poll(() => style('outline').borderTopColor).toBe(palette.error)

  expect(style('switch').width).toBe('52px')
  expect(style('switch').backgroundColor).toBe(palette.primary)
  expect(style('thumb').translate).toBe('20px')
  expect(Number(style('thumb-shape').scale)).toBeCloseTo(6 / 7)
  expect(style('thumb-shape').backgroundColor).toBe(palette.onPrimary)
  element('switch').dir = 'rtl'
  await expect.poll(() => style('thumb').translate).toBe('-20px')

  expect(style('menu').backgroundColor).toBe(palette.surfaceLow)
  expect(style('menu').borderRadius).toBe('16px')
  expect(style('menu').padding).toBe('2px 4px')
  expect(style('menu').rowGap).toBe('2px')
  expect(style('menu-first')).toMatchObject({
    minHeight: '44px', fontSize: '14px', lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '500',
  })
  expect(style('menu').boxShadow).toContain('0px 4px 8px 3px')
  expect(style('menu-first').borderTopLeftRadius).toBe('12px')
  expect(style('menu-middle').borderRadius).toBe('4px')
  expect(style('menu-middle', '::before').opacity).toBe('0.08')
  expect(style('menu-last').borderBottomRightRadius).toBe('12px')
  expect(style('menu-hidden').display).toBe('none')
  expect(style('grouped').backgroundColor).toBe('rgba(0, 0, 0, 0)')
  expect(style('menu-group').padding).toBe('2px 4px')
  expect(style('menu-group').boxShadow).toContain('0px 4px 8px 3px')
  expect(style('menu-group').borderTopLeftRadius).toBe('16px')
  expect(style('menu-group').borderBottomLeftRadius).toBe('8px')
  expect(style('grouped-item').backgroundColor).toBe(palette.tertiaryContainer)
  expect(style('vibrant').backgroundColor).toBe(palette.tertiaryContainer)
  expect(style('vibrant-item').backgroundColor).toBe(palette.tertiary)

  const detach = syncTriggerWidth(element('select-trigger'), element('select'))
  try {
    expect(style('select').minWidth).toBe('224px')
    expect(style('option').backgroundColor).toBe(palette.tertiaryContainer)
    element('select-trigger').style.width = '255px'
    await expect.poll(() => style('select').minWidth).toBe('255px')
  } finally {
    detach()
  }

  expect(style('dialog').backgroundColor).toBe(palette.surfaceHigh)
  expect(style('dialog').borderRadius).toBe('28px')
  expect(style('dialog-title').fontSize).toBe('24px')
  expect(style('dialog').boxShadow).not.toBe('none')
  expect(style('rail').backgroundColor).toBe(palette.surface)
  expect(style('rail').width).toBe('96px')
  expect(style('rail-mark').backgroundColor).toBe(palette.tonal)

  expect(style('loading').backgroundColor).toBe(palette.primaryContainer)
  expect(style('loading').width).toBe('48px')
  expect(style('loading-shape').width).toBe('36px')
  expect(style('loading-shape').animationDuration).toBe('4.8s')
  expect(style('morph').animationDuration).toBe('2.4s')
  expect(style('morph').d).toContain('path(')
  element('loading').setAttribute('data-offscreen', '')
  expect(style('loading-shape').animationPlayState).toBe('paused')
  expect(style('morph').animationPlayState).toBe('paused')
})

it.each([
  { side: 'top', state: 'data-open', edge: '100% 0% 0%', axis: 'y', direction: -1 },
  { side: 'bottom', state: 'data-state="open"', edge: '0% 0% 100%', axis: 'y', direction: 1 },
  { side: 'left', state: 'data-open', edge: '0% 0% 0% 100%', axis: 'x', direction: -1 },
  { side: 'right', state: 'data-state="open"', edge: '0% 100% 0% 0%', axis: 'x', direction: 1 },
] as const)('reveals the surface from $side while the contents slide the other way', ({ side, state, edge, axis, direction }) => {
  mount(`
    <div id="menu" data-menu-shadow data-slot="menu-content" ${state} popover="manual" data-starting-style>
      <div id="reveal" data-menu-reveal>
        <div id="surface" data-menu-surface><div id="row" data-slot="menu-item" role="menuitem">Action</div></div>
      </div>
    </div>
  `)
  const host = element('menu')
  host.showPopover()
  expect(style('reveal').clipPath).toBe('inset(0% 0% 100% round 16px)')
  host.dataset.side = side
  expect(style('menu').opacity).toBe('0')
  expect(style('menu').clipPath).toBe('none')
  expect(style('reveal').clipPath).toBe(`inset(${edge} round 16px)`)
  expect(style('menu').boxShadow).toBe('none')
  const shadow = () => getComputedStyle(host, '::before')
  const shadowInset = () => Number.parseFloat(shadow().getPropertyValue(side))
  const rowPosition = () => element('row').getBoundingClientRect()[axis] - element('reveal').getBoundingClientRect()[axis]
  const startingPosition = rowPosition()
  const collapsed = shadowInset()
  expect(shadow().boxShadow).toContain('0px 4px 8px 3px')
  expect(collapsed).toBeGreaterThan(0)
  host.removeAttribute('data-starting-style')
  const [reveal] = element('reveal').getAnimations()
  reveal.currentTime = 110
  const contentMotion = () => element('surface').getAnimations().find(animation =>
    animation instanceof CSSTransition && animation.transitionProperty === 'translate',
  )
  const entry = contentMotion()
  if (!entry) throw new Error('Expected content to slide against the opening reveal')
  entry.currentTime = 110
  const middlePosition = rowPosition()
  const menuBox = host.getBoundingClientRect()
  const paintBox = element('reveal').getBoundingClientRect()
  expect(style('reveal').backgroundColor).toBe('rgb(247, 242, 250)')
  expect([paintBox.left, paintBox.top, paintBox.right, paintBox.bottom]).toEqual([
    menuBox.left, menuBox.top, menuBox.right, menuBox.bottom,
  ])
  const shadowMotion = () => host.getAnimations({ subtree: true }).find(animation =>
    animation instanceof CSSTransition && animation.transitionProperty === side,
  )
  const entryShadow = shadowMotion()
  if (!entryShadow) throw new Error('Expected the shadow to follow the opening surface')
  entryShadow.currentTime = 110
  expect(style('reveal').clipPath).not.toBe(`inset(${edge} round 16px)`)
  expect(shadowInset()).toBeGreaterThan(0)
  expect(shadowInset()).toBeLessThan(collapsed)
  for (const animation of host.getAnimations({ subtree: true })) animation.finish()
  expect(shadowInset()).toBe(0)
  const restingPosition = rowPosition()
  expect((startingPosition - restingPosition) * direction).toBeCloseTo(40)
  expect((middlePosition - restingPosition) * direction).toBeGreaterThan(0)
  expect((middlePosition - restingPosition) * direction).toBeLessThan(40)

  if (host.hasAttribute('data-open')) host.setAttribute('data-ending-style', '')
  else host.dataset.state = 'closed'
  expect(style('menu').pointerEvents).toBe('none')
  expect(host.getAnimations({ subtree: true }).every(animation => animation.playState !== 'paused')).toBe(true)
  const exitShadow = shadowMotion()
  if (!exitShadow) throw new Error('Expected the shadow to follow the closing surface')
  exitShadow.currentTime = 75
  const rowExit = contentMotion()
  if (!rowExit) throw new Error('Expected content to slide against the closing reveal')
  rowExit.currentTime = 75
  expect((rowPosition() - restingPosition) * direction).toBeGreaterThan(0)
  expect((rowPosition() - restingPosition) * direction).toBeLessThan(4)
  rowExit.finish()
  expect((rowPosition() - restingPosition) * direction).toBeCloseTo(4)
  expect(shadowInset()).toBeGreaterThan(0)
  expect(shadowInset()).toBeLessThan(collapsed)
  const exit = host.getAnimations().find(animation => animation instanceof CSSTransition && animation.transitionProperty === 'visibility')
  if (!exit) throw new Error('Expected closing to keep the popup visible through its fade')
  exit.currentTime = 99
  expect(style('menu').visibility).toBe('visible')
  exit.currentTime = 100
  expect(style('menu').visibility).toBe('hidden')
})

it.each([
  { entry: 'base.css', css: base, slot: 'demo-content', padding: '0px' },
  { entry: 'menus.css', css: menus, slot: 'popover-content', padding: '16px' },
  { entry: 'containment.css', css: containment, slot: 'dialog-overlay', padding: '0px' },
  { entry: 'pickers.css', css: pickers, slot: 'date-picker-surface', padding: '12px' },
])('resets native popovers in $entry and keeps component padding', ({ css, slot, padding }) => {
  mount(`
    <div id="styled" data-slot="${slot}" popover="manual">Styled content</div>
    <div id="native" popover="manual">Native content</div>
  `, css)
  element('styled').showPopover()
  element('native').showPopover()
  expect(style('native').overflow).toBe('auto')
  expect(style('styled').overflow).toBe('visible')
  expect(style('styled').padding).toBe(padding)
  expect(style('styled').borderWidth).toBe('0px')
  expect(style('styled').margin).toBe('0px')
})

it('fades a standalone modal scrim in and out with semantic state attributes', async () => {
  mount('<div id="scrim" data-slot="dialog-overlay" data-state="open"></div>')
  const opacity = () => Number(style('scrim').opacity)
  expect(opacity()).toBe(0)
  await expect.poll(opacity, { interval: 16 }).toBeGreaterThan(0.15)

  const opening = opacity()
  element('scrim').dataset.state = 'closed'
  expect(Math.abs(opacity() - opening)).toBeLessThan(0.12)
  expect(style('scrim').pointerEvents).toBe('none')
  await expect.poll(opacity).toBe(0)
})

it('keeps a plain outlined field transparent inside a filled card', () => {
  mount(`
    <article data-slot="card" data-variant="filled">
      <div id="outlined" data-slot="text-field" data-variant="outlined">
        <fieldset data-slot="text-field-outline" aria-hidden="true"><legend>Title</legend></fieldset>
        <label data-slot="text-field-label" for="title">Title</label>
        <input id="title" data-slot="text-field-input">
      </div>
    </article>
  `)

  expect(style('outlined').backgroundColor).toBe('rgba(0, 0, 0, 0)')
})

it('keeps an empty outlined field legend hidden on focus and with a value', async () => {
  mount(`
    <div data-slot="text-field" data-variant="outlined">
      <div data-slot="text-field-container">
        <fieldset id="outline" data-slot="text-field-outline" aria-hidden="true"><legend id="notch"></legend></fieldset>
        <input aria-label="Title" data-slot="text-field-input" placeholder="Your title">
      </div>
    </div>
    <button>Outside</button>
  `)
  const title = page.getByRole('textbox', { name: 'Title' })
  const expectClosedNotch = () => {
    expect(style('notch').display).toBe('none')
    expect(element('notch').getBoundingClientRect().width).toBe(0)
  }

  await title.click()
  expect(style('outline').borderTopWidth).toBe('1px')
  expectClosedNotch()

  await title.fill('Atlas')
  await page.getByRole('button', { name: 'Outside' }).click()
  await expect.element(title).toHaveValue('Atlas')
  expect(style('outline').borderTopWidth).toBe('1px')
  expectClosedNotch()
})

it('distinguishes pointer text entry from keyboard focus and keeps the ring inside the field', async () => {
  installEditableFocus(document)
  mount(`
    <button id="before">Before</button>
    <div data-slot="text-field" style="width:220px">
      <div id="editor-container" data-slot="text-field-container">
        <label data-slot="text-field-label" for="editor">Name</label>
        <div data-slot="text-field-content"><input id="editor" data-slot="text-field-input" placeholder=" "></div>
      </div>
      <div data-slot="text-field-supporting-row">
        <span id="field-support" data-slot="text-field-supporting">A long helper line with a long-unbroken-description-that-wraps</span>
        <span id="field-count" data-slot="text-field-counter">0/80</span>
      </div>
    </div>
    <div id="search-root" data-slot="search-bar">
      <div id="search-container" data-slot="search-bar-container">
        <input id="search-input" aria-label="Search" data-slot="search-bar-input" type="search" value="Query">
        <button id="search-clear" data-slot="search-bar-clear" aria-label="Clear search">Clear</button>
      </div>
    </div>
    <div id="combo" data-slot="combobox-anchor" data-variant="outlined">
      <fieldset data-slot="combobox-outline" aria-hidden="true"></fieldset>
      <input id="combo-input" role="combobox" aria-label="Choose" aria-expanded="false" data-slot="combobox-input">
    </div>
  `)
  const input = page.getByRole('textbox', { name: 'Name' })
  await page.getByText('Name', { exact: true }).click()
  await expect.element(input).toHaveFocus()
  expect(element('editor').matches(':focus-visible')).toBe(true)
  expect(element('editor').hasAttribute('data-m3-pointer-focused')).toBe(true)
  expect(style('editor-container').outlineStyle).toBe('none')
  await userEvent.keyboard('Atlas')
  expect(style('editor-container').outlineStyle).toBe('none')

  await page.getByRole('button', { name: 'Before' }).click()
  await userEvent.tab()
  await expect.element(input).toHaveFocus()
  expect(element('editor').hasAttribute('data-m3-pointer-focused')).toBe(false)
  expect(style('editor-container').outlineWidth).toBe('3px')
  expect(style('editor-container').outlineOffset).toBe('-3px')

  const field = element('editor-container').getBoundingClientRect()
  const support = element('field-support').getBoundingClientRect()
  const counter = element('field-count').getBoundingClientRect()
  expect(support.top - field.bottom).toBe(2)
  expect(support.left - field.left).toBe(16)
  expect(field.right - counter.right).toBe(16)
  expect(style('field-support').lineHeight).toBe('16px')
  expect(style('field-count').lineHeight).toBe('16px')
  expect(support.height).toBeGreaterThan(16)
  expect(counter.left - support.right).toBeGreaterThanOrEqual(16)

  await userEvent.tab()
  expect(style('editor-container').outlineStyle).toBe('none')
  expect(style('search-root').outlineStyle).toBe('none')
  expect(style('search-container').outlineWidth).toBe('3px')
  await userEvent.tab()
  expect(style('search-container').outlineStyle).toBe('none')
  expect(style('search-clear').outlineWidth).toBe('3px')
  await userEvent.tab()
  expect(style('combo').outlineWidth).toBe('3px')
  element('combo-input').setAttribute('aria-expanded', 'true')
  element('combo-input').setAttribute('aria-activedescendant', 'option')
  expect(style('combo').outlineStyle).toBe('none')

  await page.getByRole('button', { name: 'Before' }).click()
  element('editor').focus()
  expect(element('editor').hasAttribute('data-m3-pointer-focused')).toBe(false)
  expect(style('editor-container').outlineWidth).toBe('3px')
})

it('focuses editable fields through passive chrome without intercepting their actions', async () => {
  installEditableFocus(document)
  mount(`
    <div data-slot="text-field" style="width:280px">
      <div id="field-surface" data-testid="field-surface" data-slot="text-field-container">
        <label data-slot="text-field-label" for="field-editor">Name</label>
        <span data-slot="text-field-leading" aria-hidden="true">Icon</span>
        <div data-slot="text-field-content"><input id="field-editor" data-slot="text-field-input" placeholder=" "></div>
        <span data-slot="text-field-trailing"><button id="field-action" type="button">Action</button></span>
      </div>
    </div>
  `)
  const input = page.getByRole('textbox', { name: 'Name' })
  let actions = 0
  let blurs = 0
  element('field-action').addEventListener('click', () => { actions += 1 })
  element('field-editor').addEventListener('blur', () => { blurs += 1 })

  await page.getByTestId('field-surface').click({ position: { x: 6, y: 28 } })
  await expect.element(input).toHaveFocus()
  expect(style('field-surface').outlineStyle).toBe('none')
  await page.getByTestId('field-surface').click({ position: { x: 6, y: 28 } })
  await expect.element(input).toHaveFocus()
  expect(blurs).toBe(0)

  await page.getByRole('button', { name: 'Action' }).click()
  await expect.element(page.getByRole('button', { name: 'Action' })).toHaveFocus()
  expect(actions).toBe(1)
  expect(blurs).toBe(1)
  expect(style('field-surface').outlineStyle).toBe('none')

  await page.getByText('Icon', { exact: true }).click()
  await expect.element(input).toHaveFocus()
  expect(style('field-surface').outlineStyle).toBe('none')
})

it('disables overlay motion and loading morphs when reduced motion is enabled', async () => {
  await commands.setReducedMotion(true)

  try {
    mount(`
      <div id="menu" data-slot="menu-content" data-menu-shadow data-open data-starting-style>
        <div data-menu-reveal><div id="surface" data-menu-surface><div data-slot="menu-item">Menu</div></div></div>
      </div>
      <div id="loading" data-slot="loading-indicator" role="progressbar" aria-label="Loading">
        <svg id="shape" data-slot="loading-indicator-shape"><path id="path"></path></svg>
      </div>
    `)
    expect(style('menu').animationName).toBe('none')
    expect(style('surface').translate).toBe('none')
    expect(style('shape').animationName).toBe('none')
    expect(style('path').animationName).toBe('none')
    expect(style('menu').visibility).toBe('visible')
    element('menu').setAttribute('data-ending-style', '')
    expect(style('surface').translate).toBe('none')
    expect(style('menu').visibility).toBe('hidden')
    expect(style('menu').pointerEvents).toBe('none')
  } finally {
    await commands.setReducedMotion(false)
  }
})

it('preserves authored action styling when a behavior adapter writes its own part', async () => {
  mount(`
    <button id="label" data-slot="button" data-m3-action="button" data-variant="outlined">Details</button>
    <button id="icon" data-slot="icon-button" data-m3-action="icon-button" data-variant="outlined">+</button>
    <button id="fab" data-slot="fab" data-m3-action="fab" data-size="sm">+</button>
    <button id="dismiss" data-slot="sheet-close" data-m3-action="sheet-close">Close</button>
    <button id="clear" data-slot="combobox-cancel" data-m3-action="combobox-cancel">×</button>
    <button id="next-month" data-slot="date-picker-next" data-m3-action="date-picker-next">›</button>
    <button id="day" data-slot="date-picker-cell" data-m3-action="date-picker-cell">12</button>
    <div data-slot="split-button" data-variant="filled">
      <button id="split-start" data-slot="split-button-leading" data-m3-action="split-button-leading">Print</button>
      <button id="split-end" data-slot="split-button-trailing" data-m3-action="split-button-trailing">+</button>
    </div>
  `)

  expect(style('label').paddingInline).toBe('16px')
  expect(style('icon').width).toBe('40px')
  expect(style('fab').width).toBe('56px')
  expect(style('dismiss').position).toBe('absolute')
  expect(style('clear').width).toBe('32px')
  expect(style('next-month').width).toBe('40px')
  expect(style('day').height).toBe('40px')

  function paint(id: string) {
    const css = style(id)
    return [css.width, css.height, css.padding, css.border, css.borderRadius, css.backgroundColor, css.position]
  }

  for (const [id, part] of [
    ['label', 'dialog-close'], ['icon', 'button'], ['fab', 'dialog-trigger'],
    ['dismiss', 'dialog-close'], ['split-start', 'button'], ['split-end', 'menu-trigger'],
    ['clear', 'combobox-clear'], ['next-month', 'calendar-next'], ['day', 'calendar-day'],
  ]) {
    const authored = paint(id)
    element(id).dataset.slot = part
    expect(paint(id), id).toEqual(authored)
  }

  installRipple(document)
  await page.getByRole('button', { name: 'Details' }).click()
  expect(element('label').querySelector('[data-slot="ripple"]')).not.toBeNull()
})

it('morphs actions on press and keeps connected segments flush at their assigned size', async () => {
  mount(`
    <button id="toggle" data-slot="button" data-size="md" data-shape="square" data-tone="error" aria-pressed="false">Toggle</button>
    <div role="group" data-slot="button-group" data-variant="connected" data-size="xs">
      <button id="group-first" data-slot="button-group-item">First</button>
      <button id="group-last" data-slot="button-group-item">Last</button>
    </div>
    <div data-slot="split-button" data-size="xs">
      <button id="leading" data-slot="split-button-leading">Save</button>
      <button id="trailing" data-slot="split-button-trailing" aria-label="More"></button>
    </div>
  `)

  expect(style('toggle').borderRadius).toBe('16px')
  expect(style('toggle').backgroundColor).toBe('rgb(243, 237, 247)')
  await page.getByRole('button', { name: 'Toggle' }).hover()
  await commands.actionPointer('down')
  try {
    await expect.poll(() => style('toggle').borderRadius).toBe('12px')
  } finally {
    await commands.actionPointer('up')
  }
  element('toggle').setAttribute('aria-pressed', 'true')
  await expect.poll(() => style('toggle').borderRadius).toBe('28px')
  expect(style('toggle').backgroundColor).toBe('rgb(179, 38, 30)')

  expect(style('group-first').height).toBe('32px')
  expect(style('group-first').borderRadius).toBe('16px 4px 4px 16px')
  await page.getByRole('button', { name: 'First' }).hover()
  await commands.actionPointer('down')
  try {
    await expect.poll(() => style('group-first').borderTopRightRadius).toBe('8px')
    expect(style('group-first').paddingInline).toBe('12px')
  } finally {
    await commands.actionPointer('up')
  }
  expect(style('leading').height).toBe('32px')
  expect(style('trailing').width).toBe('32px')
})

it('keeps the startup logo at its intrinsic size in a full-viewport grid', () => {
  mount(`
    <div id="startup" style="position: fixed; inset: 0; display: grid; place-items: center">
      <svg id="startup-logo" data-slot="loading-indicator-shape" width="48" height="48" viewBox="0 0 48 48"></svg>
    </div>
  `)

  const grid = element('startup').getBoundingClientRect()
  expect(grid.width).toBe(window.innerWidth)
  expect(grid.height).toBe(window.innerHeight)
  expect(style('startup-logo').width).toBe('48px')
  expect(style('startup-logo').height).toBe('48px')
})

it('fits progress, chip, and slider parts to the component that owns their size', () => {
  mount(`
    <div style="position: relative; display: grid; grid-template-rows: repeat(3, 80px); place-items: start; width: 240px; height: 240px">
      <svg id="wave" data-slot="linear-progress-wave" width="24" height="10" viewBox="0 0 24 10"></svg>
      <button id="remove" data-slot="chip-remove" style="line-height: 20px">Remove</button>
      <svg id="range" data-slot="slider-range" width="40" height="8" viewBox="0 0 40 8"></svg>
    </div>
    <div data-slot="linear-progress" data-wavy style="width: 200px; --m3-progress-width: 50%">
      <div data-slot="linear-progress-indicator">
        <svg id="nested-wave" data-slot="linear-progress-wave" viewBox="0 0 24 10"></svg>
      </div>
    </div>
    <div data-slot="chip-field">
      <button data-slot="chip">Name</button>
      <button id="nested-remove" data-slot="chip-remove" style="line-height: 20px">Remove</button>
    </div>
    <div data-slot="slider-track">
      <div id="nested-range" data-slot="slider-range" style="width: 50%"></div>
    </div>
  `)

  expect.soft(style('wave')).toMatchObject({ width: '24px', height: '10px' })
  expect.soft(style('remove').height).toBe('20px')
  expect.soft(style('range').height).toBe('8px')
  expect(style('nested-wave')).toMatchObject({ width: '124px', height: '10px' })
  expect(style('nested-remove').height).toBe('30px')
  expect(style('nested-range').height).toBe('16px')
})

function rippleOrigin(host: HTMLElement) {
  const ripple = host.querySelector('[data-slot="ripple"]')
  if (!ripple) throw new Error('Expected a ripple')
  const growth = ripple.getAnimations().find(animation => animation.effect?.getTiming().duration === 450)
  if (!growth) throw new Error('Expected a growth animation')
  growth.pause()
  growth.currentTime = 0

  const paint = getComputedStyle(ripple)
  const [left = 0, top = 0] = paint.backgroundPosition.split(' ').map(parseFloat)
  const [width = 0, height = 0] = paint.backgroundSize.split(' ').map(parseFloat)
  growth.play()
  return { x: left + width / 2, y: top + height / 2 }
}

it('starts one ripple at the pointer and removes it after release outside', async () => {
  mount(`
    <button id="press" data-slot="button" data-disabled="false">Press</button>
    <button id="outside" style="margin-left: 80px">Outside</button>
  `)
  installRipple(document)
  installRipple(document)

  const host = element('press')
  let clicks = 0
  host.addEventListener('click', () => { clicks++ })
  await page.getByRole('button', { name: 'Press' }).hover({ position: { x: 20, y: 12 } })
  await commands.actionPointer('down')
  try {
    const ripples = host.querySelectorAll(':scope > [data-slot="ripple"][aria-hidden="true"]')
    expect(ripples).toHaveLength(1)
    const origin = rippleOrigin(host)
    expect(origin.x).toBeCloseTo(20, 0)
    expect(origin.y).toBeCloseTo(12, 0)
    await page.getByRole('button', { name: 'Outside' }).hover()
  } finally {
    await commands.actionPointer('up')
  }
  expect(clicks).toBe(0)
  expect(host.querySelector('[data-slot="ripple"]')).not.toBeNull()
  await expect.poll(() => host.querySelector('[data-slot="ripple"]')).toBeNull()
})

it('keeps the pressed option under the pointer at the bottom of a scrolling menu', async () => {
  mount(`
    <div id="menu" data-slot="select-content" data-menu-shadow data-side="bottom" data-open data-starting-style popover="manual">
      <div data-menu-reveal>
        <div id="list" data-slot="select-viewport" data-menu-surface role="listbox" style="max-height: 240px">
          ${Array.from({ length: 20 }, (_, index) => `
            <div id="option-${index}" data-slot="select-item" role="option" tabindex="-1">Option ${index}</div>
          `).join('')}
        </div>
      </div>
    </div>
  `)
  installRipple(document)
  const menu = element('menu')
  const list = element('list')
  const option = element('option-17')
  menu.showPopover()
  menu.getBoundingClientRect()
  menu.removeAttribute('data-starting-style')
  await Promise.all(menu.getAnimations({ subtree: true }).map(animation => animation.finished))

  list.scrollTop = list.scrollHeight
  await page.getByRole('option', { name: 'Option 17', exact: true }).hover()
  const originalScroll = list.scrollTop
  let selected = false
  option.addEventListener('click', () => { selected = true })
  await commands.actionPointer('down')
  try {
    expect(option.querySelector('[data-slot="ripple"]')).not.toBeNull()
    expect(list.scrollTop).toBe(originalScroll)
  } finally {
    await commands.actionPointer('up')
  }
  expect(selected).toBe(true)
})

it('starts a centered keyboard ripple and retains the focus-visible state layer', async () => {
  mount('<button id="press" data-slot="button">Press</button>')
  installRipple(document)
  const host = element('press')

  await userEvent.tab()
  await expect.element(page.getByRole('button', { name: 'Press' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  const origin = rippleOrigin(host)
  expect(origin.x).toBeCloseTo(host.getBoundingClientRect().width / 2)
  expect(origin.y).toBeCloseTo(host.getBoundingClientRect().height / 2)
  await expect.poll(() => style('press', '::before').opacity).toBe('0.1')
  await expect.poll(() => host.querySelector('[data-slot="ripple"]')).toBeNull()
})

it.each(['disabled', 'aria-disabled="true"', 'data-disabled', 'data-ripple="off"'])(
  'skips a host with %s',
  attribute => {
    mount(`<button id="blocked" data-slot="button" ${attribute}>Blocked</button>`)
    installRipple(document)
    const host = element('blocked')
    host.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, isPrimary: true, pointerType: 'mouse' }))
    host.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, isPrimary: true, pointerType: 'mouse' }))
    host.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }))
    expect(host.querySelector('[data-slot="ripple"]')).toBeNull()
  },
)

it('cancels a touch press when Chromium scrolls', async () => {
  mount(`
    <div id="scroll" style="height: 240px; overflow: auto">
      <div style="height: 960px; padding-top: 140px">
        <button id="press" data-slot="button">Press</button>
      </div>
    </div>
  `)
  installRipple(document)
  let ripples = 0
  const observer = new MutationObserver(records => {
    for (const record of records) {
      ripples += Array.from(record.addedNodes).filter(node => node instanceof Element && node.matches('[data-slot="ripple"]')).length
    }
  })
  observer.observe(element('press'), { childList: true })
  try {
    await commands.swipeUp('#press')
    await expect.poll(() => element('scroll').scrollTop).toBeGreaterThan(0)
    await new Promise(resolve => setTimeout(resolve, 200))
    expect(ripples).toBe(0)
  } finally {
    observer.disconnect()
  }
})

it('shows the pressed color without growth when reduced motion is requested', async () => {
  await commands.setReducedMotion(true)
  try {
    mount('<button id="press" data-slot="button" data-variant="filled">Press</button>')
    installRipple(document)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const ripple = element('press').querySelector('[data-slot="ripple"]')
    if (!ripple) throw new Error('Expected a ripple')
    const paint = getComputedStyle(ripple)
    expect(paint.opacity).toBe('0.1')
    expect(paint.backgroundImage).toBe('none')
    expect(paint.backgroundColor).toBe('rgb(255, 255, 255)')
    expect(ripple.getAnimations()).toHaveLength(1)
  } finally {
    await commands.setReducedMotion(false)
  }
})

it('shows one appropriately placed keyboard focus ring while retaining selected picker styling', async () => {
  mount(`
    <button id="action" data-slot="button">Action</button>
    <button id="toolbar-button" data-slot="toolbar-button">Toolbar</button>
    <div data-slot="tabs-list"><button id="tab" data-slot="tabs-trigger">Tab</button></div>
    <button id="list-item" data-slot="list-item">List item</button>
    <div data-slot="menu-content" id="menu" data-modality="pointer">
      <button id="menu-item" data-slot="menu-item">Menu item</button>
      <div id="virtual-option" data-slot="select-item" role="option" data-highlighted>Option</div>
    </div>
    <button id="hour" data-slot="time-picker-hour" aria-pressed="true">10</button>
    <button id="period" data-slot="time-picker-period" aria-pressed="true">PM</button>
    <input id="numeric" data-slot="time-picker-hour-input" inputmode="numeric">
  `)

  const ring = (id: string, offset: string) => {
    expect(document.activeElement).toBe(element(id))
    expect(style(id).outlineStyle).toBe('solid')
    expect(style(id).outlineWidth).toBe('3px')
    expect(style(id).outlineOffset).toBe(offset)
    expect(style(id).outlineColor).toBe('rgb(98, 91, 113)')
  }

  await userEvent.tab()
  ring('action', '2px')
  await userEvent.tab()
  ring('toolbar-button', '2px')
  await userEvent.tab()
  ring('tab', '-3px')
  await userEvent.tab()
  ring('list-item', '-3px')
  expect(style('virtual-option').outlineStyle).toBe('none')
  await userEvent.tab()
  ring('menu-item', '-3px')
  await userEvent.tab()
  ring('hour', '2px')
  expect(style('hour').boxShadow).toContain('2px')
  await userEvent.tab()
  ring('period', '2px')
  expect(style('period').boxShadow).toBe('none')
  await userEvent.tab()
  ring('numeric', '2px')
  element('numeric').setAttribute('data-m3-pointer-focused', '')
  expect(style('numeric').outlineStyle).toBe('none')

  element('menu').setAttribute('data-modality', 'keyboard')
  expect(style('virtual-option').outlineWidth).toBe('3px')
  expect(style('virtual-option').outlineOffset).toBe('-3px')
  expect(style('virtual-option').outlineStyle).toBe('solid')
  element('menu').style.setProperty('--md-focus-ring-width', '4px')
  element('menu').style.setProperty('--md-focus-ring-color', '#123456')
  expect(style('virtual-option').outlineWidth).toBe('4px')
  expect(style('virtual-option').outlineOffset).toBe('-4px')
  expect(style('virtual-option').outlineColor).toBe('rgb(18, 52, 86)')
  element('menu').setAttribute('data-modality', 'pointer')
  expect(style('virtual-option').outlineStyle).toBe('none')
})
