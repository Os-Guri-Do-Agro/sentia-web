'use client'

import { createContext, useContext } from 'react'

type PrivateAreaContextValue = {
  isAdmin: boolean
  acessoCanalDenuncias: boolean
}

const PrivateAreaContext = createContext<PrivateAreaContextValue>({
  isAdmin: false,
  acessoCanalDenuncias: false,
})

export function PrivateAreaProvider({
  isAdmin,
  acessoCanalDenuncias,
  children,
}: {
  isAdmin: boolean
  acessoCanalDenuncias: boolean
  children: React.ReactNode
}) {
  return (
    <PrivateAreaContext.Provider value={{ isAdmin, acessoCanalDenuncias }}>
      {children}
    </PrivateAreaContext.Provider>
  )
}

export function usePrivateArea() {
  return useContext(PrivateAreaContext)
}
