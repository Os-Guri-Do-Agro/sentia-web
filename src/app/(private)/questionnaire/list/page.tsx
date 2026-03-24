import Link from 'next/link'
import { colors } from '../../../colors'
import Button from '../../../components/ui/appButton'
import QuestTableList, { Questionario } from '../../../components/ui/questTableList'

const MOCK_QUESTIONS: Questionario[] = [
  { id: 1, nome: 'Time Enfermagem', lancamento: '15 AGO 2025', respostas: '23 respostas', status: 'Até 12/09/25' },
  { id: 2, nome: 'Time Enfermagem', lancamento: '15 AGO 2025', respostas: '23 respostas', status: 'Até 12/09/25' },
  { id: 3, nome: 'Time Enfermagem', lancamento: '13 AGO 2025', respostas: '23 respostas', status: 'Até 12/09/25' },
]

export default function ListQuestions() {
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
        <QuestTableList quests={MOCK_QUESTIONS} />
      </div>
    </div>
  )
}
