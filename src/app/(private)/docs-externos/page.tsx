'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Eye, Loader2, Paperclip, RefreshCw, Trash2, X } from 'lucide-react'
import { Modal, toast } from '@heroui/react'
import { colors } from '@/app/colors'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import AppLoading from '@/app/components/ui/appLoading'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import {
  registrarCtaAnexarDocumentos,
  useRegistrarUsoPlataformaMount,
} from '@/app/service/registrarUsoPlataforma'
import type { DocumentoExterno, DocumentoExternoListagem } from '@/types/api/documento-externo'
import { extrairData } from '@/utils/extrairData'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const EXTENSOES_PERMITIDAS = new Set(['.pdf', '.png', '.jpg', '.jpeg'])
const FILE_INPUT_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png'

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

function ehPdf(arquivo: DocumentoExterno): boolean {
  return (
    arquivo.contentType === 'application/pdf' ||
    arquivo.nomeArquivo.toLowerCase().endsWith('.pdf')
  )
}

function ehImagem(arquivo: DocumentoExterno): boolean {
  return (
    arquivo.contentType.startsWith('image/') || /\.(png|jpe?g)$/i.test(arquivo.nomeArquivo)
  )
}

function mapearDocumento(raw: unknown): DocumentoExterno | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const id = typeof o.id === 'string' ? o.id : ''
  if (!id) return null
  const nomeArquivo =
    typeof o.nomeArquivo === 'string' && o.nomeArquivo.trim() ? o.nomeArquivo : 'Arquivo'
  return {
    id,
    storagePath: typeof o.storagePath === 'string' ? o.storagePath : '',
    nomeArquivo,
    contentType: typeof o.contentType === 'string' ? o.contentType : '',
    tamanhoBytes: typeof o.tamanhoBytes === 'number' ? o.tamanhoBytes : 0,
    empresaId: typeof o.empresaId === 'string' ? o.empresaId : null,
    centroCustoId: typeof o.centroCustoId === 'string' ? o.centroCustoId : null,
    createdAt: typeof o.createdAt === 'string' ? o.createdAt : '',
    updatedAt: typeof o.updatedAt === 'string' ? o.updatedAt : null,
    createdBy: typeof o.createdBy === 'string' ? o.createdBy : null,
    updatedBy: typeof o.updatedBy === 'string' ? o.updatedBy : null,
    arquivoUrl: typeof o.arquivoUrl === 'string' ? o.arquivoUrl : '',
  }
}

