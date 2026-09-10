'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Avatar, toast } from '@heroui/react'
import { useCookies } from 'react-cookie'
import { colors } from '@/app/colors'
import Button from '@/app/components/ui/appButton'
import AppLoading from '@/app/components/ui/appLoading'
import PerguntaFieldPersonalizado from '@/app/components/questionario/perguntaFieldPersonalizado'
import {
  materialIconClassName,
  parseReferenciaIconeMaterial,
} from '@/app/components/questionario/secaoIconeMaterial'
import {
  sortAlternativas,
  sortByOrdem,
} from '@/app/components/questionario/questionarioRespostaUtils'
import { ESCALA_REACAO_LABELS } from '@/app/components/questionario/tipoPerguntasPersonalizado/escalaReacaoPersonalizado'
import {
  getUserClaimsFromToken,
  initialsFromName,
} from '@/app/service/decodeJwtPayload'
import { NextClientError, nextClient } from '@/app/service/nextClient'
import {
  isTipoPerguntaPersonalizado,
  type TipoPerguntaPersonalizadoId,
} from '@/stores/questionarioPersonalizadoTipos'
import type { Alternativa } from '@/types/models/alternativa'
import type { Pergunta } from '@/types/models/pergunta'
import type { Questionario } from '@/types/models/questionario'
import type { Secao } from '@/types/models/secao'
import PublicarQuestionarioPersonalizadoModal from '../../personalizado/PublicarQuestionarioPersonalizadoModal'
import {
  isQuestionnaireTemplatePredefinidoId,
  tituloTemplatePredefinido,
  type QuestionnaireTemplatePredefinidoId,
} from '../../constants'

type ApiEnvelope<T> = { success?: boolean; data?: T }

function sanitizeSvg(svg: string) {
  return svg
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '')
}

function normalizeSvgMarkup(svg: string) {
  return sanitizeSvg(svg)
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .trim()
}

function unwrapModelo(resp: unknown): Questionario | null {
  if (!resp || typeof resp !== 'object') return null
  const o = resp as Record<string, unknown>
  if (o.data != null && typeof o.data === 'object' && !Array.isArray(o.data)) {
    return o.data as Questionario
  }
  if ('titulo' in o || 'secaos' in o || 'perguntas' in o || 'tipo' in o) {
    return resp as Questionario
  }
  return null
}

function isEscalaNumericaAlternativas(alts: Alternativa[]): boolean {
  if (alts.length < 2) return false
  return alts.every((a) => /^\d+$/.test(a.descricao.trim()))
}

function isEscalaReacaoAlternativas(alts: Alternativa[]): boolean {
  if (alts.length !== ESCALA_REACAO_LABELS.length) return false
  const labels = new Set(ESCALA_REACAO_LABELS.map((l) => l.toLowerCase()))
  return alts.every((a) => labels.has(a.descricao.trim().toLowerCase()))
}

/** Mapeia tipo da API do modelo → tipo dos componentes personalizados. */
function mapTipoParaPersonalizado(
  pergunta: Pergunta,
  alternativas: Alternativa[],
  layout: 'enps' | 'secao' | 'grid',
): TipoPerguntaPersonalizadoId {
  const tipoRaw = (pergunta.tipo ?? '').trim()
  if (isTipoPerguntaPersonalizado(tipoRaw)) return tipoRaw

  const tipo = tipoRaw.toLowerCase().replace(/_/g, '-')
  if (
    layout === 'enps' ||
    tipo === 'escala-numerica' ||
    tipo === 'enps' ||
    isEscalaNumericaAlternativas(alternativas)
  ) {
    return 'escala-numerica'
  }
  if (
    tipo === 'sentimentohoje' ||
    tipo === 'sentimento' ||
    tipo === 'escala-reacao' ||
    isEscalaReacaoAlternativas(alternativas)
  ) {
    return 'escala-reacao'
  }
  if (tipo === 'checkbox' || tipo === 'multipla-escolha') return 'checkbox'
  if (
    tipo === 'textarea' ||
    tipo === 'text' ||
    tipo === 'texto' ||
    tipo === 'texto-livre' ||
    tipo === 'sugestao'
  ) {
    return 'texto-livre'
  }
  if (alternativas.length > 0) return 'radio'
  return 'texto-livre'
}

function buildSecoes(modelo: Questionario): Secao[] {
  const secaos = sortByOrdem(modelo.secaos ?? [])
  const perguntasRoot = sortByOrdem(modelo.perguntas ?? [])

  if (secaos.length > 0) {
    return secaos.map((secao) => {
      const daSecao = sortByOrdem(
        (secao.perguntas?.length
          ? secao.perguntas
          : perguntasRoot.filter((p) => p.secaoId === secao.id)
        ).map((p) => ({
          ...p,
          alternativas: sortAlternativas(p.alternativas ?? []),
        })),
      )
      return { ...secao, perguntas: daSecao }
    })
  }

  if (perguntasRoot.length === 0) return []

  return [
    {
      id: '__root__',
      nome: null,
      descricao: null,
      icone: null,
      ordem: 1,
      questionarioId: modelo.id,
      createdAt: modelo.createdAt,
      updatedAt: null,
      createdBy: null,
      updatedBy: null,
      perguntas: perguntasRoot.map((p) => ({
        ...p,
        alternativas: sortAlternativas(p.alternativas ?? []),
      })),
    },
  ]
}

