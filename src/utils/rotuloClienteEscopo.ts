/**
 * Label cliente/CC alinhado ao Admin › Acessos (uso-plataforma):
 * `"${nomeFantasiaEmpresa} / ${nomeCentro}"` quando há ambos;
 * senão só empresa ou só centro.
 */
export function rotuloClienteEscopo(
  nomeEmpresa: string | null | undefined,
  nomeCentro: string | null | undefined,
): string {
  const empresa = nomeEmpresa?.trim() || ''
  const centro = nomeCentro?.trim() || ''
  if (empresa && centro) return `${empresa} / ${centro}`
  return empresa || centro || 'Sentia'
}

/** Subtítulo do relatório narrativo: `{rótulo} — DD/MM/AAAA.` */
export function subtituloRelatorioCompliance(
  nomeEmpresa: string | null | undefined,
  nomeCentro: string | null | undefined,
  data: Date = new Date(),
): string {
  const dataFmt = data.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  return `${rotuloClienteEscopo(nomeEmpresa, nomeCentro)} — ${dataFmt}.`
}

export function displayNomeEscopo(
  nomeFantasia: string | null | undefined,
  razaoSocial: string | null | undefined,
): string | null {
  const fantasia = nomeFantasia?.trim() || ''
  const razao = razaoSocial?.trim() || ''
  return fantasia || razao || null
}
