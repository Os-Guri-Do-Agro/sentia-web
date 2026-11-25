import { redirect } from 'next/navigation'

type Props = {
  params: Promise<{ autorSlug: string; n: string }>
}

/** Paginação removida na página do autor — redireciona para o perfil. */
export default async function BlogAutorPageN({ params }: Props) {
  const { autorSlug } = await params
  redirect(`/blog/autor/${autorSlug}`)
}