function SecaoIcone({ icone }: { icone?: string | null }) {
  if (!icone?.trim()) return null

  const material = parseReferenciaIconeMaterial(icone)
  const markup = !material ? normalizeSvgMarkup(icone) : ''
  const ehSvg = markup.toLowerCase().includes('<svg')
  if (!material && !ehSvg) return null

  return (
    <div
      className="flex size-10 shrink-0 items-center justify-center rounded-full"
      style={{ backgroundColor: '#F5F5F5' }}
    >
      {material ? (
        <i
          className={`${materialIconClassName(material.style)} text-[20px] leading-none`}
          style={{ color: colors.gray }}
          aria-hidden
        >
          {material.glyphName}
        </i>
      ) : (
        <div
          className="size-5 [&>svg]:h-full [&>svg]:w-full"
          aria-hidden
          dangerouslySetInnerHTML={{ __html: markup }}
        />
      )}
    </div>
  )
}

function PerguntaTemplatePreview({
  pergunta,
  layout,
  centered = false,
}: {
  pergunta: Pergunta
  layout: 'enps' | 'secao' | 'grid'
  /** Centraliza título + campo (seções com 1 pergunta). */
  centered?: boolean
}) {
  const alternativas = sortAlternativas(pergunta.alternativas ?? [])
  const tipo = mapTipoParaPersonalizado(pergunta, alternativas, layout)
  const opcoes = alternativas.map((a) => ({ id: a.id, descricao: a.descricao }))
  const tituloClass =
    layout === 'grid'
      ? 'text-[15px] font-bold leading-snug'
      : 'text-[18px] font-bold leading-snug'

  return (
    <div
      className={`flex min-w-0 w-full flex-col ${centered ? 'items-center text-center' : ''}`}
    >
      <p className={tituloClass} style={{ color: colors.black }}>
        {pergunta.descricao}
      </p>
      {pergunta.subTitulo?.trim() ? (
        <p className="mt-1 text-[14px] leading-snug" style={{ color: '#444444' }}>
          {pergunta.subTitulo.trim()}
        </p>
      ) : null}
      <div
        className={
          centered && (tipo === 'radio' || tipo === 'checkbox' || tipo === 'escala-reacao')
            ? 'w-fit max-w-full text-left'
            : 'w-full'
        }
      >
        <PerguntaFieldPersonalizado
          tipo={tipo}
          opcoes={opcoes}
          perguntaId={pergunta.id}
          readOnly
        />
      </div>
    </div>
  )
}

