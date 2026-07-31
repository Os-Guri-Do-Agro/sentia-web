import type { CnaeSetorSentia } from '@/types/models/cnae-setor-sentia'

export function rotuloCnaeSetorSentia(
  cnae: Pick<CnaeSetorSentia, 'codigoCnae' | 'descricaoOficial'>,
): string {
  return `${cnae.codigoCnae} — ${cnae.descricaoOficial}`
}
