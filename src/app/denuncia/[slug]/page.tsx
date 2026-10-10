import CanalPublico from '@/app/components/denuncia/canalPublico'

export default async function DenunciaCanalPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <CanalPublico slug={slug} />
}