export default function PreviaTemplateQuestionarioPage() {
  const router = useRouter()
  const params = useParams<{ tipo: string }>()
  const [cookies] = useCookies(['token'])

  const tipoParam = typeof params.tipo === 'string' ? params.tipo.trim().toUpperCase() : ''
  const tipoValido = isQuestionnaireTemplatePredefinidoId(tipoParam)
    ? (tipoParam as QuestionnaireTemplatePredefinidoId)
    : null

  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [modelo, setModelo] = useState<Questionario | null>(null)
  const [titulo, setTitulo] = useState('')
  const [publicarAberto, setPublicarAberto] = useState(false)
  const [publicando, setPublicando] = useState(false)

  useEffect(() => {
    if (!tipoValido) {
      router.replace('/questionnaire/new/personalizado')
      return
    }

    let cancelled = false
      ; (async () => {
        setLoading(true)
        setErro(null)
        try {
          const resp = await nextClient<ApiEnvelope<Questionario> | Questionario>(
            `/api/questionario/modelo/${encodeURIComponent(tipoValido)}`,
          )
          if (cancelled) return
          const data = unwrapModelo(resp)
          if (!data) {
            setErro('Modelo não encontrado.')
            setModelo(null)
            return
          }
          setModelo(data)
          setTitulo(data.titulo?.trim() || tituloTemplatePredefinido(tipoValido))
        } catch (e) {
          if (cancelled) return
          setErro(
            e instanceof NextClientError
              ? e.message
              : e instanceof Error
                ? e.message
                : 'Não foi possível carregar o template.',
          )
          setModelo(null)
        } finally {
          if (!cancelled) setLoading(false)
        }
      })()

    return () => {
      cancelled = true
    }
  }, [tipoValido, router])

  const secoes = useMemo(() => (modelo ? buildSecoes(modelo) : []), [modelo])
  const totalSecoes = secoes.length

  const claims = getUserClaimsFromToken(cookies.token)
  const nomeUsuario = claims.name?.trim() || 'Usuário'
  const emailUsuario = claims.email?.trim() || ''
  const iniciais = initialsFromName(claims.name)

  async function handlePublicar(payload: {
    titulo: string
    dataInicio: string
    dataFim: string
  }) {
    if (!tipoValido || publicando) return
    setPublicando(true)
    try {
      const offsetMinutos = -new Date().getTimezoneOffset()
      const sign = offsetMinutos >= 0 ? '+' : '-'
      const abs = Math.abs(offsetMinutos)
      const offset = `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`
      const diaInicio = payload.dataInicio.slice(0, 10)
      const diaFim = payload.dataFim.slice(0, 10)

      await nextClient('/api/questionario/create', {
        method: 'POST',
        body: JSON.stringify({
          titulo: payload.titulo.trim(),
          status: 'publicado',
          ativo: true,
          tipo: tipoValido,
          dataInicio: `${diaInicio}T00:00:00${offset}`,
          dataFim: `${diaFim}T23:59:59${offset}`,
        }),
      })
      toast.success(`“${payload.titulo}” publicado.`)
      setPublicarAberto(false)
      router.push('/home')
    } catch (e) {
      toast.danger(
        e instanceof NextClientError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Não foi possível publicar o questionário.',
      )
    } finally {
      setPublicando(false)
    }
  }

  if (!tipoValido || loading) {
    return (
      <div className="flex min-h-[40vh] w-full items-center justify-center bg-white">
        <AppLoading />
      </div>
    )
  }

  if (erro || !modelo) {
    return (
      <div className="flex min-h-[40vh] w-full flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="text-[15px]" style={{ color: colors.pink }}>
          {erro || 'Modelo não encontrado.'}
        </p>
        <Button
          text="Voltar"
          className="h-11 min-w-[120px]"
          style={{ backgroundColor: colors.black }}
          onPress={() => router.push('/questionnaire/new/personalizado')}
        />
      </div>
    )
  }

  return (
    <div className="min-h-full w-full bg-white px-6 py-8 md:px-10 lg:px-12">
      <div className="mx-auto w-full max-w-[1100px]">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <h1
              className="min-w-0 text-[28px] font-bold leading-tight md:text-[32px]"
              style={{ color: colors.black }}
            >
              {titulo.trim() || tituloTemplatePredefinido(tipoValido)}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-3" aria-label="Usuário logado">
            <Avatar size="sm">
              <Avatar.Fallback className="text-xs font-semibold" delayMs={0}>
                {iniciais}
              </Avatar.Fallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold leading-tight" style={{ color: colors.black }}>
                {nomeUsuario}
              </p>
              {emailUsuario ? (
                <p className="truncate text-[13px] leading-tight" style={{ color: colors.grayMuted }}>
                  {emailUsuario}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {secoes.map((secao, secaoIdx) => {
            const perguntas = secao.perguntas ?? []
            const umaPergunta = perguntas.length === 1
            const variasPerguntas = perguntas.length >= 2
            const gridClima = tipoValido === 'PESQUISA_CLIMA' || perguntas.length >= 3
            const tituloSecao = secao.nome?.trim() || secao.descricao?.trim() || ''
            const maxWUmaPergunta =
              tipoValido === 'ENPS' ? 'max-w-[550px]' : 'max-w-[450px]'

            return (
              <section
                key={secao.id || `secao-${secaoIdx}`}
                className="rounded-[12px] border bg-white p-5 md:p-6"
                style={{ borderColor: '#e5e7eb' }}
              >
                <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <SecaoIcone icone={secao.icone} />
                    {tituloSecao ? (
                      <h2 className="truncate text-[18px] font-bold" style={{ color: colors.black }}>
                        {tituloSecao}
                      </h2>
                    ) : null}
                  </div>
                  <p className="shrink-0 text-[14px] font-medium" style={{ color: colors.grayMuted }}>
                    {secaoIdx + 1} de {totalSecoes}
                  </p>
                </div>

                {gridClima && variasPerguntas ? (
                  <div className="grid grid-cols-1 items-start gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                    {perguntas.map((pergunta) => (
                      <PerguntaTemplatePreview
                        key={pergunta.id}
                        pergunta={pergunta}
                        layout="grid"
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    className={
                      umaPergunta ? `mx-auto w-full ${maxWUmaPergunta}` : 'space-y-8'
                    }
                  >
                    {perguntas.map((pergunta) => (
                      <PerguntaTemplatePreview
                        key={pergunta.id}
                        pergunta={pergunta}
                        layout={tipoValido === 'ENPS' ? 'enps' : 'secao'}
                        centered={umaPergunta}
                      />
                    ))}
                  </div>
                )}
              </section>
            )
          })}
        </div>

        <div className="mt-8 flex justify-end">
          <Button
            text="Publicar questionário"
            className="h-[46px] min-w-[200px] text-[16px] font-medium"
            style={{ backgroundColor: colors.black }}
            onPress={() => setPublicarAberto(true)}
          />
        </div>
      </div>

      <PublicarQuestionarioPersonalizadoModal
        isOpen={publicarAberto}
        isPending={publicando}
        onClose={() => {
          if (!publicando) setPublicarAberto(false)
        }}
        onPublicar={handlePublicar}
      />
    </div>
  )
}
