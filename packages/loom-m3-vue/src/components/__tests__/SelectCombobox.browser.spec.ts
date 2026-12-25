import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, ref } from 'vue'
import { Combobox, ComboboxAnchor, ComboboxCancel, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxTrigger } from '../combobox'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger } from '../select'
import { mount } from './mount'

it('selects by keyboard, preserves the label and error description, and matches the trigger width as it resizes', async () => {
  const choice = ref('us')
  const width = ref(300)
  const motionStates: string[] = []
  const choices: string[] = []
  mount(() => h('div', { style: { width: `${width.value}px` } }, [
    h(Select, {
      modelValue: choice.value,
      'onUpdate:modelValue': value => { choice.value = value },
    }, () => [
      h(SelectTrigger, { label: 'Country', errorText: 'Select a shipping country' }, {
        'trailing-icon': () => h('span', '⇩'),
      }),
      h(SelectContent, {
        matchWidth: true,
        onTransitionstart: (event: TransitionEvent) => {
          const target = event.currentTarget
          if (target instanceof HTMLElement && target === event.target && event.propertyName === 'opacity') {
            motionStates.push(target.hasAttribute('data-open') ? 'open' : 'closed')
          }
        },
      }, () => h(SelectGroup, () => [
        h(SelectLabel, () => 'North America'),
        h(SelectItem, { value: 'us' }, () => 'United States'),
        h(SelectItem, { value: 'mx', disabled: true }, () => 'Mexico'),
        h(SelectItem, {
          value: 'ca',
          onSelect: event => { choices.push(event.detail.value ?? '') },
        }, { default: () => 'Canada', indicator: () => h('span', '✓') }),
      ])),
    ]),
  ]))

  const trigger = page.getByRole('combobox', { name: 'Country' })
  await expect.element(trigger).toHaveTextContent('United States')
  await expect.element(trigger).toHaveAttribute('aria-invalid', 'true')
  await expect.element(trigger).toHaveAccessibleDescription('Select a shipping country')
  await userEvent.tab()
  const container = page.elementLocator(document.body).locator('[data-slot="select-trigger-container"]')
  await expect.element(trigger).toHaveFocus()
  await expect.element(container).toHaveStyle({ outlineWidth: '3px', outlineOffset: '-3px', outlineColor: 'rgb(103, 80, 164)' })
  await userEvent.keyboard('{ArrowDown}')
  const floating = page.getByRole('listbox')
  await expect.element(floating).toBeVisible()
  const outline = trigger.element().parentElement?.querySelector('[data-slot="select-outline"]')
  await expect.poll(() => outline && getComputedStyle(outline).borderTopWidth).toBe('1px')
  await expect.poll(() => getComputedStyle(floating.element()).getPropertyValue('--m3-trigger-width')).toBe('300px')
  expect(floating.element().getBoundingClientRect().width).toBe(300)
  width.value = 337
  await expect.poll(() => getComputedStyle(floating.element()).getPropertyValue('--m3-trigger-width')).toBe('337px')
  expect(floating.element().getBoundingClientRect().width).toBe(337)
  await expect.poll(() => motionStates).toContain('open')
  await userEvent.keyboard('{End}{Enter}')
  await expect.element(trigger).toHaveTextContent('Canada')
  expect(choice.value).toBe('ca')
  expect(choices).toEqual(['ca'])
  await expect.element(trigger).toHaveFocus()
  await expect.poll(() => motionStates).toContain('closed')
})

it('toggles multiple Select values and lets the select event prevent a choice', async () => {
  const choices = ref(['a'])
  mount(() => h(Select<true>, {
    multiple: true,
    modelValue: choices.value,
    'onUpdate:modelValue': value => { choices.value = value },
  }, () => [
    h(SelectTrigger, { label: 'Letters', placeholder: 'Pick letters' }),
    h(SelectContent, () => [
      h(SelectItem, { value: 'a' }, () => 'Alpha'),
      h(SelectItem, { value: 'b' }, () => 'Beta'),
      h(SelectItem, { value: 'c', onSelect: event => event.preventDefault() }, () => 'Gamma'),
    ]),
  ]))

  await page.getByRole('combobox', { name: 'Letters' }).click()
  const alpha = page.getByRole('option', { name: 'Alpha' })
  const beta = page.getByRole('option', { name: 'Beta' })
  const gamma = page.getByRole('option', { name: 'Gamma' })
  await expect.element(alpha).toHaveAttribute('aria-selected', 'true')
  const indicator = alpha.locator('[data-slot="select-item-indicator"]')
  await expect.element(indicator).toBeVisible()
  expect(indicator.element().nextElementSibling?.getAttribute('data-slot')).toBe('select-item-text')
  await expect.element(beta.locator('[data-slot="select-item-indicator"]')).not.toBeInTheDocument()
  await beta.click()
  await expect.element(beta).toHaveAttribute('aria-selected', 'true')
  await gamma.click()
  await expect.element(gamma).toHaveAttribute('aria-selected', 'false')
  await alpha.click()
  await expect.element(alpha).toHaveAttribute('aria-selected', 'false')
  expect(choices.value).toEqual(['b'])
})

