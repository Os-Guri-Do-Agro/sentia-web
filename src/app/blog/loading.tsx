import { colors } from '@/app/colors'

export default function BlogLoading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 py-16" role="status" aria-live="polite">
      <div
        className="size-10 animate-spin rounded-full border-2 border-t-transparent"
        style={{ borderColor: colors.grayLight, borderTopColor: colors.black }}
        aria-hidden
      />
      <p className="text-sm font-medium" style={{ color: colors.grayText }}>
        Carregando blog…
      </p>
    </div>
  )
}
