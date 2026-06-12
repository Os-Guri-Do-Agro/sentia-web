export function formatarMoedaCompacta(
  valor?: number | null,
  opts?: { sufixo?: string },
): string {
  if (typeof valor !== 'number' || Number.isNaN(valor)) return '—'

  const abs = Math.abs(valor)
  let formatted: string

  if (abs >= 1_000_000) {
    const m = valor / 1_000_000
    formatted = `R$ ${m.toLocaleString('pt-BR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}M`
  } else if (abs >= 1_000) {
    const k = valor / 1_000
    formatted = `R$ ${k.toLocaleString('pt-BR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: k >= 100 ? 0 : 1,
    })}K`
  } else {
    formatted = valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    })
  }

  return opts?.sufixo ? `${formatted}${opts.sufixo}` : formatted
}

export function formatarMoedaInteira(valor?: number | null): string {
  if (typeof valor !== 'number' || Number.isNaN(valor)) return '—'
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })
}