it('keeps the selected value and icon below the floated label in a filled Select', async () => {
  mount(() => h(Select, { defaultValue: 'weekly' }, () => [
    h(SelectTrigger, { variant: 'filled', label: 'Frequency', supportingText: 'Choose a frequency.' }),
    h(SelectContent, () => h(SelectItem, { value: 'weekly' }, () => 'Weekly')),
  ]))

  const trigger = page.getByRole('combobox', { name: 'Frequency' })
  const label = page.getByText('Frequency', { exact: true }).element()
  const value = trigger.getByText('Weekly', { exact: true }).element()
  const icon = trigger.locator('svg').element()
  expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(value.getBoundingClientRect().top)
  expect(value.getBoundingClientRect().top).toBe(icon.getBoundingClientRect().top)
  expect(icon.querySelector('path')?.getAttribute('d')).toBe('M480-360 280-560h400L480-360Z')
  await expect.element(page.elementLocator(document.body).locator('[data-slot="select-trigger-container"]')).toHaveStyle({ backgroundColor: 'rgb(243, 237, 247)', borderRadius: '16px' })
  await expect.element(page.elementLocator(document.body).locator('[data-slot="select-indicator"]')).not.toBeVisible()
  await expect.element(page.getByText('Choose a frequency.')).toHaveStyle({
    backgroundColor: 'rgba(0, 0, 0, 0)', padding: '2px 16px 0px', fontSize: '11px', fontWeight: '500',
  })
})

