<script lang="ts">
import type { ClassValue, FieldVariant } from '@southneuhof/loom-m3-core'

export interface ComboboxAnchorProps {
  variant?: FieldVariant
  label?: string
  supportingText?: string
  errorText?: string
  error?: boolean
  floated?: boolean
  disabled?: boolean
  class?: ClassValue
}
</script>

<script setup lang="ts">
import { resolveFieldState } from '@southneuhof/loom-m3-core/contracts'
import { cn } from '@southneuhof/loom-m3-core/tailwind'
import { computed, inject, provide, useAttrs, useId } from 'vue'
import { asHTMLElement } from '../../lib/floating'
import { comboboxFieldKey, comboboxKey } from './context'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<ComboboxAnchorProps>(), { variant: 'outlined' })
const attrs = useAttrs()
const root = inject(comboboxKey, undefined)
const uid = useId()
const labelId = `combobox-${uid}-label`
const supportingId = `combobox-${uid}-supporting`
const state = computed(() => resolveFieldState({
  supportingText: props.supportingText,
  errorText: props.errorText,
  error: props.error,
  ariaInvalid: attrs['aria-invalid'],
  ariaDescribedBy: attrs['aria-describedby'],
  supportingId,
  value: props.floated ? '1' : undefined,
}))
const disabled = computed(() => Boolean(props.disabled || root?.disabled()))
const field = computed(() => ({
  invalid: state.value.invalid,
  disabled: disabled.value,
  labelId: props.label ? labelId : undefined,
  describedBy: state.value.describedBy,
}))
provide(comboboxFieldKey, field)

function setAnchor(instance: unknown) {
  if (root) root.anchor.value = asHTMLElement(instance)
}

function focusInput() {
  if (!disabled.value) root?.input.value?.focus()
}
</script>

<template>
  <div
    data-slot="combobox-field"
    :data-variant="variant"
    :data-floated="state.floated || undefined"
    :data-invalid="state.invalid || undefined"
    :data-disabled="disabled || undefined"
  >
    <div
      v-bind="$attrs"
      :ref="setAnchor"
      data-slot="combobox-anchor"
      :data-variant="variant"
      :data-floated="state.floated || undefined"
      :data-invalid="state.invalid || undefined"
      :data-disabled="disabled || undefined"
      :class="cn(props.class)"
    >
      <fieldset v-if="variant === 'outlined'" data-slot="combobox-outline" aria-hidden="true" />
      <span v-else data-slot="combobox-indicator" aria-hidden="true" />
      <label v-if="label" :id="labelId" data-slot="combobox-label-field" @click="focusInput">{{ label }}</label>
      <slot />
    </div>
    <div v-if="state.supporting" :id="supportingId" :role="errorText ? 'alert' : undefined" data-slot="combobox-supporting">{{ state.supporting }}</div>
  </div>
</template>
