'use client'

import { Fragment } from 'react'
import { colors } from '@/app/colors'
import UserProfileDropdown from '@/app/components/layout/userProfileDropdown'

export default function Appbar() {
  return (
    <Fragment>
      <header
        className="flex h-16 shrink-0 items-center justify-end border-b border-neutral-100 px-5"
        style={{ backgroundColor: colors.white }}
      >
        <UserProfileDropdown />
      </header>
    </Fragment>
  )
}
