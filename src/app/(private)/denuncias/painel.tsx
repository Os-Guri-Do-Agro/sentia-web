'use client'

import { useSearchParams } from 'next/navigation'
import EquipeDenuncia from './equipe'
import ListaDenunciasPainel from './lista'
import RelatoriosDenuncia from './relatorios'
import VisaoGeralDenuncia from './visaoGeral'

export default function PainelDenuncias() {
  const searchParams = useSearchParams()
  const aba = searchParams.get('aba')

  if (aba === 'denuncias') return <ListaDenunciasPainel />
  if (aba === 'relatorios') return <RelatoriosDenuncia />
  if (aba === 'equipe') return <EquipeDenuncia />
  return <VisaoGeralDenuncia />
}