it('filters Combobox options, applies a keyboard choice, and anchors the popup to the full field', async () => {
  const value = ref<string | null>(null)
  const query = ref('')
  const selected: string[] = []
  mount(() => h('div', { style: { width: '320px' } }, [
    h(Combobox<string | null>, {
      modelValue: value.value,
      openOnClick: true,
      'onUpdate:modelValue': next => { if (!Array.isArray(next)) value.value = next ?? null },
    }, () => [
      h(ComboboxAnchor, () => [
        h(ComboboxInput, {
          'aria-label': 'Fruit',
          modelValue: query.value,
          'onUpdate:modelValue': next => { query.value = next },
        }),
        h(ComboboxTrigger),
      ]),
      h(ComboboxContent, { matchWidth: true }, () => [
        h(ComboboxEmpty),
        h(ComboboxItem, { value: 'apple' }, () => 'Apple'),
        h(ComboboxItem, {
          value: 'banana',
          onSelect: event => { if (event.detail.value) selected.push(event.detail.value) },
        }, () => 'Banana'),
      ]),
    ]),
  ]))

  const input = page.getByRole('combobox', { name: 'Fruit' })
  await input.click()
  const content = page.getByRole('listbox')
  await expect.element(content).toBeVisible()
  await expect.poll(() => getComputedStyle(content.element()).getPropertyValue('--m3-trigger-width')).toBe('320px')
  expect(content.element().getBoundingClientRect().width).toBe(320)
  await input.fill('peach')
  await expect.element(page.getByText('No options')).toBeVisible()
  await input.fill('ban')
  await expect.element(page.getByRole('option', { name: 'Apple' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('option', { name: 'Banana' })).toBeVisible()
  await userEvent.keyboard('{Enter}')
  await expect.element(input).toHaveValue('Banana')
  await expect.element(input, { timeout: 3000 }).toHaveAttribute('aria-expanded', 'false')
  expect(query.value).toBe('Banana')
  expect(value.value).toBe('banana')
  expect(selected).toEqual(['banana'])
})

it('keeps the multiple Combobox query on select and blur, then clears search without clearing selected values', async () => {
  const choices = ref<string[]>([])
  mount(() => h('div', { style: { width: '320px' } }, [
    h(Combobox<string, true>, {
      modelValue: choices.value,
      multiple: true,
      ignoreFilter: true,
      openOnFocus: true,
      resetSearchTermOnBlur: false,
      resetSearchTermOnSelect: false,
      'onUpdate:modelValue': next => { if (Array.isArray(next)) choices.value = next },
    }, () => [
      h(ComboboxAnchor, { variant: 'filled' }, () => [
        h(ComboboxInput, { 'aria-label': 'Cities' }),
        h(ComboboxCancel),
      ]),
      h(ComboboxContent, () => [
        h(ComboboxItem, { value: 'la' }, () => 'Los Angeles'),
        h(ComboboxItem, { value: 'ny' }, () => 'New York'),
      ]),
    ]),
    h('button', { style: { position: 'fixed', top: '200px', right: '16px' } }, 'Outside'),
  ]))

  const input = page.getByRole('combobox', { name: 'Cities' })
  input.element().focus()
  await expect.element(page.getByRole('listbox')).toBeVisible()
  await input.fill('remote')
  const newYork = page.getByRole('option', { name: 'New York' })
  await newYork.click()
  const indicator = newYork.locator('[data-slot="combobox-item-indicator"]')
  await expect.element(indicator).toBeVisible()
  expect(indicator.element().nextElementSibling?.getAttribute('data-slot')).toBe('combobox-item-text')
  await page.getByRole('option', { name: 'Los Angeles' }).click()
  await expect.element(input).toHaveValue('remote')
  expect(choices.value).toEqual(['ny', 'la'])
  await page.getByRole('button', { name: 'Outside' }).click()
  await expect.element(input, { timeout: 3000 }).toHaveAttribute('aria-expanded', 'false')
  await expect.element(input).toHaveValue('remote')
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect.element(input, { timeout: 3000 }).toHaveValue('')
  await expect.element(input).toHaveFocus()
  expect(choices.value).toEqual(['ny', 'la'])
})

it('applies Expressive filled colors and typography to ComboboxAnchor, including error and disabled states', async () => {
  const errorText = ref<string>()
  const disabled = ref(false)
  const value = ref<string | null>(null)
  mount(() => h('section', { 'aria-label': 'Categories', style: { width: '320px' } }, [
    h(Combobox<string | null>, {
      modelValue: value.value,
      'onUpdate:modelValue': next => { if (!Array.isArray(next)) value.value = next ?? null },
    }, () => [
      h(ComboboxAnchor, {
        label: 'Category',
        variant: 'filled',
        disabled: disabled.value,
        supportingText: 'Choose a category.',
        errorText: errorText.value,
        floated: Boolean(value.value),
      }, () => [
        h(ComboboxInput, { placeholder: 'Search categories' }),
        h(ComboboxTrigger),
      ]),
      h(ComboboxContent, () => [
        h(ComboboxItem, { value: 'ops' }, () => 'Operations'),
      ]),
    ]),
  ]))

  const input = page.getByRole('combobox', { name: 'Category' })
  const region = page.getByRole('region', { name: 'Categories' })
  const anchor = region.locator('[data-slot="combobox-anchor"]')
  const arrow = region.locator('[data-slot="combobox-trigger-icon"]')
  await expect.element(anchor).toHaveStyle({ borderRadius: '16px', backgroundColor: 'rgb(243, 237, 247)' })
  await expect.element(region.locator('[data-slot="combobox-indicator"]')).not.toBeVisible()
  expect(arrow.element().querySelector('path')?.getAttribute('d')).toBe('M480-360 280-560h400L480-360Z')
  await expect.element(page.getByText('Choose a category.')).toHaveStyle({
    display: 'flex', padding: '2px 16px 0px', fontSize: '11px', lineHeight: '16px', letterSpacing: '0.5px', fontWeight: '500',
  })
  await expect.element(input).toHaveAccessibleDescription('Choose a category.')

  errorText.value = 'Select a category.'
  await expect.element(page.getByRole('alert')).toHaveTextContent('Select a category.')
  await expect.element(input).toHaveAttribute('aria-invalid', 'true')
  await expect.element(input).toHaveAccessibleDescription('Select a category.')
  await expect.element(anchor).toHaveStyle({ backgroundColor: 'rgb(249, 222, 220)' })
  await expect.element(arrow).toHaveStyle({ color: 'rgb(179, 38, 30)' })
  await expect.element(input).toHaveStyle({ caretColor: 'rgb(179, 38, 30)' })

  disabled.value = true
  await expect.element(input).toBeDisabled()
  await expect.element(region.locator('[data-slot="combobox-trigger"]')).toHaveStyle({ opacity: '1' })
  expect(getComputedStyle(anchor.element()).backgroundColor).toMatch(/0\.1\)$/)
  expect(getComputedStyle(arrow.element()).color).toMatch(/0\.38\)$/)
})

it('opens a Combobox with a custom anchor without Vue injection warnings', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  try {
    mount(() => h(Combobox, () => [
      h('div', { id: 'custom-combobox-anchor' }, [
        h(ComboboxInput, { 'aria-label': 'Custom fruit' }),
        h(ComboboxTrigger),
        h(ComboboxCancel),
      ]),
      h(ComboboxContent, { anchor: '#custom-combobox-anchor' }, () => [
        h(ComboboxItem, { value: 'apple' }, () => 'Apple'),
      ]),
    ]))
    await page.getByRole('button', { name: 'Show options' }).click()
    await expect.element(page.getByRole('option', { name: 'Apple' })).toBeVisible()
    expect(warn).not.toHaveBeenCalled()
  } finally {
    warn.mockRestore()
  }
})
