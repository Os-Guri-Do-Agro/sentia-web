export function parseBlogOrdenar(raw?: string): {
  ordenar: 'recentes' | 'antigos'
  ordenarUi?: 'recentes' | 'antigos'
} {
  if (raw === 'antigos') return { ordenar: 'antigos', ordenarUi: 'antigos' }
  if (raw === 'recentes') return { ordenar: 'recentes', ordenarUi: 'recentes' }
  return { ordenar: 'recentes' }
}
