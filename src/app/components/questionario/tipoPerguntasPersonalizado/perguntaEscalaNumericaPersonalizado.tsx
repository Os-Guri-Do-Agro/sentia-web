import { colors } from '@/app/colors'

export type PerguntaEscalaNumericaPersonalizadoProps = {
  className?: string
  /** Inclusivo; padrão 0–10. */
  min?: number
  max?: number
}

/** Prévia da escala numérica (0 a 10) no questionário personalizado. */
export default function PerguntaEscalaNumericaPersonalizado({
  className = 'mt-4 flex flex-wrap gap-2',
  min = 0,
  max = 10,
}: PerguntaEscalaNumericaPersonalizadoProps) {
  const valores = Array.from({ length: max - min + 1 }, (_, i) => min + i)

  return (
    <div className={className} role="presentation" aria-hidden>
      {valores.map((n) => (
        <span
          key={n}
          className="flex size-10 items-center justify-center rounded-[8px] border text-[15px] font-medium"
          style={{ borderColor: '#d7dbe1', color: colors.black, backgroundColor: colors.white }}
        >
          {n}
        </span>
      ))}
    </div>
  )
}
