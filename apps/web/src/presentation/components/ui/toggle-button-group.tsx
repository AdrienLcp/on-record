import { composeClassName } from '@adrienlcp/react-aria'
import type React from 'react'
import {
  createContext,
  startTransition,
  use,
  useId,
  ViewTransition
} from 'react'
import {
  ToggleButton as ReactAriaToggleButton,
  ToggleButtonGroup as ReactAriaToggleButtonGroup,
  type ToggleButtonGroupProps as ReactAriaToggleButtonGroupProps,
  type ToggleButtonProps
} from 'react-aria-components'

import './toggle-button-group.sass'

export type ToggleButtonGroupProps = ReactAriaToggleButtonGroupProps

/** The name the open tab of one row travels under, one per row on a screen. */
const OpenTabContext = createContext<string | null>(null)

/**
 * A row of divider tabs, like those standing out of a card index: one drawer
 * is always open. Single selection, never empty. The open tab's accent slides
 * along the row to the one chosen, the choice landing in a transition.
 */
export const ToggleButtonGroup: React.FC<ToggleButtonGroupProps> = ({
  className,
  onSelectionChange,
  ...props
}) => (
  <OpenTabContext value={`open-tab-${useId().replaceAll(':', '')}`}>
    <ReactAriaToggleButtonGroup
      disallowEmptySelection
      onSelectionChange={(keys) =>
        startTransition(() => onSelectionChange?.(keys))
      }
      selectionMode='single'
      {...props}
      className={composeClassName(className, 'divider-tabs')}
    />
  </OpenTabContext>
)

export const ToggleButton: React.FC<
  Omit<ToggleButtonProps, 'children'> & { children: React.ReactNode }
> = ({ children, className, ...props }) => {
  const openTab = use(OpenTabContext)

  return (
    <ReactAriaToggleButton
      {...props}
      className={composeClassName(className, 'divider-tab')}
    >
      {({ isSelected }) => (
        <>
          {isSelected && openTab !== null && (
            <ViewTransition default='none' name={openTab} share='tab-slides'>
              <span aria-hidden='true' className='divider-tab-open' />
            </ViewTransition>
          )}
          <span className='divider-tab-label'>{children}</span>
        </>
      )}
    </ReactAriaToggleButton>
  )
}
