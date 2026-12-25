import { Textarea, TextField } from '@southneuhof/loom-m3-vue'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, ref } from 'vue'
import { mount } from './mount'

it('floats an outlined label inside the container without crossing the leading icon', async () => {
  const value = ref('')
  mount(() => h('section', { class: 'p-6', 'aria-label': 'Fields' }, [
    h(TextField, {
      variant: 'outlined',
      label: 'Project name',
      maxLength: 8,
      showCounter: true,
      modelValue: value.value,
      'onUpdate:modelValue': next => { value.value = next },
    }, { leading: () => h('span', { style: 'display:block;width:24px;height:24px' }) }),
    h('button', 'Outside'),
  ]))

  const input = page.getByRole('textbox', { name: 'Project name' })
  const fields = page.getByRole('region', { name: 'Fields' })
  const label = fields.locator('[data-slot="text-field-label"]')
  const outline = fields.locator('[data-slot="text-field-outline"]')
  const leading = fields.locator('[data-slot="text-field-leading"]')
  const counter = fields.locator('[data-slot="text-field-counter"]')
  const outside = page.getByRole('button', { name: 'Outside' })

  await expect.element(label).toHaveStyle({ top: '28px', fontSize: '16px' })
  await expect.element(outline).toHaveStyle({ borderTopWidth: '1px', borderRadius: '16px' })
  expect(outline.element().querySelector('legend')).toBeNull()
  const left = () => label.element().getBoundingClientRect().left
  const inputLeft = input.element().getBoundingClientRect().left
  expect(left()).toBe(inputLeft)
  expect(left() - leading.element().getBoundingClientRect().right).toBe(16)

  await label.click()
  await expect.element(input).toHaveFocus()
  await expect.element(label).toHaveStyle({ top: '8px', fontSize: '11px', lineHeight: '16px', letterSpacing: '0.5px', fontWeight: '500' })
  await expect.element(outline).toHaveStyle({ borderTopWidth: '1px' })
  expect(left()).toBe(inputLeft)
  expect(label.element().getBoundingClientRect().bottom).toBeLessThanOrEqual(input.element().getBoundingClientRect().top)

  await input.fill('Atlas')
  await outside.click()
  expect(value.value).toBe('Atlas')
  await expect.element(label).toHaveStyle({ top: '8px' })
  await expect.element(outline).toHaveStyle({ borderTopWidth: '1px' })
  await expect.element(counter).toHaveTextContent('5/8')

  await input.clear()
  await outside.click()
  await expect.element(label).toHaveStyle({ top: '28px' })
})

it('keeps outlined fields without labels free of notches on focus and with a value', async () => {
  mount(() => h('section', { 'aria-label': 'Fields' }, [
    h(TextField, { variant: 'outlined', 'aria-label': 'Title' }),
    h(Textarea, { variant: 'outlined', 'aria-label': 'Notes' }),
    h('button', 'Outside'),
  ]))

  const fields = page.getByRole('region', { name: 'Fields' })
  for (const [name, slot] of [['Title', 'text-field'], ['Notes', 'textarea']]) {
    const input = page.getByRole('textbox', { name })
    const outline = fields.locator(`[data-slot="${slot}-outline"]`)
    const notch = outline.locator(`[data-slot="${slot}-notch"]`)
    await input.click()
    await expect.element(outline).toHaveStyle({ borderTopWidth: '1px' })
    await expect.element(notch).not.toBeInTheDocument()

    await input.fill('Atlas')
    await page.getByRole('button', { name: 'Outside' }).click()
    await expect.element(input).toHaveValue('Atlas')
    await expect.element(notch).not.toBeInTheDocument()
  }
})

