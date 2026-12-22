import { useLayoutEffect } from 'react'
import { installEditableFocus } from '@southneuhof/loom-m3-core'

export function useEditableFocus() {
  useLayoutEffect(() => installEditableFocus(document), [])
}
