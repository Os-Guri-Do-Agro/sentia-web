import { colors } from '@/app/colors'

type PerguntaObrigatoriaSuffixProps = {
  /** `false` → "(opcional)"; caso contrário → "*" (se `exibirAsterisco`) */
  obrigatorio?: boolean | null
  /**
   * Se `false`, não mostra "*" nas obrigatórias (só o "(opcional)").
   * Default `true` (fluxo personalizado).
   */
  exibirAsterisco?: boolean
}

/** Sufixo visual de obrigatoriedade no título da pergunta. */
export default function PerguntaObrigatoriaSuffix({
  obrigatorio,
  exibirAsterisco = true,
}: PerguntaObrigatoriaSuffixProps) {
  if (obrigatorio === false) {
    return (
      <span className="ml-1 font-normal" style={{ color: colors.grayMuted }}>
        (opcional)
      </span>
    )
  }
  if (!exibirAsterisco) return null
  return <span aria-hidden>*</span>
}
