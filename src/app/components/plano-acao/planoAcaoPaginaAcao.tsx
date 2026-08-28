'use client'

import Image from 'next/image'
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useCookies } from 'react-cookie'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { Eye, Loader2, Paperclip, Pencil, RefreshCw, Trash2, TriangleAlert, X } from 'lucide-react'
import { Modal, toast } from '@heroui/react'
import { colors } from '@/app/colors'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import AppLoading from '@/app/components/ui/appLoading'
import RadioPopoverSelect from '@/app/components/ui/radioPopoverSelect'
import type { PlanoAcaoContexto } from '@/app/components/plano-acao/planoAcaoPaths'
import { voltarHrefPlanoAcaoDetalhe } from '@/app/components/plano-acao/planoAcaoPaths'
import CampoDataDiaMesAno from '@/app/(private)/relatorio/[questionarioId]/planos/campoDataDiaMesAno'
import CampoResponsavelAcao from '@/app/(private)/relatorio/[questionarioId]/planos/campoResponsavelAcao'
import {
  acaoSemStatusIniciado,
  classesBadgeOrigem,
  classesBadgeStatus,
  dataInputParaIso,
  dataRevisaoValida,
  extrairData,
  formatarDataPtBR,
  isoParaDataDiaMesAno,
  labelBadgeStatus,
  nomeResponsavelAcao,
  OPCOES_STATUS_ACAO,
} from '@/app/(private)/relatorio/[questionarioId]/planos/planosUtils'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import { registrarCtaAnexarDocumentos } from '@/app/service/registrarUsoPlataforma'
import { dataEmissaoRelatorioHoje } from '@/app/service/questionarioDataFormat'
import type { AcessoVinculo } from '@/types/api/acesso-vinculos'
import type { PlanoAcaoGetResponse } from '@/types/api/plano-acao'
import type { PlanoAcaoArquivo } from '@/types/api/plano-acao-arquivo'
import type { OrigemPlanoAcaoAcao } from '@/types/models/origem-plano-acao-acao'
import type { ResponsavelVinculoPlanoAcao } from '@/types/models/plano-acao-acao'
import type { StatusPlanoAcaoAcao } from '@/types/models/status-plano-acao-acao'

const modalInputClass =
  'w-full rounded-lg border border-[#1DA1F2]/70 bg-white py-2.5 pl-3 pr-10 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-[#1DA1F2] focus:ring-2 focus:ring-[#1DA1F2]/15'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const MAX_ANEXOS = 10
const EXTENSOES_PERMITIDAS = new Set(['.pdf', '.png', '.jpg', '.jpeg'])
const FILE_INPUT_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png'

type PlanoAcaoLinha = {
  id: string
  descricao: string | null
  origem: OrigemPlanoAcaoAcao
  responsavel: string | null
  prazo: string | Date | null
  status: StatusPlanoAcaoAcao | null
  usuarioEmpresaId?: string | null
  usuarioCentroCustoId?: string | null
  responsavelVinculo?: ResponsavelVinculoPlanoAcao | null
}

function isOrigem(valor: unknown): valor is OrigemPlanoAcaoAcao {
  return valor === 'AUTO' || valor === 'MANUAL'
}

function isStatus(valor: unknown): valor is StatusPlanoAcaoAcao {
  return valor === 'EM_CURSO' || valor === 'CONCLUIDA' || valor === 'ATRASADA'
}

function mapearLinha(raw: unknown): PlanoAcaoLinha | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const id = typeof o.id === 'string' ? o.id : ''
  if (!id) return null
  const descricao =
    typeof o.descricao === 'string' ? o.descricao : o.descricao == null ? null : String(o.descricao)
  return {
    id,
    descricao,
    origem: isOrigem(o.origem) ? o.origem : 'AUTO',
    responsavel: typeof o.responsavel === 'string' ? o.responsavel : null,
    prazo: (o.prazo as string | Date | null) ?? null,
    status: isStatus(o.status) ? o.status : null,
    usuarioEmpresaId: typeof o.usuarioEmpresaId === 'string' ? o.usuarioEmpresaId : null,
    usuarioCentroCustoId:
      typeof o.usuarioCentroCustoId === 'string' ? o.usuarioCentroCustoId : null,
    responsavelVinculo: (o.responsavelVinculo as ResponsavelVinculoPlanoAcao | null) ?? null,
  }
}

