import type { CSSProperties } from 'react'
import { colors } from '@/app/colors'

const TEXTAREA_BG = '#f5f5f5'

const PLACEHOLDER_PADRAO =
  'Digite sua resposta aqui...'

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
    <div className={`relative w-full rounded-xl ${className}`} style={{ backgroundColor: TEXTAREA_BG }}>
      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        rows={5}
        maxLength={maxLength}
        placeholder={placeholder}
        className="w-full min-h-[140px] resize-none rounded-xl border-0 bg-transparent px-5 pt-5 pb-11 text-sm outline-none ring-0 placeholder:text-(--textarea-ph) focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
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
