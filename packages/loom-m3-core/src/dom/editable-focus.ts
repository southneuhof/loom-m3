const installed = new WeakSet<Document>()

const editorSelector = `:is(input, textarea, [contenteditable]:not([contenteditable="false"])):is(
  [data-slot="text-field-input"], [data-slot="textarea-input"], [data-slot="search-bar-input"],
  [data-slot="combobox-input"], [data-slot="time-picker-hour-input"], [data-slot="time-picker-minute-input"],
  [data-slot="time-picker-hour"], [data-slot="time-picker-minute"]
)`

const fieldContainerSelector = `
  [data-slot="text-field-container"], [data-slot="textarea-container"],
  [data-slot="text-field"]:not(:has(> [data-slot="text-field-container"])),
  [data-slot="textarea"]:not(:has(> [data-slot="textarea-container"]))
`

const fieldEditorSelector = ':is(input, textarea):is([data-slot="text-field-input"], [data-slot="textarea-input"])'
const interactiveSelector = `
  a[href], button, input, textarea, select, label, summary, [tabindex], [contenteditable]:not([contenteditable="false"]),
  [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="combobox"],
  [role="listbox"], [role="option"], [role="menuitem"], [role="slider"], [role="spinbutton"], [role="tab"], [role="textbox"]
`

export function installEditableFocus(doc: Document): void {
  if (!doc.defaultView || installed.has(doc)) return
  const view = doc.defaultView
  installed.add(doc)

  const pending = new WeakMap<Element, object>()
  function editor(target: EventTarget | null) {
    return target instanceof view.Element ? target.closest(editorSelector) : null
  }

  function passiveEditor(target: EventTarget | null) {
    if (!(target instanceof view.Element)) return null
    const container = target.closest(fieldContainerSelector)
    const interactive = target.closest(interactiveSelector)
    if (!container || (interactive && container.contains(interactive))) return null
    if (target.closest('[data-slot="text-field-supporting-row"], [data-slot="textarea-supporting-row"]')) return null

    const field = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(fieldEditorSelector)
    return field && !field.disabled && !field.matches('[aria-disabled="true"]') ? field : null
  }

  function notePointer(target: Element, clicked: boolean) {
    const press = {}
    pending.set(target, press)
    if (clicked && target === doc.activeElement) target.setAttribute('data-m3-pointer-focused', '')
    view.setTimeout(() => {
      if (pending.get(target) === press) pending.delete(target)
    }, 0)
  }

  function pointerFocus(event: MouseEvent) {
    if (!event.isTrusted || event.button !== 0 || (event.type === 'click' && event.detail === 0)) return
    const label = event.target instanceof view.Element ? event.target.closest('label') : null
    const target = editor(event.target) ?? editor(label?.control ?? null)
    if (target) notePointer(target, event.type === 'click')
  }

  doc.addEventListener('pointerdown', pointerFocus, true)
  doc.addEventListener('pointerup', pointerFocus, true)
  doc.addEventListener('click', pointerFocus, true)
  doc.addEventListener('pointercancel', event => {
    const target = editor(event.target)
    if (target) pending.delete(target)
  }, true)
  doc.addEventListener('focusin', event => {
    const target = editor(event.target)
    if (target) target.toggleAttribute('data-m3-pointer-focused', pending.has(target))
  }, true)
  doc.addEventListener('focusout', event => {
    editor(event.target)?.removeAttribute('data-m3-pointer-focused')
  }, true)

  doc.addEventListener('mousedown', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0) return
    const target = passiveEditor(event.target)
    if (target && target === doc.activeElement) event.preventDefault()
  })

  doc.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 || event.detail === 0) return
    const target = passiveEditor(event.target)
    if (!target) return
    notePointer(target, true)
    if (target !== doc.activeElement) target.focus()
  })
}
