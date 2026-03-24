'use client'

import { ToastProvider } from '@heroui/react'

export default function AppToastProvider() {
    return <ToastProvider className="[&_[data-type=toast]]:bg-black [&_[data-type=toast]]:text-white" />
}
