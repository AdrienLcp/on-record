import {
  isThemePreference,
  THEME_PREFERENCES,
  type ThemePreference
} from '@adrienlcp/theme-preference'
import { useThemePreference } from '@adrienlcp/theme-preference/react'
import type React from 'react'
import { flushSync } from 'react-dom'

import {
  ToggleButton,
  ToggleButtonGroup
} from '@/presentation/components/ui/toggle-button-group'
import { useTranslate } from '@/presentation/i18n/i18n-provider'

import { themeStore } from './theme-store'

import './theme-switch.sass'

/**
 * The new scheme opens as a circle from the tab picked (`theme-turns` in
 * `_page-motion.sass`), found by its place in the row: at the change, focus
 * has not always reached it.
 */
const turnThemeFrom = ({
  picked,
  turn
}: {
  picked: ThemePreference
  turn: () => void
}): void => {
  const tab = document.querySelectorAll('.theme-switch .divider-tab')[
    THEME_PREFERENCES.indexOf(picked)
  ]

  if (tab === undefined || !('startViewTransition' in document)) {
    turn()
    return
  }

  const { height, left, top, width } = tab.getBoundingClientRect()
  const root = document.documentElement
  root.style.setProperty('--press-x', `${left + width / 2}px`)
  root.style.setProperty('--press-y', `${top + height / 2}px`)
  root.dataset.themeTurns = ''
  const transition = document.startViewTransition(() => flushSync(turn))
  void transition.finished.finally(() => {
    delete root.dataset.themeTurns
  })
}

export const ThemeSwitch: React.FC = () => {
  const translate = useTranslate()
  const { preference, setPreference } = useThemePreference(themeStore)

  return (
    <ToggleButtonGroup
      aria-label={translate('theme.label')}
      className='theme-switch'
      onSelectionChange={(keys) => {
        const [chosen] = keys

        if (isThemePreference(chosen)) {
          turnThemeFrom({ picked: chosen, turn: () => setPreference(chosen) })
        }
      }}
      selectedKeys={[preference]}
    >
      {THEME_PREFERENCES.map((themePreference) => (
        <ToggleButton id={themePreference} key={themePreference}>
          {translate(`theme.${themePreference}`)}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
