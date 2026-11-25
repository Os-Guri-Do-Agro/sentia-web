import { IconeOndeEstaRisco } from '@/icons/icons'
import { colors } from '@/app/colors'

export function BlogEmptyState() {
  return (
    <div
      className="mt-8 max-w-[50%] rounded-[12px] px-6 py-7"
      style={{ backgroundColor: '#F2F2F2' }}
      role="status"
    >
      <IconeOndeEstaRisco className="mb-4 size-10" aria-hidden />
      <h2 className="text-xl font-bold sm:text-2xl" style={{ color: colors.black }}>
        Nenhum artigo
      </h2>
      <p className="text-sm leading-relaxed sm:text-base" style={{ color: colors.black }}>
        De momento não tem nenhum artigo por aqui, explore outras seções nos &quot;TAGS&quot; ou
        entre em contato.
      </p>
    </div>
  )
}
