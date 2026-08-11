'use client'

type Props = {
  codigoLaudo: string
  dataEmissao: string
  nomeFantasia: string
  pagina: number
  totalPaginas: number
}

export function LaudoPdfFooter({
  codigoLaudo,
  dataEmissao,
  nomeFantasia,
  pagina,
  totalPaginas,
}: Props) {
  const centro = `${codigoLaudo} • Emissão: ${dataEmissao} • ${nomeFantasia || '—'}`

  return (
    <footer className="laudo-pdf-footer mt-auto flex w-full items-center justify-between gap-4 pt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logoSentiaBlack.png"
        alt="SENTIA"
        width={90}
        height={28}
        className="h-7 w-auto object-contain"
      />
      <p className="min-w-0 flex-1 text-center text-[11px] font-medium text-slate-600">{centro}</p>
      <p className="shrink-0 text-[11px] font-medium text-slate-600">
        Pág. {pagina} de {totalPaginas}
      </p>
    </footer>
  )
}
