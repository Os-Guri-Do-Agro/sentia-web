'use client'

import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import PerguntaRadio from '@/app/components/questionario/tipoPerguntas/perguntaRadio'
import { ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'
import { QUESTIONNAIRE_NEW_MODELO_KEY, type ModeloSelecionado } from '../constants'

const faixaSalarial = [
  'ATÉ R$3 mil',
  'Entre R$3 mil a R$5 mil',
  'Entre R$6 mil a R$10 mil',
  'Entre R$11 mil a R$15 mil',
  'Acima de R$16 mil',
]

const tipoContrato = ['CLT', 'PJ']

function createPergunta(id: string, descricao: string): Pergunta {
  return {
    id,
    descricao,
    questionarioId: 'preview',
    secaoId: null,
    ordem: 1,
    tipo: 'radio',
    createdAt: new Date(),
    updatedAt: null,
    createdBy: null,
    updatedBy: null,
  }
}

function createAlternativas(
  perguntaId: string,
  items: string[],
): Alternativa[] {
  const now = new Date()
  return items.map((descricao, index) => ({
    id: `${perguntaId}-${index}`,
    descricao,
    perguntaId,
    score: null,
    ordem: index + 1,
    createdAt: now,
    updatedAt: null,
    createdBy: null,
    updatedBy: null,
  }))
}

const noopOnChange = () => {}

export default function PreviewSecaoPage() {
  const router = useRouter()
  const [departamentos, setDepartamentos] = useState<string[]>([])

  const perguntaDepartamento = createPergunta(
    'preview-departamento',
    'Em qual departamento você trabalha?',
  )
  const perguntaFaixa = createPergunta(
    'preview-faixa',
    'Qual a sua faixa salarial bruta? (não incluindo benefícios)',
  )
  const perguntaContrato = createPergunta(
    'preview-contrato',
    'Qual o seu tipo de contrato?',
  )

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(QUESTIONNAIRE_NEW_MODELO_KEY)
      if (!raw) return
      const data = JSON.parse(raw) as ModeloSelecionado
      setDepartamentos(data.descricoes ?? [])
    } catch {
      setDepartamentos([])
    }
  }, [])

  return (
    <div className="h-full w-full overflow-y-auto bg-white">
      <div className="mx-auto max-w-[1300px] px-6 py-6">
        <div className="mb-8 flex w-full flex-col text-start">
          <img className="mb-1 h-[34px] w-[34px]" src="/betaProfileMan2.png" alt="" />
          <h1 className="text-[32px] font-bold leading-tight text-black">
            Visualização da seção
          </h1>
          <p className="mt-2 max-w-[720px] text-[16px] leading-snug" style={{ color: colors.gray }}>
            Abaixo a visualização de como a seção &apos;Situação contratual&apos; vai
            aparecer no questionário para os seus colaboradores.
          </p>
        </div>

        <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-5">
          <h2 className="mb-6 flex items-center gap-2 text-[28px] font-bold leading-none text-black">
            <span className="size-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: colors.pinkLight }}>
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M8.25 9.0835V14.0835C8.25 15.0043 8.99583 15.7502 9.91667 15.7502C10.8375 15.7502 11.5833 15.0043 11.5833 14.0835" stroke="#E9448D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8.2487 2.41667V0.75" stroke="#E9448D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path fillRule="evenodd" clipRule="evenodd" d="M0.75 9.08317H15.75C15.465 7.18317 14.6158 5.5965 13.205 4.32484C11.7783 3.05234 10.1275 2.4165 8.25 2.4165C6.3725 2.4165 4.72167 3.05234 3.295 4.32484C1.88417 5.5965 1.035 7.18317 0.75 9.08317Z" stroke="#E9448D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-lg font-semibold truncate">Situação contratual</span>
          </h2>

          <div className="grid gap-10 lg:grid-cols-3">
            <div>
              {departamentos.length ? (
                <PerguntaRadio
                  pergunta={perguntaDepartamento}
                  alternativas={createAlternativas('preview-departamento', departamentos)}
                  value=""
                  onChange={noopOnChange}
                  readOnly
                />
              ) : (
                <>
                  <p className="mb-3 text-[16px] font-semibold leading-tight text-black">
                    Em qual departamento você trabalha?
                  </p>
                  <p className="text-[14px]" style={{ color: colors.grayMuted }}>
                    Nenhum departamento selecionado.
                  </p>
                </>
              )}
            </div>

            <div>
              <PerguntaRadio
                pergunta={perguntaFaixa}
                alternativas={createAlternativas('preview-faixa', faixaSalarial)}
                value=""
                onChange={noopOnChange}
                readOnly
              />
            </div>

            <div>
              <PerguntaRadio
                pergunta={perguntaContrato}
                alternativas={createAlternativas('preview-contrato', tipoContrato)}
                value=""
                onChange={noopOnChange}
                readOnly
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="h-[46px] min-w-[120px] rounded-[8px] border border-[#84D8FC] px-4 text-[16px] font-medium text-[#1DA1F2] cursor-pointer"
          >
            Voltar
          </button>
          <Button
            text="Confirmar"
            icon={ArrowRight}
            iconPosition="right"
            onPress={() => router.push('/questionnaire/new')}
            className="h-[46px] min-w-[140px] px-4 text-[16px] font-medium cursor-pointer"
            style={{ backgroundColor: colors.blueButton }}
          />
        </div>
      </div>
    </div>
  )
}

