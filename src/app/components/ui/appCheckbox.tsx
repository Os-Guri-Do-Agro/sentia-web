'use client'

import type { MouseEvent } from 'react'
import { Check } from 'lucide-react'

export const APP_CHECKBOX_GREEN = '#047857'
export const APP_CHECKBOX_CHECKED_ROW_BG = '#E6F2EE'
const APP_CHECKBOX_UNCHECKED_BORDER = '#CBD5E1'

type AppCheckboxProps = {
  checked: boolean
  onChange?: () => void
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
  disabled?: boolean
  readOnly?: boolean
  'aria-label'?: string
  className?: string
  size?: 'sm' | 'md'
}

const SIZE_CLASSES = {
  sm: 'h-[18px] w-[18px] rounded-[3px]',
  md: 'h-5 w-5 rounded',
} as const

const ICON_SIZE = {
  sm: 12,
  md: 14,
} as const

function checkboxStyle(checked: boolean) {
  return {
    backgroundColor: checked ? APP_CHECKBOX_GREEN : '#FFFFFF',
    borderColor: checked ? APP_CHECKBOX_GREEN : APP_CHECKBOX_UNCHECKED_BORDER,
  }
}

export default function AppCheckbox({
  checked,
  onChange,
  onClick,
  disabled = false,
  readOnly = false,
  'aria-label': ariaLabel,
  className = '',
  size = 'md',
}: AppCheckboxProps) {
  const visual = checked ? (
    <Check size={ICON_SIZE[size]} strokeWidth={3} className="text-white" aria-hidden />
  ) : null

  if (readOnly) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center border ${SIZE_CLASSES[size]} ${className}`}
        style={checkboxStyle(checked)}
        aria-hidden
      >
        {visual}
      </span>
    )
  }

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) onChange?.()
      }}
      className={`flex shrink-0 cursor-pointer items-center justify-center border transition-colors disabled:cursor-wait ${SIZE_CLASSES[size]} ${className}`}
      style={checkboxStyle(checked)}
    >
      {visual}
    </button>
  )
}
