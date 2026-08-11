import {
  MAX_GHES_PAGINA_1,
  MAX_GHES_PAGINA_CONTINUACAO,
  MAX_INVENTARIO_COM_ASSINATURAS,
  MAX_INVENTARIO_COM_DIMENSOES,
  MAX_INVENTARIO_CONTINUACAO,
} from './constants'

export type GheChunk<T> = {
  itens: T[]
  mostrarTotal: boolean
  mostrarNota: boolean
  comCabecalhoCompleto: boolean
}

export type InventarioChunk<T> = {
  itens: T[]
  /** Última página do inventário: inclui metodologias + assinaturas. */
  ultima: boolean
}

export type DimensoesInventarioLayout<T> =
  | { tipo: 'junto' }
  | { tipo: 'separado'; chunksInventario: InventarioChunk<T>[] }

function chunkArray<T>(itens: T[], tamanho: number): T[][] {
  if (itens.length === 0) return [[]]
  const out: T[][] = []
  for (let i = 0; i < itens.length; i += tamanho) {
    out.push(itens.slice(i, i + tamanho))
  }
  return out
}

export function chunkGhesParaPdf<T>(departamentos: T[]): GheChunk<T>[] {
  if (departamentos.length === 0) {
    return [
      {
        itens: [],
        mostrarTotal: true,
        mostrarNota: true,
        comCabecalhoCompleto: true,
      },
    ]
  }

  const primeiro = departamentos.slice(0, MAX_GHES_PAGINA_1)
  const resto = departamentos.slice(MAX_GHES_PAGINA_1)
  const chunks: GheChunk<T>[] = [
    {
      itens: primeiro,
      mostrarTotal: resto.length === 0,
      mostrarNota: resto.length === 0,
      comCabecalhoCompleto: true,
    },
  ]

  const continuacoes = chunkArray(resto, MAX_GHES_PAGINA_CONTINUACAO)
  continuacoes.forEach((itens, idx) => {
    if (itens.length === 0) return
    const ultima = idx === continuacoes.length - 1
    chunks.push({
      itens,
      mostrarTotal: ultima,
      mostrarNota: ultima,
      comCabecalhoCompleto: false,
    })
  })

  return chunks
}

/**
 * ≤15: dimensões + inventário + metodologias + assinaturas juntos.
 * >15: dimensões sozinhas; inventário (chunked se preciso) + metodologias/assinaturas na(s) página(s) seguinte(s).
 */
export function layoutDimensoesInventario<T>(inventario: T[]): DimensoesInventarioLayout<T> {
  if (inventario.length <= MAX_INVENTARIO_COM_DIMENSOES) {
    return { tipo: 'junto' }
  }

  if (inventario.length <= MAX_INVENTARIO_COM_ASSINATURAS) {
    return {
      tipo: 'separado',
      chunksInventario: [{ itens: inventario, ultima: true }],
    }
  }

  const chunks: InventarioChunk<T>[] = []
  let offset = 0
  while (offset < inventario.length) {
    const restantes = inventario.length - offset
    if (restantes <= MAX_INVENTARIO_COM_ASSINATURAS) {
      chunks.push({ itens: inventario.slice(offset), ultima: true })
      break
    }
    const size = Math.min(MAX_INVENTARIO_CONTINUACAO, restantes - 1)
    chunks.push({ itens: inventario.slice(offset, offset + size), ultima: false })
    offset += size
  }

  return { tipo: 'separado', chunksInventario: chunks }
}