export default function DocsExternosPage() {
  useRegistrarUsoPlataformaMount('DOCS_EXTERNOS')
  const fileRef = useRef<HTMLInputElement>(null)
  const [documentos, setDocumentos] = useState<DocumentoExterno[]>([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [visualizandoId, setVisualizandoId] = useState<string | null>(null)
  const [arquivoParaVisualizar, setArquivoParaVisualizar] = useState<DocumentoExterno | null>(
    null,
  )
  const [arquivoParaExcluir, setArquivoParaExcluir] = useState<DocumentoExterno | null>(null)

  const carregar = useCallback(async (opts?: { silencioso?: boolean }) => {
    if (!opts?.silencioso) setLoading(true)
    setErro(null)
    try {
      const raw = await nextClient<DocumentoExternoListagem | { data: DocumentoExternoListagem }>(
        '/api/documento-externo?page=1&pageSize=100',
      )
      const data = extrairData(raw)
      const itens = Array.isArray(data?.itens) ? data.itens : []
      setDocumentos(itens.map(mapearDocumento).filter((d): d is DocumentoExterno => d != null))
    } catch (e) {
      setErro(extrairMensagemErro(e, 'Não foi possível carregar os documentos externos'))
      setDocumentos([])
    } finally {
      if (!opts?.silencioso) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void carregar()
  }, [carregar])

  async function onArquivosSelecionados(fileList: FileList | null) {
    const files = fileList ? Array.from(fileList) : []
    if (fileRef.current) fileRef.current.value = ''
    if (files.length === 0) return

    const validos: File[] = []
    for (const file of files) {
      if (!EXTENSOES_PERMITIDAS.has(extensaoArquivo(file.name))) {
        toast.danger(`"${file.name}" não é permitido. Use PDF, PNG, JPG ou JPEG.`)
        continue
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.danger(`"${file.name}" excede o limite de 10 MB.`)
        continue
      }
      validos.push(file)
    }
    if (validos.length === 0) return

    setEnviando(true)
    try {
      const criados: DocumentoExterno[] = []
      for (const file of validos) {
        const formData = new FormData()
        formData.append('arquivo', file)
        const raw = await nextClient<unknown>('/api/documento-externo', {
          method: 'POST',
          body: formData,
        })
        const criado = mapearDocumento(extrairData(raw))
        if (criado) criados.push(criado)
      }
      if (criados.length > 0) {
        setDocumentos((atual) => {
          const ids = new Set(criados.map((d) => d.id))
          return [...criados, ...atual.filter((item) => !ids.has(item.id))]
        })
        toast.success(
          criados.length === 1 ? 'Documento anexado.' : `${criados.length} documentos anexados.`,
        )
      }
    } catch (err) {
      toast.danger(extrairMensagemErro(err, 'Erro ao anexar documento'))
      await carregar({ silencioso: true })
    } finally {
      setEnviando(false)
    }
  }

  async function visualizarArquivo(arquivo: DocumentoExterno) {
    setVisualizandoId(arquivo.id)
    try {
      const raw = await nextClient<DocumentoExterno | { data: DocumentoExterno }>(
        `/api/documento-externo/${encodeURIComponent(arquivo.id)}`,
      )
      const item = mapearDocumento(extrairData(raw))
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
    await nextClient(`/api/documento-externo/${encodeURIComponent(arquivoParaExcluir.id)}`, {
      method: 'DELETE',
    })
    setDocumentos((atual) => atual.filter((item) => item.id !== arquivoParaExcluir.id))
    toast.success('Documento removido.')
  }

  return (
    <div className="w-full min-w-0 bg-white p-10">
      {enviando ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70">
          <AppLoading text="Enviando documento..." />
        </div>
      ) : null}

      <div className="mx-auto w-full min-w-0 max-w-[1240px] space-y-5">
        <header className="flex flex-col gap-4">
          <div className="flex min-w-0 flex-col items-start gap-4">
            <Image
              src="/betaProfileMan2.png"
              alt=""
              width={46}
              height={46}
              className="shrink-0 object-contain"
            />
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold text-black">Documentos externos</h1>
              <p className="max-w-xl text-[18px] leading-[1.2] text-black">
                Anexe aqui documentos externos para apoiar a organização de evidências no processo
                de uma auditoria
              </p>
            </div>
          </div>
        </header>

        {loading ? (
          <AppLoading
            text="Carregando documentos..."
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
                  className="ml-2 inline-flex items-center gap-1 font-semibold underline hover:cursor-pointer"
                  onClick={() => void carregar()}
                >
                  <RefreshCw className="size-3.5" aria-hidden />
                  Tentar de novo
                </button>
              </div>
            ) : (
              <>
                <div>
                  <button
                    type="button"
                    disabled={enviando}
                    onClick={() => {
                      registrarCtaAnexarDocumentos()
                      fileRef.current?.click()
                    }}
                    className="my-2 inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white hover:cursor-pointer disabled:opacity-50"
                    style={{ backgroundColor: colors.blueButton }}
                  >
                    Anexar documentos
                    <Paperclip className="size-4" aria-hidden />
                  </button>
                </div>

                {documentos.length > 0 ? (
                  <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
                    {documentos.map((arquivo) => (
                      <div
                        key={arquivo.id}
                        className="flex min-w-0 items-center gap-3 rounded-[5px] bg-[#F5F5F5] px-3 py-2"
                      >
                        <button
                          type="button"
                          className="min-w-0 flex-1 truncate text-left text-sm font-medium text-[#0874A9] hover:cursor-pointer hover:underline"
                          onClick={() => void visualizarArquivo(arquivo)}
                        >
                          {displayName(arquivo.nomeArquivo)}{' '}
                          <span className="text-black">({formatFileSize(arquivo.tamanhoBytes)})</span>
                        </button>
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
            )}
          </>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        multiple
        className="hidden"
        accept={FILE_INPUT_ACCEPT}
        onChange={(e) => void onArquivosSelecionados(e.target.files)}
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
        }}
        onConfirm={confirmarExclusaoArquivo}
      />
    </div>
  )
}
