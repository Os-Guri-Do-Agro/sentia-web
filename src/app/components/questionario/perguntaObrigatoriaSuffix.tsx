import { colors } from '@/app/colors'

type PerguntaObrigatoriaSuffixProps = {
  /** `false` → "(opcional)"; caso contrário → "*" */
  obrigatorio?: boolean | null
}

/** Sufixo visual de obrigatoriedade no título da pergunta (só personalizado). */
export default function PerguntaObrigatoriaSuffix({
  obrigatorio,
}: PerguntaObrigatoriaSuffixProps) {
  if (obrigatorio === false) {
    return (
      <span className="ml-1 font-normal" style={{ color: colors.grayMuted }}>
        (opcional)
      </span>
    )
  }
  return <span aria-hidden>*</span>
}
