'use client'

import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import PerguntaRadio from '@/app/components/questionario/tipoPerguntas/perguntaRadio'
import { ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'
import {
  QUESTIONNAIRE_NEW_DRAFT_KEY,
  QUESTIONNAIRE_NEW_HYDRATE_KEY,
  QUESTIONNAIRE_NEW_MODELO_KEY,
  formatModeloSelecionadoLabel,
  type ModeloSelecionado,
  type QuestionnaireNewDraft,
} from '../constants'
import { nextClient } from '@/app/service/nextClient'
import { toast } from '@heroui/react'
import { useCookies } from 'react-cookie'
import {
  canAccessQuestionarioPersonalizacao,
  questionarioPreviewPersonalizarPath,
} from '@/app/service/questionarioPersonalizacaoAccess'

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

const noopOnChange = () => { }

type CreateQuestionarioResponse = {
  success?: boolean
  data?: { urlPersonalizada?: string }
}

function buildDepartamentosPayload(descricoes: string[]) {
  return descricoes.map((descricao, index) => ({
    descricao,
    ordem: index + 1,
  }))
}

function readDraft(): QuestionnaireNewDraft | null {
  try {
    const raw = sessionStorage.getItem(QUESTIONNAIRE_NEW_DRAFT_KEY)
    if (!raw) return null
    return JSON.parse(raw) as QuestionnaireNewDraft
  } catch {
    return null
  }
}

function readStoredModeloLabel(): string {
  try {
    const raw = sessionStorage.getItem(QUESTIONNAIRE_NEW_MODELO_KEY)
    if (!raw) return ''
    return formatModeloSelecionadoLabel(JSON.parse(raw) as ModeloSelecionado)
  } catch {
    return ''
  }
}

export default function PreviewSecaoPage() {
  const router = useRouter()
  const [cookies] = useCookies(['token'])
  const [departamentos, setDepartamentos] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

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

  async function handleConfirm() {
    const draft = readDraft()
    const titulo = draft?.titulo?.trim() ?? ''
    const dataInicio = draft?.dataInicio ?? null
    const dataFim = draft?.dataFim ?? null

    if (!titulo || !dataInicio || !dataFim) {
      toast.warning('Preencha título e duração antes de confirmar.')
      router.push('/questionnaire/new')
      return
    }

    if (departamentos.length === 0) {
      toast.warning('Selecione pelo menos um departamento.')
      router.push('/questionnaire/new/modelo')
      return
    }

    setLoading(true)
    try {
      const response = await nextClient<CreateQuestionarioResponse>(
        '/api/questionario/create',
        {
          method: 'POST',
          body: JSON.stringify({
            titulo,
            descricao: '',
            status: 'publicado',
            ativo: true,
            tipo: 'NR1_COPSOQ',
            ehModelo: false,
            dataInicio,
            dataFim,
            departamentos: buildDepartamentosPayload(departamentos),
          }),
        },
      )

      if (response?.success) {
        const novaUrl =
          typeof response?.data?.urlPersonalizada === 'string'
            ? response.data.urlPersonalizada
            : ''
        const nextDraft: QuestionnaireNewDraft = {
          titulo: draft?.titulo ?? titulo,
          duracao: draft?.duracao ?? '',
          dataInicio,
          dataFim,
          urlPersonalizada: novaUrl,
          modeloLabel: readStoredModeloLabel(),
        }
        sessionStorage.setItem(QUESTIONNAIRE_NEW_DRAFT_KEY, JSON.stringify(nextDraft))
        sessionStorage.setItem(QUESTIONNAIRE_NEW_HYDRATE_KEY, '1')
        toast.success('Questionário criado com sucesso!')
        if (
          novaUrl.trim() &&
          canAccessQuestionarioPersonalizacao(cookies.token)
        ) {
          router.push(questionarioPreviewPersonalizarPath(novaUrl))
        } else {
          router.push('/questionnaire/new')
        }
      }
    } catch (error) {
      console.error(error)
      toast.danger(
        error instanceof Error ? error.message : 'Erro ao criar questionário.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full w-full overflow-y-auto bg-white">
      <div className="w-full px-3 py-4 md:px-4 md:py-6">
        <div className="mx-auto w-full max-w-[80vw]">
          <div className="mb-6 flex w-full flex-col text-start">
            <img className="mb-1 h-[34px] w-[34px]" src="/betaProfileMan2.png" alt="" />
            <h1 className="text-[32px] font-bold leading-tight text-black">
              Visualização da seção
            </h1>
            <p className="mt-2 text-[16px] leading-snug" style={{ color: colors.gray }}>
              Abaixo a visualização de como a seção &apos;Situação contratual&apos; vai
              aparecer no questionário para os seus colaboradores.
            </p>
          </div>

          <div
            className="rounded-2xl border p-5 shadow-sm md:p-5"
            style={{ backgroundColor: colors.white, borderColor: colors.grayLight }}
          >
            <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="flex size-10 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: colors.pinkLight }}
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 17 17"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M8.25 9.0835V14.0835C8.25 15.0043 8.99583 15.7502 9.91667 15.7502C10.8375 15.7502 11.5833 15.0043 11.5833 14.0835" stroke="#E9448D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M8.2487 2.41667V0.75" stroke="#E9448D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path fillRule="evenodd" clipRule="evenodd" d="M0.75 9.08317H15.75C15.465 7.18317 14.6158 5.5965 13.205 4.32484C11.7783 3.05234 10.1275 2.4165 8.25 2.4165C6.3725 2.4165 4.72167 3.05234 3.295 4.32484C1.88417 5.5965 1.035 7.18317 0.75 9.08317Z" stroke="#E9448D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h2 className="truncate text-lg font-semibold" style={{ color: colors.black }}>
                  Situação contratual
                </h2>
              </div>
            </div>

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
                    <p className="mb-3 block w-full text-sm font-semibold" style={{ color: colors.black }}>
                      Em qual departamento você trabalha?
                    </p>
                    <p className="text-sm" style={{ color: colors.grayMuted }}>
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

          <div className="mt-6 flex justify-end gap-3">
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
              loading={loading}
              onPress={handleConfirm}
              className="h-[46px] min-w-[140px] px-4 text-[16px] font-medium cursor-pointer"
              style={{ backgroundColor: colors.blueButton }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

