import { Suspense } from 'react'
import { exigirAcessoCanalDenuncias } from './guard'
import PainelDenuncias from './painel'

export default async function DenunciasPage() {
  await exigirAcessoCanalDenuncias()

  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center text-sm text-neutral-500">Carregando...</div>}>
      <PainelDenuncias />
    </Suspense>
  )
}
