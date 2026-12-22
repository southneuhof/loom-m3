import { useId, useState, type MouseEvent } from 'react'
import { IconButton, TextField, Tooltip, TooltipContent, TooltipTrigger } from '@southneuhof/loom-m3-react'

export default function TextFieldDemo() {
  const [projectName, setProjectName] = useState('')
  const projectNameId = useId()
  const [showEmailHelp, setShowEmailHelp] = useState(false)

  function clearProjectName(event: MouseEvent<HTMLElement>) {
    setProjectName('')
    const input = document.getElementById(projectNameId)
    if (!input || input === document.activeElement) return
    if (event.isTrusted && event.detail > 0) input.focus({ focusVisible: false })
    else input.focus()
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2">
      <TextField
        id={projectNameId}
        label="Project name"
        supportingText="Appears on the project page."
        maxLength={32}
        showCounter
        value={projectName}
        onValueChange={setProjectName}
        trailing={projectName ? (
          <IconButton size="xs" className="-mx-1" ariaLabel="Clear project name" onMouseDown={event => event.preventDefault()} onClick={clearProjectName}>
            <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </IconButton>
        ) : undefined}
      />
      <div onKeyDownCapture={event => { if (event.key === 'Escape') setShowEmailHelp(false) }}>
        <TextField
          variant="outlined"
          label="Email address"
          type="email"
          autoComplete="email"
          supportingText={showEmailHelp ? 'Project updates go to this address.' : undefined}
          leading={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          }
          trailing={
            <Tooltip delayDuration={300} ignoreNonKeyboardFocus>
              <TooltipTrigger asChild>
                <IconButton
                  size="xs"
                  className="-mx-1"
                  ariaLabel="Email address information"
                  aria-expanded={showEmailHelp}
                  onClick={() => setShowEmailHelp(value => !value)}
                >
                  <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="8" />
                    <path d="M12 11v5m0-8v1" />
                  </svg>
                </IconButton>
              </TooltipTrigger>
              <TooltipContent>{showEmailHelp ? 'Hide email help' : 'Show email help'}</TooltipContent>
            </Tooltip>
          }
        />
      </div>
      <TextField label="Budget" prefix="$" suffix="USD" placeholder="0.00" inputMode="decimal" />
      <TextField
        label="Workspace URL"
        errorText="Enter a valid URL."
        defaultValue="workspace"
        trailing={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8v5m0 3v.1" />
          </svg>
        }
      />
      <TextField variant="filled" label="Workspace ID" defaultValue="WS-207" disabled />
    </div>
  )
}