function desembrulharPayload(raw: unknown): Record<string, unknown> | null {
  const data = extrairData(raw)
  if (!data || typeof data !== 'object') return null
  const o = data as Record<string, unknown>
  const item = o.acao ?? o.plano ?? data
  if (!item || typeof item !== 'object') return null
  return item as Record<string, unknown>
}

function desembrulharItem(raw: unknown): PlanoAcaoLinha | null {
  return mapearLinha(desembrulharPayload(raw))
}

function mapearArquivo(raw: unknown): PlanoAcaoArquivo | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const id = typeof o.id === 'string' ? o.id : ''
  if (!id) return null
  const nomeArquivo =
    typeof o.nomeArquivo === 'string' && o.nomeArquivo.trim()
      ? o.nomeArquivo
      : 'Arquivo'
  return {
    id,
    storagePath: typeof o.storagePath === 'string' ? o.storagePath : '',
    nomeArquivo,
    contentType: typeof o.contentType === 'string' ? o.contentType : '',
    tamanhoBytes: typeof o.tamanhoBytes === 'number' ? o.tamanhoBytes : 0,
    createdAt: typeof o.createdAt === 'string' ? o.createdAt : '',
    updatedAt: typeof o.updatedAt === 'string' ? o.updatedAt : null,
    createdBy: typeof o.createdBy === 'string' ? o.createdBy : null,
    updatedBy: typeof o.updatedBy === 'string' ? o.updatedBy : null,
    arquivoUrl: typeof o.arquivoUrl === 'string' ? o.arquivoUrl : '',
    planoAcaoAcaoId: typeof o.planoAcaoAcaoId === 'string' ? o.planoAcaoAcaoId : undefined,
    planoAcaoDocumentoTrabalhistaId:
      typeof o.planoAcaoDocumentoTrabalhistaId === 'string'
        ? o.planoAcaoDocumentoTrabalhistaId
        : undefined,
    planoAcaoRelatorioSemestralId:
      typeof o.planoAcaoRelatorioSemestralId === 'string'
        ? o.planoAcaoRelatorioSemestralId
        : undefined,
    planoAcaoInsightsRiscosId:
      typeof o.planoAcaoInsightsRiscosId === 'string' ? o.planoAcaoInsightsRiscosId : undefined,
  }
}

function normalizarArquivos(raw: unknown): PlanoAcaoArquivo[] {
  const data = extrairData(raw)
  const lista = Array.isArray(data)
    ? data
    : data && typeof data === 'object' && Array.isArray((data as { arquivos?: unknown }).arquivos)
      ? (data as { arquivos: unknown[] }).arquivos
      : []
  return lista.map(mapearArquivo).filter((d): d is PlanoAcaoArquivo => d != null)
}

function arquivosDoPayload(raw: unknown): PlanoAcaoArquivo[] | null {
  const item = desembrulharPayload(raw)
  if (!item || !Array.isArray(item.arquivos)) return null
  return item.arquivos.map(mapearArquivo).filter((d): d is PlanoAcaoArquivo => d != null)
}

function extensaoArquivo(nome: string): string {
  const ponto = nome.lastIndexOf('.')
  return ponto >= 0 ? nome.slice(ponto).toLowerCase() : ''
}

