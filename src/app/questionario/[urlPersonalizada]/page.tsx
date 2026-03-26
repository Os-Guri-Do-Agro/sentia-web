'use client'

import ResponderQuestionarioForm from '@/app/components/questionario/responderQuestionarioForm'
import { useParams } from 'next/navigation'

export default function ResponderQuestionarioPage() {
  const params = useParams()
  const urlPersonalizada = decodeURIComponent(
    typeof params.urlPersonalizada === 'string' ? params.urlPersonalizada : '',
  )

  return <ResponderQuestionarioForm urlPersonalizada={urlPersonalizada} />
}
