import { notFound } from 'next/navigation'
import {
  isRelatorioComplianceTipo,
  type RelatorioComplianceTipo,
} from '../constants'
import RelatorioComplianceClient from '../RelatorioComplianceClient'

type PageProps = {
  params: Promise<{ tipo: string }>
}

export default async function RelatorioCompliancePage({ params }: PageProps) {
  const { tipo } = await params
  if (!isRelatorioComplianceTipo(tipo)) notFound()

  return <RelatorioComplianceClient tipo={tipo as RelatorioComplianceTipo} />
}
