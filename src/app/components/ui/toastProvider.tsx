'use client'

import { ToastProvider } from '@heroui/react'

export default function AppToastProvider() {
  return <ToastProvider className="**:data-[type=toast]:bg-black **:data-[type=toast]:text-white" placement="bottom end" />
}
