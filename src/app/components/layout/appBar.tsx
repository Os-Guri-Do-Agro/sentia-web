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
        className={
          showHomeTabs
            ? 'grid h-16 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b border-neutral-100 px-4 sm:px-5'
            : 'flex h-16 shrink-0 items-center justify-end border-b border-neutral-100 px-5'
        }
        style={{ backgroundColor: colors.white }}
      >
        {showHomeTabs ? (
          <>
            <div aria-hidden className="min-w-0" />
            <div className="min-w-0 justify-self-center">
              <Suspense fallback={null}>
                <HomeTabs />
              </Suspense>
            </div>
            <div className="flex min-w-0 justify-end">
              <UserProfileDropdown compactName />
            </div>
          </>
        ) : (
          <UserProfileDropdown />
        )}
      </header>
    </Fragment>
  )
}
