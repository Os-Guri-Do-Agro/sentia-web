import { colors } from '@/app/colors'

export type PerguntaRadioPersonalizadoProps = {
  alternativas: string[]
  className?: string
}

const MAX_ALTERNATIVAS_SEM_SCROLL = 8
/** Altura de exatamente N linhas (leading-5 + gap-2.5). */
const LISTA_SCROLL_HEIGHT_CLASS =
  'max-h-[calc(8*(1.25rem+0.625rem)-0.625rem)] shrink-0 overflow-y-auto overscroll-y-contain [contain:layout]'

/** Prévia de escolha única (radio) no questionário personalizado. */
export default function PerguntaRadioPersonalizado({
  alternativas,
  className = 'mt-4',
}: PerguntaRadioPersonalizadoProps) {
  const listaComScroll = alternativas.length > MAX_ALTERNATIVAS_SEM_SCROLL

  return (
    <div
      className={[
        className,
        'flex flex-col gap-2.5',
        listaComScroll ? `${LISTA_SCROLL_HEIGHT_CLASS} rounded-sm pr-1` : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={listaComScroll ? { backgroundColor: colors.white } : undefined}
    >
      {alternativas.map((alt, index) => (
        <div
          key={`${index}-${alt}`}
          className="flex shrink-0 items-center gap-2.5 text-[15px] leading-5"
          style={{ color: colors.black }}
        >
          <span
            aria-hidden
            className="flex size-4 shrink-0 items-center justify-center rounded-full border border-neutral-400"
          />
          <span>{alt}</span>
        </div>
      ))}
    </div>
  )
}