function formatFileSize(size: number): string {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))}K`
  return `${(size / (1024 * 1024)).toFixed(1)}MB`
}

function displayName(name: string): string {
  return name.replace(/\.(pdf|png|jpe?g)$/i, '')
}

function ehPdf(arquivo: PlanoAcaoArquivo): boolean {
  return (
    arquivo.contentType === 'application/pdf' ||
    arquivo.nomeArquivo.toLowerCase().endsWith('.pdf')
  )
}

function ehImagem(arquivo: PlanoAcaoArquivo): boolean {
  return (
    arquivo.contentType.startsWith('image/') ||
    /\.(png|jpe?g)$/i.test(arquivo.nomeArquivo)
  )
}

function rotasDoContexto(
  contexto: PlanoAcaoContexto,
  acaoId: string,
  questionarioId: string,
): {
  itemUrl: string
  listUrl: string
  arquivosUrl: string
  arquivoUrl: (arquivoId: string) => string
  podeExcluir: boolean
  descricaoEditavel: boolean
} {
  const id = encodeURIComponent(acaoId)
  if (contexto === 'relatorio') {
    return {
      itemUrl: `/api/plano-acao/acoes/${id}`,
      listUrl: `/api/plano-acao/questionario/${encodeURIComponent(questionarioId)}`,
      arquivosUrl: `/api/plano-acao/acoes/${id}/arquivos`,
      arquivoUrl: (arquivoId) =>
        `/api/plano-acao/acoes/${id}/arquivos/${encodeURIComponent(arquivoId)}`,
      podeExcluir: true,
      descricaoEditavel: true,
    }
  }
  if (contexto === 'documentos-trabalhistas') {
    return {
      itemUrl: `/api/documento-trabalhista/empresa/plano-acao/${id}`,
      listUrl: '/api/documento-trabalhista/empresa/plano-acao',
      arquivosUrl: `/api/documento-trabalhista/empresa/plano-acao/${id}/arquivos`,
      arquivoUrl: (arquivoId) =>
        `/api/documento-trabalhista/empresa/plano-acao/${id}/arquivos/${encodeURIComponent(arquivoId)}`,
      podeExcluir: false,
      descricaoEditavel: false,
    }
  }
  if (contexto === 'transparencia-salarial') {
    const data = encodeURIComponent(dataEmissaoRelatorioHoje())
    return {
      itemUrl: `/api/relatorio-semestral/empresa/plano-acao/${id}`,
      listUrl: `/api/relatorio-semestral/empresa/plano-acao?data=${data}`,
      arquivosUrl: `/api/relatorio-semestral/empresa/plano-acao/${id}/arquivos`,
      arquivoUrl: (arquivoId) =>
        `/api/relatorio-semestral/empresa/plano-acao/${id}/arquivos/${encodeURIComponent(arquivoId)}`,
      podeExcluir: false,
      descricaoEditavel: false,
    }
  }
  return {
    itemUrl: `/api/questionario/insights-riscos/plano-acao/${id}`,
    listUrl: '/api/questionario/insights-riscos/plano-acao',
    arquivosUrl: `/api/questionario/insights-riscos/plano-acao/${id}/arquivos`,
    arquivoUrl: (arquivoId) =>
      `/api/questionario/insights-riscos/plano-acao/${id}/arquivos/${encodeURIComponent(arquivoId)}`,
    podeExcluir: true,
    descricaoEditavel: false,
  }
}

async function buscarNaLista(
  contexto: PlanoAcaoContexto,
  listUrl: string,
  acaoId: string,
): Promise<{ acao: PlanoAcaoLinha; arquivos: PlanoAcaoArquivo[] | null } | null> {
  if (contexto === 'relatorio') {
    const raw = await nextClient<PlanoAcaoGetResponse | { data: PlanoAcaoGetResponse }>(listUrl)
    const payload = extrairData(raw)
    const item = payload?.plano?.acoes?.find((acao) => acao.id === acaoId)
    const acao = item ? mapearLinha(item) : null
    if (!acao) return null
    return { acao, arquivos: arquivosDoPayload(item) }
  }
  const raw = await nextClient<{ planos?: unknown[] } | { data: { planos?: unknown[] } }>(listUrl)
  const payload = extrairData(raw)
  const item = Array.isArray(payload?.planos)
    ? payload.planos.find((plano) => mapearLinha(plano)?.id === acaoId)
    : null
  const acao = mapearLinha(item)
  if (!acao) return null
  return { acao, arquivos: arquivosDoPayload(item) }
}

export default function PlanoAcaoPaginaAcao({ contexto }: { contexto: PlanoAcaoContexto }) {
  const params = useParams()
  const router = useRouter()
  const pathname = usePathname()
  const [cookies] = useCookies(['token'])
  const fileRef = useRef<HTMLInputElement>(null)

  const acaoId = useMemo(() => {
    if (contexto === 'relatorio') {
      return typeof params.acaoId === 'string' ? params.acaoId : ''
    }
    return typeof params.planoAcaoId === 'string' ? params.planoAcaoId : ''
  }, [contexto, params.acaoId, params.planoAcaoId])

  const questionarioId = useMemo(
    () => (typeof params.questionarioId === 'string' ? params.questionarioId : ''),
    [params.questionarioId],
  )

  const escopoCentroCusto = useMemo(
    () => Boolean(getUserClaimsFromToken(cookies.token).centroCustoId),
    [cookies.token],
  )

  const rotas = useMemo(
    () => rotasDoContexto(contexto, acaoId, questionarioId),
    [contexto, acaoId, questionarioId],
  )

  const voltarHref = voltarHrefPlanoAcaoDetalhe(pathname)

  const [acao, setAcao] = useState<PlanoAcaoLinha | null>(null)
  const [arquivos, setArquivos] = useState<PlanoAcaoArquivo[]>([])
  const [vinculos, setVinculos] = useState<AcessoVinculo[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [enviandoArquivo, setEnviandoArquivo] = useState(false)
  const [modalAcao, setModalAcao] = useState(false)
  const [confirmarExclusao, setConfirmarExclusao] = useState(false)
  const [arquivoParaVisualizar, setArquivoParaVisualizar] = useState<PlanoAcaoArquivo | null>(null)
  const [arquivoParaExcluir, setArquivoParaExcluir] = useState<PlanoAcaoArquivo | null>(null)
  const [visualizandoId, setVisualizandoId] = useState<string | null>(null)
  const [acaoForm, setAcaoForm] = useState({
    descricao: '',
    responsavel: '',
    responsavelVinculoId: null as string | null,
    prazo: '',
    status: null as StatusPlanoAcaoAcao | null,
  })

  const podeSalvarAcao = useMemo(() => {
    const descricaoOk = rotas.descricaoEditavel ? Boolean(acaoForm.descricao.trim()) : true
    return Boolean(descricaoOk && acaoForm.responsavel.trim() && dataRevisaoValida(acaoForm.prazo))
  }, [acaoForm, rotas.descricaoEditavel])

  const carregarVinculos = useCallback(async () => {
    try {
      const raw = await nextClient<AcessoVinculo[] | { data: AcessoVinculo[] }>('/api/acesso/vinculos')
      const lista = extrairData(raw)
      setVinculos(Array.isArray(lista) ? lista : [])
    } catch {
      setVinculos([])
    }
  }, [])

  const carregarArquivos = useCallback(async (): Promise<PlanoAcaoArquivo[]> => {
    if (!acaoId) return []
    try {
      const raw = await nextClient<unknown>(rotas.arquivosUrl)
      const lista = normalizarArquivos(raw)
      setArquivos(lista)
      return lista
    } catch {
      setArquivos([])
      return []
    }
  }, [acaoId, rotas.arquivosUrl])

  const carregarAcao = useCallback(async (opts?: { silencioso?: boolean }) => {
    if (!acaoId) return
    if (!opts?.silencioso) setLoading(true)
    setErro(null)
    try {
      let encontrada: PlanoAcaoLinha | null = null
      let arquivosEncontrados: PlanoAcaoArquivo[] | null = null
      try {
        const raw = await nextClient<unknown>(rotas.itemUrl)
        encontrada = desembrulharItem(raw)
        arquivosEncontrados = arquivosDoPayload(raw)
      } catch {
        encontrada = null
      }
      if (!encontrada) {
        if (contexto === 'insights-riscos') {
          try {
            const dataReferencia = encodeURIComponent(dataEmissaoRelatorioHoje())
            await nextClient(`/api/questionario/insights-riscos?dataReferencia=${dataReferencia}`)
          } catch {
            // ensure opcional
          }
        }
        const daLista = await buscarNaLista(contexto, rotas.listUrl, acaoId)
        encontrada = daLista?.acao ?? null
        arquivosEncontrados = daLista?.arquivos ?? null
      }
      if (!encontrada) {
        setAcao(null)
        setArquivos([])
        setErro('Ação não encontrada.')
        return
      }
      setAcao(encontrada)
      if (arquivosEncontrados) {
        setArquivos(arquivosEncontrados)
      } else {
        await carregarArquivos()
      }
    } catch (e) {
      setAcao(null)
      setErro(extrairMensagemErro(e, 'Não foi possível carregar a ação'))
    } finally {
      setLoading(false)
    }
  }, [acaoId, contexto, rotas.itemUrl, rotas.listUrl, carregarArquivos])

  useEffect(() => {
    void carregarVinculos()
    void carregarAcao()
  }, [carregarVinculos, carregarAcao])

  function abrirEditar() {
    if (!acao) return
    setAcaoForm({
      descricao: acao.descricao?.trim() ?? '',
      responsavel: nomeResponsavelAcao(acao),
      responsavelVinculoId: acao.responsavelVinculo?.id?.trim() || null,
      prazo: isoParaDataDiaMesAno(acao.prazo),
      status: acao.status === 'ATRASADA' ? 'EM_CURSO' : acao.status ?? null,
    })
    setModalAcao(true)
  }

  function camposVinculoPatch(): {
    usuarioEmpresaId: string | null
    usuarioCentroCustoId: string | null
  } {
    const vinculoId = acaoForm.responsavelVinculoId
    if (!vinculoId) {
      return { usuarioEmpresaId: null, usuarioCentroCustoId: null }
    }
    return escopoCentroCusto
      ? { usuarioCentroCustoId: vinculoId, usuarioEmpresaId: null }
      : { usuarioEmpresaId: vinculoId, usuarioCentroCustoId: null }
  }

  async function submitAcao(e: FormEvent) {
    e.preventDefault()
    if (!acao) return
    if (!acaoForm.responsavel.trim() || !acaoForm.prazo) {
      toast.warning('Preencha responsável e prazo.')
      return
    }
    if (rotas.descricaoEditavel && !acaoForm.descricao.trim()) {
      toast.warning('Preencha a descrição da ação.')
      return
    }

    setSalvando(true)
    try {
      const selecionouVinculo = Boolean(acaoForm.responsavelVinculoId)
      const body: Record<string, unknown> = {
        responsavel: selecionouVinculo ? null : acaoForm.responsavel.trim(),
        prazo: dataInputParaIso(acaoForm.prazo) || null,
        status: acaoForm.status,
        ...camposVinculoPatch(),
      }
      if (rotas.descricaoEditavel) {
        body.descricao = acaoForm.descricao.trim()
      }
      const raw = await nextClient<unknown>(rotas.itemUrl, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
      const atualizada = desembrulharItem(raw)
      if (atualizada) {
        setAcao(atualizada)
      } else {
        await carregarAcao({ silencioso: true })
      }
      toast.success('Ação atualizada.')
      setModalAcao(false)
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao salvar ação'))
    } finally {
      setSalvando(false)
    }
  }

  async function confirmarExclusaoAcao() {
    if (!acao) return
    await nextClient(rotas.itemUrl, { method: 'DELETE' })
    toast.success('Tarefa removida.')
    router.push(voltarHref)
  }

  function abrirSeletorArquivo() {
    if (arquivos.length >= MAX_ANEXOS) {
      toast.warning(`Cada ação pode ter no máximo ${MAX_ANEXOS} anexos.`)
      return
    }
    registrarCtaAnexarDocumentos()
    fileRef.current?.click()
  }

  async function onArquivoSelecionado(fileList: FileList | null) {
    const file = fileList?.[0]
    if (fileRef.current) fileRef.current.value = ''
    if (!file || !acao) return
    if (!EXTENSOES_PERMITIDAS.has(extensaoArquivo(file.name))) {
      toast.danger(`"${file.name}" não é permitido. Use PDF, PNG, JPG ou JPEG.`)
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.danger(`"${file.name}" excede o limite de 10 MB.`)
      return
    }
    if (arquivos.length >= MAX_ANEXOS) {
      toast.warning(`Cada ação pode ter no máximo ${MAX_ANEXOS} anexos.`)
      return
    }
    setEnviandoArquivo(true)
    try {
      const formData = new FormData()
      formData.append('arquivo', file)
      const raw = await nextClient<unknown>(rotas.arquivosUrl, { method: 'POST', body: formData })
      const criado = mapearArquivo(extrairData(raw))
      if (criado) {
        setArquivos((atual) => [criado, ...atual.filter((item) => item.id !== criado.id)])
      } else {
        await carregarArquivos()
      }
      toast.success('Documento anexado.')
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao anexar documento'))
    } finally {
      setEnviandoArquivo(false)
    }
  }

  async function visualizarArquivo(arquivo: PlanoAcaoArquivo) {
    setVisualizandoId(arquivo.id)
    try {
      const lista = await carregarArquivos()
      const item = lista.find((atual) => atual.id === arquivo.id)
      if (!item?.arquivoUrl) {
        toast.danger('Não foi possível abrir o arquivo. Tente novamente.')
        return
      }
      setArquivoParaVisualizar(item)
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Não foi possível abrir o arquivo.'))
    } finally {
      setVisualizandoId(null)
    }
  }

  async function confirmarExclusaoArquivo() {
    if (!arquivoParaExcluir) return
    await nextClient(rotas.arquivoUrl(arquivoParaExcluir.id), { method: 'DELETE' })
    setArquivos((atual) => atual.filter((item) => item.id !== arquivoParaExcluir.id))
    toast.success('Documento removido.')
  }

  const nomeResponsavel = acao ? nomeResponsavelAcao(acao) : ''
  const veioDaLista = Boolean(acao?.responsavelVinculo?.id)

  return (
    <div className="w-full min-w-0 bg-white p-4 sm:p-6">
      <div className="mx-auto w-full min-w-0 max-w-[1240px] space-y-5">
        <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col items-start gap-4">
            <Image
              src="/betaProfileMan2.png"
              alt=""
              width={46}
              height={46}
              className="shrink-0 object-contain"
            />
            <div className="min-w-0">
              <h1 className="text-[29px] font-bold text-slate-900">Plano de Ação</h1>
              <p className="mt-1 max-w-3xl text-[18px] leading-[1.2] text-slate-600">
                Siga o plano de ação e adicione evidências necessárias.
              </p>
            </div>
          </div>
        </header>

        {loading ? (
          <AppLoading
            text="Carregando ação..."
            className="flex w-full items-center justify-center gap-2 py-16"
            iconClassName="size-5 animate-[spin_1.6s_linear_infinite]"
          />
        ) : (
          <>
            {erro ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {erro}
                <button
                  type="button"
                  className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-red-800 underline"
                  onClick={() => void carregarAcao()}
                >
                  <RefreshCw size={14} />
                  Tentar novamente
                </button>
              </div>
            ) : null}

            {acao && !erro ? (
              <>
                <section className="max-w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="max-w-full overflow-x-auto">
                    <table className="w-full min-w-[720px] table-fixed text-sm">
                      <colgroup>
                        <col className="w-[38%]" />
                        <col className="w-[10%]" />
                        <col className="w-[22%]" />
                        <col className="w-[12%]" />
                        <col className="w-[18%]" />
                      </colgroup>
                      <thead>
                        <tr className="border-b border-slate-200 bg-white text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          <th className="px-4 py-3 sm:px-5">Ação</th>
                          <th className="px-3 py-3 text-center">Origem</th>
                          <th className="px-3 py-3">Responsável</th>
                          <th className="px-3 py-3">Prazo</th>
                          <th className="px-4 py-3 sm:px-5">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-slate-100 last:border-0">
                          <td className="px-4 py-4 font-medium text-slate-900 sm:px-5">
                            {acao.descricao?.trim() || '—'}
                          </td>
                          <td className="px-3 py-4 text-center">
                            <span className={classesBadgeOrigem(acao.origem)}>{acao.origem}</span>
                          </td>
                          <td className="px-3 py-4">
                            {nomeResponsavel ? (
                              <span
                                style={{
                                  color: veioDaLista ? colors.blueButton : colors.black,
                                }}
                              >
                                {nomeResponsavel}
                              </span>
                            ) : (
                              <span className="text-slate-300">Responsável</span>
                            )}
                          </td>
                          <td className="px-3 py-4">
                            {acao.prazo != null && acao.prazo !== '' ? (
                              <span className="text-slate-700">{formatarDataPtBR(acao.prazo)}</span>
                            ) : (
                              <span className="text-slate-300">DD/MM/AAAA</span>
                            )}
                          </td>
                          <td className="px-4 py-4 sm:px-5">
                            <div className="flex items-center gap-2">
                              {acaoSemStatusIniciado(acao.status) ? (
                                <button
                                  type="button"
                                  disabled={salvando || enviandoArquivo}
                                  onClick={abrirEditar}
                                  className={`${classesBadgeStatus(acao.status)} hover:cursor-pointer disabled:opacity-50`}
                                  aria-label="Iniciar ação"
                                >
                                  {labelBadgeStatus(acao.status)}
                                </button>
                              ) : (
                                <span className={classesBadgeStatus(acao.status)}>
                                  {labelBadgeStatus(acao.status)}
                                </span>
                              )}
                              <button
                                type="button"
                                aria-label="Editar ação"
                                disabled={salvando || enviandoArquivo}
                                onClick={abrirEditar}
                                className="rounded p-1 text-slate-500 hover:cursor-pointer hover:bg-slate-100 disabled:opacity-50"
                              >
                                <Pencil className="size-4" aria-hidden />
                              </button>
                              {rotas.podeExcluir ? (
                                <button
                                  type="button"
                                  aria-label="Excluir ação"
                                  disabled={salvando || enviandoArquivo}
                                  onClick={() => setConfirmarExclusao(true)}
                                  className="rounded p-1 text-slate-500 hover:cursor-pointer hover:bg-slate-100 disabled:opacity-50"
                                >
                                  <Trash2 className="size-4" aria-hidden />
                                </button>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                <div>
                  <button
                    type="button"
                    disabled={enviandoArquivo || arquivos.length >= MAX_ANEXOS}
                    onClick={abrirSeletorArquivo}
                    className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white hover:cursor-pointer disabled:opacity-50"
                    style={{ backgroundColor: colors.blueButton }}
                  >
                    {enviandoArquivo ? (
                      <>
                        Enviando…
                        <Loader2 className="size-4 animate-spin" aria-hidden />
                      </>
                    ) : (
                      <>
                        Anexar documentos
                        <Paperclip className="size-4" aria-hidden />
                      </>
                    )}
                  </button>
                </div>

                {arquivos.length > 0 ? (
                  <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
                    {arquivos.map((arquivo) => (
                      <div
                        key={arquivo.id}
                        className="flex min-w-0 items-center gap-3 rounded-[5px] bg-[#F5F5F5] px-3 py-2"
                      >
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#0874A9]">
                          {displayName(arquivo.nomeArquivo)}{' '}
                          <span className="text-black">({formatFileSize(arquivo.tamanhoBytes)})</span>
                        </span>
                        <button
                          type="button"
                          className="shrink-0 cursor-pointer rounded p-1 text-[#323232] transition-colors hover:bg-neutral-200 disabled:cursor-wait"
                          aria-label={`Visualizar ${displayName(arquivo.nomeArquivo)}`}
                          title="Visualizar documento"
                          disabled={visualizandoId === arquivo.id}
                          onClick={() => void visualizarArquivo(arquivo)}
                        >
                          {visualizandoId === arquivo.id ? (
                            <Loader2 aria-hidden className="animate-spin" size={18} />
                          ) : (
                            <Eye aria-hidden size={18} strokeWidth={1.5} />
                          )}
                        </button>
                        <button
                          type="button"
                          className="shrink-0 cursor-pointer rounded p-1 text-[#323232] transition-colors hover:bg-neutral-200"
                          aria-label={`Excluir ${displayName(arquivo.nomeArquivo)}`}
                          title="Remover documento"
                          onClick={() => setArquivoParaExcluir(arquivo)}
                        >
                          <X aria-hidden size={17} strokeWidth={1.5} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#666666]">Nenhum documento anexado.</p>
                )}
              </>
            ) : null}
          </>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        className="hidden"
        accept={FILE_INPUT_ACCEPT}
        onChange={(e) => void onArquivoSelecionado(e.target.files)}
      />

      <Modal
        isOpen={modalAcao}
        onOpenChange={(open) => {
          if (!open && !salvando) setModalAcao(false)
        }}
      >
        <Modal.Backdrop>
          <Modal.Container className="overflow-visible">
            <Modal.Dialog className="w-full max-w-lg overflow-visible rounded-xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.12)] sm:p-7">
              <div className="flex items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-100">
                  <Pencil className="size-5 text-slate-500" aria-hidden />
                </div>
              </div>

              <div className="mt-2 min-w-0">
                <h3 className="text-[20px] font-bold leading-snug text-slate-900">
                  Editar plano de ação 👋
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-700 sm:text-sm">
                  Atualize informações do plano de ação.
                </p>
              </div>

              <form className="mt-3 space-y-4" onSubmit={(e) => void submitAcao(e)}>
                <div>
                  <label htmlFor="acao-descricao-pagina" className="text-sm font-medium text-slate-900">
                    Descrição da ação
                    {rotas.descricaoEditavel ? <span className="text-red-500"> *</span> : null}
                  </label>
                  <input
                    id="acao-descricao-pagina"
                    disabled={!rotas.descricaoEditavel}
                    readOnly={!rotas.descricaoEditavel}
                    required={rotas.descricaoEditavel}
                    placeholder="Descrição da ação"
                    className={
                      rotas.descricaoEditavel
                        ? `mt-1.5 ${modalInputClass}`
                        : 'mt-1.5 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 py-2.5 pl-3 pr-10 text-sm text-slate-500 outline-none'
                    }
                    value={acaoForm.descricao}
                    onChange={(e) =>
                      setAcaoForm((f) => ({ ...f, descricao: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label
                    htmlFor="acao-responsavel-pagina"
                    className="text-sm font-medium text-slate-900"
                  >
                    Responsável <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1.5">
                    <CampoResponsavelAcao
                      id="acao-responsavel-pagina"
                      required
                      className={modalInputClass}
                      opcoes={vinculos}
                      value={acaoForm.responsavel}
                      vinculoSelecionado={acaoForm.responsavelVinculoId != null}
                      onChange={(responsavel, responsavelVinculoId) =>
                        setAcaoForm((f) => ({ ...f, responsavel, responsavelVinculoId }))
                      }
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="acao-prazo-pagina" className="text-sm font-medium text-slate-900">
                    Prazo <span className="text-red-500">*</span>
                  </label>
                  <div className="mt-1.5">
                    <CampoDataDiaMesAno
                      id="acao-prazo-pagina"
                      required
                      className={modalInputClass}
                      value={acaoForm.prazo}
                      onChange={(prazo) => setAcaoForm((f) => ({ ...f, prazo }))}
                    />
                  </div>
                </div>

                <RadioPopoverSelect
                  id="acao-status-pagina"
                  label="Status"
                  value={acaoForm.status ?? ''}
                  onChange={(status) =>
                    setAcaoForm((f) => ({
                      ...f,
                      status: status === '' ? null : (status as StatusPlanoAcaoAcao),
                    }))
                  }
                  options={OPCOES_STATUS_ACAO.map((opcao) => ({
                    value: opcao.valor,
                    label: opcao.label,
                  }))}
                  placeholder="Selecione o status"
                  popoverTitle="Status"
                  popoverHint="Defina o status da ação."
                  triggerClassName={modalInputClass}
                />

                <button
                  type="submit"
                  disabled={!podeSalvarAcao || salvando}
                  className="mt-2 w-full rounded-lg py-3.5 text-sm font-semibold text-white transition-opacity hover:cursor-pointer disabled:cursor-not-allowed disabled:bg-[#c4c4c4] disabled:text-white"
                  style={podeSalvarAcao && !salvando ? { backgroundColor: '#000000' } : undefined}
                >
                  {salvando ? 'Salvando…' : 'Salvar'}
                </button>
              </form>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <AppConfirmModal
        isOpen={confirmarExclusao}
        onOpenChange={(open) => {
          if (!open) setConfirmarExclusao(false)
        }}
        icon={TriangleAlert}
        title="Apagar tarefa"
        description={
          <>
            Deseja mesmo apagar esta tarefa?
            <br />
            Esta ação é permanente.
          </>
        }
        confirmText="Apagar tarefa"
        pendingText="Apagando…"
        confirmStyle={{
          backgroundColor: '#000000',
          padding: '24px 24px',
          fontWeight: '600',
        }}
        onConfirm={confirmarExclusaoAcao}
      />

      <Modal
        isOpen={arquivoParaVisualizar !== null}
        onOpenChange={(open) => {
          if (!open) setArquivoParaVisualizar(null)
        }}
      >
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="relative flex h-[90vh] w-[min(92vw,850px)] max-w-none flex-col overflow-hidden rounded-lg bg-white">
              <Modal.Header className="shrink-0 border-b border-neutral-200 py-4 pl-6 pr-14">
                <Modal.Heading className="truncate text-lg font-bold text-black">
                  {arquivoParaVisualizar ? displayName(arquivoParaVisualizar.nomeArquivo) : ''}
                </Modal.Heading>
                <button
                  type="button"
                  className="absolute right-4 top-3 cursor-pointer rounded p-2 text-[#323232] transition-colors hover:bg-neutral-100"
                  aria-label="Fechar visualização"
                  title="Fechar"
                  onClick={() => setArquivoParaVisualizar(null)}
                >
                  <X aria-hidden size={20} />
                </button>
              </Modal.Header>
              <Modal.Body className="min-h-0 flex-1 p-0">
                {arquivoParaVisualizar && ehPdf(arquivoParaVisualizar) ? (
                  <iframe
                    className="h-full w-full border-0"
                    src={arquivoParaVisualizar.arquivoUrl}
                    title={`Visualização de ${displayName(arquivoParaVisualizar.nomeArquivo)}`}
                  />
                ) : arquivoParaVisualizar && ehImagem(arquivoParaVisualizar) ? (
                  <div className="flex h-full items-center justify-center bg-neutral-50 p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={arquivoParaVisualizar.arquivoUrl}
                      alt={displayName(arquivoParaVisualizar.nomeArquivo)}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : arquivoParaVisualizar ? (
                  <div className="flex h-full items-center justify-center p-6 text-sm text-[#666666]">
                    Não foi possível pré-visualizar este arquivo.
                  </div>
                ) : null}
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <AppConfirmModal
        isOpen={arquivoParaExcluir !== null}
        onOpenChange={(open) => {
          if (!open) setArquivoParaExcluir(null)
        }}
        icon={Trash2}
        title="Excluir documento?"
        description={
          arquivoParaExcluir
            ? `O documento "${displayName(arquivoParaExcluir.nomeArquivo)}" será excluído permanentemente.`
            : ''
        }
        confirmText="Excluir documento"
        confirmStyle={{
          backgroundColor: '#A3211D',
          flex: 1,
          padding: '25px',
          fontWeight: '600',
          width: '100%',
        }}
        pendingText="Excluindo..."
        onConfirm={confirmarExclusaoArquivo}
      />
    </div>
  )
}