it('floats an invalid label inside a filled field and announces the error message', async () => {
  mount(() => h('section', { 'aria-label': 'Fields' }, [
    h(TextField, {
      label: 'Email',
      supportingText: 'Use a work address.',
      errorText: 'Enter a valid email address.',
    }),
    h(TextField, { label: 'Account ID', disabled: true, modelValue: 'ABC' }),
    h('button', 'Outside'),
  ]))

  const email = page.getByRole('textbox', { name: 'Email' })
  const fields = page.getByRole('region', { name: 'Fields' })
  const label = fields.locator('[data-slot="text-field-label"]').and(page.getByText('Email', { exact: true }))
  const field = fields.locator('[data-slot="text-field"]').filter({ has: email })
  const container = field.locator('[data-slot="text-field-container"]')
  await expect.element(field).toHaveAttribute('data-variant', 'filled')
  await expect.element(container).toHaveStyle({ backgroundColor: 'rgb(249, 222, 220)', borderRadius: '16px' })
  await expect.element(label).toHaveStyle({ top: '8px', fontSize: '11px', lineHeight: '16px', letterSpacing: '0.5px', fontWeight: '500' })
  await expect.element(email).toHaveAttribute('aria-invalid', 'true')
  await expect.element(email).toHaveAccessibleDescription('Enter a valid email address.')
  await expect.element(page.getByRole('alert')).toHaveTextContent('Enter a valid email address.')
  await expect.element(field.locator('[data-slot="text-field-supporting-row"]')).toHaveStyle({
    padding: '2px 16px 0px', fontSize: '11px', lineHeight: '16px', letterSpacing: '0.5px', fontWeight: '500',
  })
  await expect.element(page.getByRole('textbox', { name: 'Account ID' })).toBeDisabled()

  await label.click()
  await expect.element(email).toHaveFocus()
  await expect.element(label).toHaveStyle({ top: '8px', fontSize: '11px', lineHeight: '16px', letterSpacing: '0.5px', fontWeight: '500' })
  expect(getComputedStyle(container.element()).outlineStyle).toBe('none')
  await expect.element(field.locator('[data-slot="text-field-indicator"]')).not.toBeInTheDocument()

  await email.fill('team@example.test')
  await page.getByRole('button', { name: 'Outside' }).click()
  await expect.element(label).toHaveStyle({ top: '8px', fontSize: '11px', lineHeight: '16px', letterSpacing: '0.5px', fontWeight: '500' })
  expect(getComputedStyle(container.element()).outlineStyle).toBe('none')

  await userEvent.tab({ shift: true })
  await expect.element(email).toHaveFocus()
  await expect.element(container).toHaveStyle({ outlineWidth: '3px', outlineOffset: '-3px', outlineColor: 'rgb(103, 80, 164)' })
})

it('grows an auto-resizing textarea for multiline input and shrinks after clearing', async () => {
  mount(() => h(Textarea, { label: 'Notes', rows: 2, autoResize: true }))
  const notes = page.getByRole('textbox', { name: 'Notes' })
  const height = () => notes.element().getBoundingClientRect().height
  const initial = height()
  expect(initial).toBe(48)

  await notes.fill('One\nTwo\nThree\nFour\nFive')
  await expect.poll(height).toBe(120)

  await notes.clear()
  await expect.poll(height).toBe(initial)
})

it('forwards descriptions, native constraints, and input classes to the native fields', async () => {
  mount(() => h('div', [
    h('p', { id: 'instructions' }, 'Visible to your team.'),
    h(TextField, {
      label: 'Title',
      required: true,
      name: 'title',
      inputClass: ['text-sm', 'text-lg'],
      supportingText: 'Use a short title.',
      'aria-describedby': 'instructions',
    }),
    h(Textarea, {
      label: 'Summary',
      readonly: true,
      name: 'summary',
      rows: 2,
      modelValue: 'Quarterly results',
      'aria-describedby': 'instructions',
    }),
  ]))

  const title = page.getByRole('textbox', { name: 'Title' })
  await expect.element(title).toBeRequired()
  await expect.element(title).toHaveAttribute('name', 'title')
  await expect.element(title).toHaveAccessibleDescription('Visible to your team. Use a short title.')
  await expect.element(title).toHaveStyle({ fontSize: '18px' })

  const summary = page.getByRole('textbox', { name: 'Summary' })
  await expect.element(summary).toHaveAttribute('readonly')
  await expect.element(summary).toHaveAttribute('rows', '2')
  await expect.element(summary).toHaveAccessibleDescription('Visible to your team.')
  await expect.element(summary).toHaveValue('Quarterly results')
})
