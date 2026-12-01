import { colors } from '@/app/colors'

// APP_ENV vem do next.config (VERCEL_ENV no Vercel, NODE_ENV fora dele).
// Em produção o selo não é renderizado.
const isProducao = process.env.APP_ENV === 'production'

export default function DevBadge() {
  if (isProducao) return null
  return (
    <span
      className="inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[10px] font-semibold leading-none tracking-wide"
      style={{ backgroundColor: colors.pinkBg, color: colors.pinkText }}
      title="Ambiente de desenvolvimento"
    >
      dev
    </span>
  )
}
