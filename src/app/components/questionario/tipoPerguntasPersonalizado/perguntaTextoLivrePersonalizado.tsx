import type { CSSProperties } from 'react'
import { colors } from '@/app/colors'

const TEXTAREA_BG = '#f5f5f5'

const PLACEHOLDER_PADRAO =
  'Eu acho que deveríamos ter férias infinitas e aumento de 100% do salário.. super funcionaria para mim :D Agradeço desde já!'

export type PerguntaTextoLivrePersonalizadoProps = {
  className?: string
  value?: string
  onChange?: (text: string) => void
  placeholder?: string
  maxLength?: number
  readOnly?: boolean
}

/** Prévia de texto livre (resposta aberta) no questionário personalizado. */
export default function PerguntaTextoLivrePersonalizado({
  className = 'mt-4',
  value = '',
  onChange,
  placeholder = PLACEHOLDER_PADRAO,
  maxLength = 500,
  readOnly = true,
}: PerguntaTextoLivrePersonalizadoProps) {
  return (
    <div className={`relative w-full rounded-2xl ${className}`} style={{ backgroundColor: TEXTAREA_BG }}>
      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        rows={5}
        maxLength={maxLength}
        placeholder={placeholder}
        className="w-full min-h-[140px] resize-none rounded-2xl border-0 bg-transparent px-5 pt-5 pb-11 text-sm outline-none placeholder:text-(--textarea-ph) focus-visible:ring-2 focus-visible:ring-black/10"
        style={
          {
            color: colors.black,
            '--textarea-ph': colors.grayMuted,
          } as CSSProperties
        }
        aria-label="Resposta em texto livre"
      />
      <span
        className="pointer-events-none absolute bottom-3 right-4 text-xs tabular-nums select-none"
        style={{ color: colors.grayMuted }}
        aria-live="polite"
      >
        {value.length}/{maxLength}
      </span>
    </div>
  )
}
