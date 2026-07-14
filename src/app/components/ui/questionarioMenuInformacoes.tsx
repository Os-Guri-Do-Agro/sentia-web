'use client'

import { colors } from '@/app/colors'
import { formatQuestionarioDataDiaMesAnoPtBR } from '@/app/service/questionarioDataFormat'
import moment from 'moment'

type QuestionarioMenuInformacoesProps = {
  createdBy: string | null
  createdAt: string | null
}

export default function QuestionarioMenuInformacoes({
  createdBy,
  createdAt,
}: QuestionarioMenuInformacoesProps) {
  const criador = createdBy?.trim() || '—'
  const dataCriacao = moment(createdAt).format('DD/MM/YYYY')

  return (
    <div className="pt-2">
      <div
        className="w-full rounded-[10px] px-3 py-2.5"
        style={{ backgroundColor: '#f5f5f5' }}
      >
        <p className="mb-2 text-sm font-bold" style={{ color: colors.black }}>
          Informações:
        </p>
        <ul className="list-disc space-y-1 pl-4 text-[12px]" style={{ color: colors.black }}>
          <li>
            <span className="normal">Criado por:</span> {criador}
          </li>
          <li>
            <span className="normal">Data criação:</span> {dataCriacao}
          </li>
        </ul>
      </div>
    </div>
  )
}
