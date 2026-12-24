import { useContext, useId } from 'react'
import type { FieldVariant } from '@southneuhof/loom-m3-core'
import { resolveFieldState } from '@southneuhof/loom-m3-core/contracts'
import { cn } from '@southneuhof/loom-m3-core/tailwind'
import type { HTMLAttributes } from '../lib/attributes'
import { ComboboxContext, ComboboxField } from './Combobox'

export interface ComboboxAnchorProps extends HTMLAttributes<'div'> {
  variant?: FieldVariant
  label?: string
  supportingText?: string
  errorText?: string
  error?: boolean
  floated?: boolean
  disabled?: boolean
}

export function ComboboxAnchor({
  variant = 'outlined', label, supportingText, errorText, error, floated, disabled, children, className,
  'aria-invalid': ariaInvalid, 'aria-describedby': ariaDescribedBy, ...props
}: ComboboxAnchorProps) {
  const root = useContext(ComboboxContext)
  const uid = useId()
  const labelId = `combobox-${uid}-label`
  const supportingId = `combobox-${uid}-supporting`
  const state = resolveFieldState({
    supportingText, errorText, error, ariaInvalid, ariaDescribedBy, supportingId, value: floated ? '1' : undefined,
  })
  const inactive = Boolean(disabled || root?.disabled)
  const field = { invalid: state.invalid, disabled: inactive, labelId: label ? labelId : undefined, describedBy: state.describedBy }
  return (
    <ComboboxField.Provider value={field}>
      <div data-slot="combobox-field" data-variant={variant} data-floated={state.floated || undefined}
        data-invalid={state.invalid || undefined} data-disabled={inactive || undefined}>
        <div {...props} ref={root?.setAnchor} data-slot="combobox-anchor" data-variant={variant}
          data-floated={state.floated || undefined} data-invalid={state.invalid || undefined}
          data-disabled={inactive || undefined} className={cn(className)}>
          {variant === 'outlined' ? <fieldset data-slot="combobox-outline" aria-hidden="true" />
            : <span data-slot="combobox-indicator" aria-hidden="true" />}
          {label && <label id={labelId} data-slot="combobox-label-field" onClick={() => { if (!inactive) root?.input?.focus() }}>{label}</label>}
          {children}
        </div>
        {state.supporting && <div id={supportingId} role={errorText ? 'alert' : undefined} data-slot="combobox-supporting">{state.supporting}</div>}
      </div>
    </ComboboxField.Provider>
  )
}
