'use client'

import { Fragment, Suspense } from 'react'
import { usePathname } from 'next/navigation'
import { colors } from '@/app/colors'
import UserProfileDropdown from '@/app/components/layout/userProfileDropdown'
import HomeTabs from '@/app/(private)/home/HomeTabs'
import { ADMIN_HOME_PATH } from '@/app/service/auth'

export default function Appbar() {
  const pathname = usePathname()
  const showHomeTabs = pathname === ADMIN_HOME_PATH

  return (
    <Fragment>
      <header
        className="flex h-16 shrink-0 items-center justify-end border-b border-neutral-100 px-5"
        style={{ backgroundColor: colors.white }}
      >
        {showHomeTabs ? (
          <div className="pointer-events-none absolute inset-x-0 flex justify-center px-28 sm:px-40">
            <div className="pointer-events-auto">
              <Suspense fallback={null}>
                <HomeTabs />
              </Suspense>
            </div>
          </div>
        ) : null}
        <UserProfileDropdown />
      </header>
    </Fragment>
  )
}
