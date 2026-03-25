import { Suspense } from 'react'
import ListQuestionsClient from './ListQuestionsClient'

export default function ListQuestions() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center p-15 text-sm text-neutral-500">
          Carregando…
        </div>
      }
    >
      <ListQuestionsClient />
    </Suspense>
  )
}
