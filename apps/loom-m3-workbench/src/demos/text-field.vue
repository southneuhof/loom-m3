<script setup lang="ts">
import { ref, useId } from 'vue'
import { IconButton } from '@southneuhof/loom-m3-vue/components/icon-button/index'
import { TextField } from '@southneuhof/loom-m3-vue/components/text-field/index'
import { Tooltip, TooltipContent, TooltipTrigger } from '@southneuhof/loom-m3-vue/components/tooltip/index'

const projectName = ref('')
const projectNameId = useId()
const showEmailHelp = ref(false)

function clearProjectName(event: MouseEvent) {
  projectName.value = ''
  const input = document.getElementById(projectNameId)
  if (!input || input === document.activeElement) return
  if (event.isTrusted && event.detail > 0) input.focus({ focusVisible: false })
  else input.focus()
}
</script>

<template>
  <div class="grid grid-cols-1 items-start gap-6 sm:grid-cols-2">
    <TextField v-model="projectName" :id="projectNameId" label="Project name" supporting-text="Appears on the project page." :max-length="32" show-counter>
      <template v-if="projectName" #trailing>
        <IconButton size="xs" class="-mx-1" ariaLabel="Clear project name" @mousedown.prevent @click="clearProjectName">
          <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </IconButton>
      </template>
    </TextField>
    <div @keydown.esc.capture="showEmailHelp = false">
      <TextField
        variant="outlined"
        label="Email address"
        type="email"
        autocomplete="email"
        :supporting-text="showEmailHelp ? 'Project updates go to this address.' : undefined"
      >
        <template #leading>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
        </template>
        <template #trailing>
          <Tooltip :delay-duration="300" ignore-non-keyboard-focus>
            <TooltipTrigger as-child>
              <IconButton
                size="xs"
                class="-mx-1"
                ariaLabel="Email address information"
                :aria-expanded="showEmailHelp"
                @click="showEmailHelp = !showEmailHelp"
              >
                <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 11v5m0-8v1" />
                </svg>
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>{{ showEmailHelp ? 'Hide email help' : 'Show email help' }}</TooltipContent>
          </Tooltip>
        </template>
      </TextField>
    </div>
    <TextField label="Budget" prefix="$" suffix="USD" placeholder="0.00" v-bind="{ inputmode: 'decimal' }" />
    <TextField label="Workspace URL" error-text="Enter a valid URL." model-value="workspace">
      <template #trailing>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v5m0 3v.1" />
        </svg>
      </template>
    </TextField>
    <TextField variant="filled" label="Workspace ID" model-value="WS-207" disabled />
  </div>
</template>
