import Link from 'next/link'
import { revalidatePath } from 'next/cache'
import { colors } from '../../../colors'
import Button from '../../../components/ui/appButton'
import QuestTableList, { Questionario } from '../../../components/ui/questTableList'
import { getQuestionariosPagined, deleteQuestionario, QuestionarioItem } from '../../../service/quest-service'
import PaginationControls from './PaginationControls'

const PAGE_SIZE = 10

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
}

function mapItem(item: QuestionarioItem): Questionario {
  return {
    id: item.id,
    nome: item.titulo,
    lancamento: formatDate(item.dataInicio),
    status: item.dataFim
      ? `Até ${new Date(item.dataFim).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })}`
      : item.status,
  }
}

export default async function ListQuestions({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam ?? 1))

  const res = await getQuestionariosPagined(page, PAGE_SIZE)
  const quests = res.data.itens.map(mapItem)
  const totalPages = res.data.totalPages

  async function handleDelete(q: Questionario) {
    'use server'
    await deleteQuestionario(q.id)
    revalidatePath('/questionnaire/list')
  }

  return (
    <div className="min-h-screen flex flex-col items-center p-15" style={{ backgroundColor: colors.white }}>
      <div className="flex justify-between items-start gap-2 w-full max-w-6xl mb-8">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: colors.black }}>Seus Relatórios</h2>
          <span style={{ color: colors.gray }}>Lista completa dos seus relatórios 😌</span>
        </div>
        <Link href="/questionnaire/new">
          <Button text="Novo questionário" style={{ backgroundColor: colors.blue }} />
        </Link>
      </div>

      <div className="w-full max-w-6xl">
        <QuestTableList quests={quests} onApagarRelatorio={handleDelete} />

        {totalPages > 1 && (
          <PaginationControls page={page} totalPages={totalPages} />
        )}
      </div>
    </div>
  )
}
