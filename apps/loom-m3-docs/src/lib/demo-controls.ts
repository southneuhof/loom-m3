type Control = boolean | string[] | { value: number; max: number }
const size = ['md', 'xs', 'sm', 'lg', 'xl']
const shape = ['round', 'square']
const tone = ['default', 'error']
const orientation = ['horizontal', 'vertical']
const field = { variant: ['outlined', 'filled'], error: false, disabled: false }
const menu = { layout: ['standard', 'grouped'], vibrant: false }
const placement = { side: ['bottom', 'top', 'left', 'right'], align: ['center', 'start', 'end'] }
const destination = ['Explore', 'Saved', 'Trips']

export const demoControls: Record<string, Record<string, Control>> = {
  button: { variant: ['filled', 'tonal', 'outlined', 'elevated', 'text'], size, shape, tone, toggle: false, selected: false, disabled: false },
  'icon-button': { variant: ['filled', 'tonal', 'outlined', 'standard'], size, width: ['default', 'narrow', 'wide'], shape, toggle: true, selected: true, disabled: false },
  fab: { color: ['primary', 'secondary', 'tertiary', 'surface', 'solid-primary', 'solid-secondary', 'solid-tertiary'], size: ['md', 'sm', 'lg'], extended: true, lowered: false, disabled: false },
  'button-group': { variant: ['connected', 'standard'], type: ['single', 'multiple', 'none'], size: ['sm', 'xs', 'md', 'lg', 'xl'], disabled: false },
  'split-button': { variant: ['filled', 'tonal', 'outlined', 'elevated'], size, tone, 'menu-vibrant': false, disabled: false },
  'fab-menu': { color: ['primary', 'secondary', 'tertiary'], open: false },
  accordion: { type: ['single', 'multiple'], collapsible: true, disabled: false },
  card: { variant: ['elevated', 'filled', 'outlined'], interactive: true, disabled: false },
  carousel: { layout: ['multi-browse', 'hero', 'center-aligned-hero', 'uncontained', 'uncontained-multi-aspect', 'full-screen'] },
  dialog: { variant: ['basic', 'fullscreen'], 'show-close': true, 'close-on-escape': true },
  divider: { orientation, inset: ['none', 'start', 'end', 'both'] },
  'list-item': { variant: ['standard', 'segmented'], lines: ['2', '1', '3'], selected: false, disabled: false },
  popover: { ...placement, vibrant: false },
  sheet: { side: ['bottom', 'left', 'right'], 'show-close': true, 'show-drag-handle': true },
  tooltip: { variant: ['plain', 'rich'], side: ['top', 'right', 'bottom', 'left'] },
  badge: { count: { value: 8, max: 120 }, max: ['99', '9', '999'], dot: false, 'show-zero': false },
  'loading-indicator': { size: ['md', 'sm', 'lg'], contained: false },
  progress: { value: { value: 60, max: 100 }, wavy: false, indeterminate: false },
  skeleton: { shape: ['md', 'none', 'xs', 'sm', 'lg', 'xl', 'full'] },
  snackbar: { message: ['Trail saved', 'Photo deleted', 'Link copied'], closable: true, open: true },
  'app-bar': { variant: ['small', 'center-aligned', 'medium-flexible', 'large-flexible'], title: ['Trail guide', 'Lakeside trail', 'Saved trips'] },
  'context-menu': menu,
  menu,
  'navigation-bar': { 'item-layout': ['vertical', 'horizontal-medium'], destination },
  'navigation-rail': { destination, expanded: false },
  tabs: { variant: ['primary', 'secondary'], 'activation-mode': ['automatic', 'manual'] },
  toolbar: { variant: ['floating', 'docked'], color: ['standard', 'vibrant'], orientation },
  checkbox: { checked: ['true', 'false', 'indeterminate'], error: false, disabled: false },
  chip: { variant: ['filter', 'input', 'assist', 'suggestion'], elevated: false, selected: true, disabled: false },
  combobox: { ...field, 'open-on-focus': true },
  'radio-group': { orientation, disabled: false },
  select: field,
  slider: { size, step: ['5', '1', '10', '20'], 'show-stops': true, centered: false, disabled: false },
  switch: { checked: true, 'show-icons': false, disabled: false },
  'date-picker': { mode: ['docked', 'inline', 'modal', 'modal-input'], error: false, disabled: false },
  'time-picker': { mode: ['input', 'dial', 'scroll'], 'hour-cycle': ['24', '12'], disabled: false },
  'search-bar': { placeholder: ['Search trails', 'Find a place'], clearable: true, disabled: false },
  'search-view': { variant: ['docked', 'full-screen'], clearable: true, disabled: false },
  'text-field': { ...field, 'show-counter': true, readonly: false },
  textarea: { rows: ['3', '2', '4', '6'], ...field, 'show-counter': true, 'auto-resize': false },
}
