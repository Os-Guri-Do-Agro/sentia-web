'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useParams } from 'next/navigation'
import { Check, Loader2, Paperclip, Pencil, Trash2, X } from 'lucide-react'
import { toast } from '@heroui/react'
import AppCheckbox from '@/app/components/ui/appCheckbox'
import AppConfirmModal from '@/app/components/ui/appConfirmModal'
import AppLoading from '@/app/components/ui/appLoading'
import { colors } from '@/app/colors'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import type { ArquivoPainel, DenunciaDetalhe, EtapaPainel, ResponsavelPainel } from '@/types/denunciaPainel'
import { extrairData } from '@/utils/extrairData'
import {
  denunciaSomenteLeitura,
  formatarDataBarra,
  formatarDataExtenso,
  formatarPrazoLimite,
  formatarTamanho,
  formatarTimeline,
  rotuloModalidade,
  rotuloStatus,
  textoCampo,
  textoComunicacao,
  textoFrequencia,
} from './format'
import { normalizarDetalhe, normalizarEquipe } from './normalizar'
import { CaixaErro, ChipArquivo } from './ui'

const LIMITE_ARQUIVOS = 5
const LIMITE_BYTES = 10 * 1024 * 1024
const ARQUIVO_OK = /\.(png|jpe?g|pdf)$/i

export default function DetalheDenuncia() {
  const params = useParams<{ id: string }>()
  const id = params.id
  const [detalhe, setDetalhe] = useState<DenunciaDetalhe | null>(null)
  const [equipe, setEquipe] = useState<ResponsavelPainel[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [etapaAberta, setEtapaAberta] = useState<EtapaPainel | null>(null)
  const [responsavelAberto, setResponsavelAberto] = useState(false)
  const [atribuindoId, setAtribuindoId] = useState<string | null>(null)
  const [arquivarAberto, setArquivarAberto] = useState(false)
  const [anexoExcluir, setAnexoExcluir] = useState<{ etapa: EtapaPainel; arquivo: ArquivoPainel } | null>(null)
  const [excluindoAnexo, setExcluindoAnexo] = useState(false)
  const [evidenciaAberta, setEvidenciaAberta] = useState<{ nome: string; url: string | null; imagem: boolean } | null>(null)
  const slot = useHeaderSlot()

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(null)
    try {
      const resposta = await nextClient<unknown>(`/api/denuncia/painel/${encodeURIComponent(id)}`)
      const normalizado = normalizarDetalhe(resposta)
      if (!normalizado) throw new Error('Denúncia não encontrada')
      setDetalhe(normalizado)
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível carregar a denúncia'))
    } finally {
      setCarregando(false)
    }
  }, [id])

  useEffect(() => {
    void carregar()
  }, [carregar])

  useEffect(() => {
    let ativo = true
    void nextClient<unknown>('/api/denuncia/painel/responsaveis')
      .then((resposta) => {
        if (ativo) setEquipe(normalizarEquipe(resposta))
      })
      .catch(() => {
        if (ativo) setEquipe([])
      })
    return () => {
      ativo = false
    }
  }, [])

  const somenteLeitura = detalhe ? denunciaSomenteLeitura(detalhe.situacao) : true

  async function abrirNaModal(arquivo: ArquivoPainel, tipo: 'evidencia' | 'anexo') {
    const nome = arquivo.nomeArquivo
    const content = arquivo.contentType?.toLowerCase() ?? ''
    const imagem = content.startsWith('image/') || /\.(png|jpe?g|gif|webp)$/i.test(nome)
    setEvidenciaAberta({ nome, url: null, imagem })
    try {
      const resposta = await nextClient<unknown>(
        `/api/denuncia/painel/${encodeURIComponent(id)}/arquivos/${tipo}/${encodeURIComponent(arquivo.id)}`,
      )
      const data = extrairData(resposta as { url: string } | { data: { url: string } })
      if (!data?.url) throw new Error('Arquivo indisponível')
      setEvidenciaAberta({ nome, url: data.url, imagem })
    } catch (error) {
      setEvidenciaAberta(null)
      toast.danger(extrairMensagemErro(error, 'Não foi possível abrir o arquivo'))
    }
  }

  async function confirmarExclusaoAnexo() {
    if (!anexoExcluir) return
    setExcluindoAnexo(true)
    try {
      const removeu = await removerAnexo(id, anexoExcluir.etapa, anexoExcluir.arquivo.id, setDetalhe)
      if (!removeu) throw new Error('Não foi possível remover o anexo')
      setAnexoExcluir(null)
    } finally {
      setExcluindoAnexo(false)
    }
  }

  const arquivada = detalhe?.situacao === 'ARQUIVADA' || detalhe?.statusExibicao === 'ARQUIVADA'
  const botaoArquivar = (
    <button
      type="button"
      disabled={somenteLeitura || !detalhe}
      onClick={() => setArquivarAberto(true)}
      className="cursor-pointer rounded-[4px] px-4 py-2 text-xs font-bold tracking-wide text-white uppercase disabled:cursor-not-allowed disabled:bg-neutral-300"
      style={somenteLeitura ? undefined : { backgroundColor: colors.blueButton }}
    >
      {arquivada ? 'Denúncia arquivada' : 'Arquivar denúncia'}
    </button>
  )

  return (
    <div className="px-6 py-8 sm:px-10">
      {slot ? createPortal(botaoArquivar, slot) : <div className="mb-4 flex justify-end">{botaoArquivar}</div>}

      {carregando ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <AppLoading />
        </div>
      ) : erro || !detalhe ? (
        <CaixaErro mensagem={erro ?? 'Denúncia não encontrada'} onTentar={carregar} />
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-4">
            <CartaoTopo rotulo="Número do protocolo" destaque>
              {detalhe.protocolo}
            </CartaoTopo>
            <CartaoTopo rotulo="Categoria">{detalhe.categoria?.titulo ?? '—'}</CartaoTopo>
            <CartaoTopo rotulo="Prazo">{formatarDataBarra(detalhe.recebidaEm)}</CartaoTopo>
            <CartaoTopo rotulo="Status">{rotuloStatus(detalhe.statusExibicao).toUpperCase()}</CartaoTopo>
          </div>

          {detalhe.situacao === 'ARQUIVADA' || detalhe.statusExibicao === 'ARQUIVADA' ? (
            <NotaArquivamento
              justificativa={detalhe.arquivamentoJustificativa}
              nome={detalhe.responsavel?.nome ?? null}
              quando={detalhe.arquivadaEm}
            />
          ) : null}

          <h2 className="mt-8 mb-3 text-sm font-semibold text-black">Informações Gerais</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <GradeInfo
              itens={[
                ['Modalidade', rotuloModalidade(detalhe.modalidade, detalhe.anonima)],
                ['Nome', detalhe.anonima ? 'Anônimo' : textoCampo(detalhe.denuncianteNome)],
                ['Email', detalhe.anonima ? '—' : textoCampo(detalhe.denuncianteEmail)],
                ['Data', detalhe.dataOcorrencia ? formatarDataExtenso(detalhe.dataOcorrencia) : 'Sem resposta'],
              ]}
            />
            <GradeInfo
              itens={[
                ['Local', textoCampo(detalhe.localOcorrencia)],
                ['Frequência', textoFrequencia(detalhe.frequencia)],
                ['Já comunicou?', textoComunicacao(detalhe.comunicacaoPrevia)],
                ['Envolvidos', textoCampo(detalhe.pessoasEnvolvidas)],
              ]}
            />
          </div>

          <section className="mt-6 overflow-hidden rounded-2xl border border-[#E3E3E3] px-4 py-4">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-black">DESCRIÇÃO</p>
            <div className="mt-3 border-t border-[#CCCCCC] pt-4">
              <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                <p className="text-sm text-[#AAAAAA]">Descrição</p>
                <p className="text-sm font-semibold whitespace-pre-wrap text-black">
                  {detalhe.descricao?.trim() || 'Sem resposta'}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-[#E3E3E3] px-4 py-4">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-black">EVIDÊNCIAS</p>
            <div className="mt-3 border-t border-[#CCCCCC] pt-4">
              <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                <p className="text-sm text-[#AAAAAA]">Arquivos</p>
                {detalhe.evidencias.length === 0 ? (
                  <p className="text-sm font-semibold text-black">Nenhum arquivo enviado.</p>
                ) : (
                  <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                    {detalhe.evidencias.map((arquivo) => (
                      <ChipArquivo
                        key={arquivo.id}
                        nome={arquivo.nomeArquivo}
                        tamanho={formatarTamanho(arquivo.tamanhoBytes)}
                        corNome="#0065B6"
                        expandido
                        onAbrir={() => void abrirNaModal(arquivo, 'evidencia')}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="mt-8 w-[65%]">
            <h2 className="mb-4 text-sm font-semibold text-black">Linha do tempo</h2>
            <div className="rounded-[10px] bg-[#F5F5F5] p-[30px]">
              {detalhe.etapas.map((etapa, index) => {
                const liberada = etapaLiberada(detalhe.etapas, index)
                const podeEditar = liberada && !somenteLeitura && etapa.editavel
                return (
                  <div key={etapa.etapa} className="relative flex gap-3 pb-6 last:pb-0">
                    {index < detalhe.etapas.length - 1 ? (
                      <span className="absolute top-5 bottom-0 left-[8px] w-px bg-[#D4D4D4]" />
                    ) : null}
                    <AppCheckbox checked={etapa.concluida} readOnly size="sm" className="relative z-10 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="relative flex items-center gap-2">
                        <p className="font-semibold text-black">{etapa.titulo}</p>
                        {liberada && etapa.concluida ? (
                          <button
                            type="button"
                            disabled={!podeEditar}
                            onClick={() =>
                              etapa.etapa === 'RESPONSAVEL' ? setResponsavelAberto(true) : setEtapaAberta(etapa)
                            }
                            className="cursor-pointer text-black disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label={`Editar ${etapa.titulo}`}
                          >
                            <Pencil size={14} />
                          </button>
                        ) : null}
                        {responsavelAberto && etapa.etapa === 'RESPONSAVEL' ? (
                          <ListaResponsaveis
                            equipe={equipe}
                            atribuindoId={atribuindoId}
                            onFechar={() => {
                              if (!atribuindoId) setResponsavelAberto(false)
                            }}
                            onEscolher={async (usuarioId) => {
                              if (atribuindoId) return
                              setAtribuindoId(usuarioId)
                              try {
                                const resposta = await nextClient<unknown>(
                                  `/api/denuncia/painel/${encodeURIComponent(id)}/responsavel`,
                                  { method: 'PATCH', body: JSON.stringify({ usuarioId }) },
                                )
                                const atualizado = normalizarDetalhe(resposta)
                                if (atualizado) setDetalhe(atualizado)
                                setResponsavelAberto(false)
                              } catch (error) {
                                toast.danger(extrairMensagemErro(error, 'Não foi possível atribuir o responsável'))
                              } finally {
                                setAtribuindoId(null)
                              }
                            }}
                          />
                        ) : null}
                      </div>
                      {etapa.ocorridoEm ? (
                        <p className="mt-0.5 text-xs text-black">{formatarTimeline(etapa.ocorridoEm)}</p>
                      ) : null}
                      {etapa.mensagem ? (
                        <div className="mt-2 rounded-[4px] bg-white px-3 py-2">
                          <p className="text-sm text-black">{destacarNome(etapa.mensagem, detalhe.responsavel?.nome)}</p>
                          {etapa.anexos.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {etapa.anexos.map((arquivo) => (
                                <ChipArquivo
                                  key={arquivo.id}
                                  nome={arquivo.nomeArquivo}
                                  tamanho={formatarTamanho(arquivo.tamanhoBytes)}
                                  corNome="#0065B6"
                                  compacto
                                  onAbrir={() => void abrirNaModal(arquivo, 'anexo')}
                                  desabilitado={excluindoAnexo && anexoExcluir?.arquivo.id === arquivo.id}
                                  onRemover={podeEditar ? () => setAnexoExcluir({ etapa, arquivo }) : undefined}
                                />
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                      {!etapa.concluida && !etapa.mensagem && etapa.etapa !== 'CONCLUSAO' ? <p className="mt-1 text-sm text-black">Aguardando</p> : null}
                      {etapa.etapa === 'CONCLUSAO' && !etapa.concluida && detalhe.recebidaEm ? (
                        <p className="text-xs text-neutral-400">Prazo até {formatarPrazoLimite(detalhe.recebidaEm)}</p>
                      ) : null}
                      {liberada && !etapa.concluida ? (
                        <button
                          type="button"
                          disabled={!podeEditar}
                          onClick={() =>
                            etapa.etapa === 'RESPONSAVEL' ? setResponsavelAberto(true) : setEtapaAberta(etapa)
                          }
                          className="mt-2 cursor-pointer rounded-md px-4.5 py-1.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
                          style={podeEditar ? { backgroundColor: colors.blueButton } : undefined}
                        >
                          Editar
                        </button>
                      ) : null}
                      {!etapa.mensagem && etapa.anexos.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {etapa.anexos.map((arquivo) => (
                            <ChipArquivo
                              key={arquivo.id}
                              nome={arquivo.nomeArquivo}
                              tamanho={formatarTamanho(arquivo.tamanhoBytes)}
                              corNome="#0065B6"
                              compacto
                              onAbrir={() => void abrirNaModal(arquivo, 'anexo')}
                              desabilitado={excluindoAnexo && anexoExcluir?.arquivo.id === arquivo.id}
                              onRemover={podeEditar ? () => setAnexoExcluir({ etapa, arquivo }) : undefined}
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </>
      )}

      {etapaAberta && detalhe ? (
        <ModalEtapa
          denunciaId={id}
          etapa={etapaAberta}
          onFechar={() => setEtapaAberta(null)}
          onSalvo={(atualizado) => {
            setDetalhe(atualizado)
            setEtapaAberta(null)
          }}
        />
      ) : null}

      {evidenciaAberta ? (
        <ModalEvidencia
          nome={evidenciaAberta.nome}
          url={evidenciaAberta.url}
          imagem={evidenciaAberta.imagem}
          onFechar={() => setEvidenciaAberta(null)}
        />
      ) : null}

      <AppConfirmModal
        isOpen={Boolean(anexoExcluir)}
        onOpenChange={(open) => {
          if (!open && !excluindoAnexo) setAnexoExcluir(null)
        }}
        icon={Trash2}
        title="Excluir anexo?"
        description={
          <>
            Deseja excluir o arquivo {anexoExcluir?.arquivo.nomeArquivo}?
            <br />
            Esta ação é permanente.
          </>
        }
        confirmText="Excluir"
        pendingText="Excluindo..."
        confirmStyle={{ padding: '23px 0px' }}
        onConfirm={confirmarExclusaoAnexo}
      />

      {arquivarAberto && detalhe && !somenteLeitura ? (
        <ModalArquivar
          denunciaId={id}
          onFechar={() => setArquivarAberto(false)}
          onSalvo={(atualizado) => {
            setDetalhe(atualizado)
            setArquivarAberto(false)
          }}
        />
      ) : null}
    </div>
  )
}

function formatarNotaArquivamento(valor: string | null) {
  if (!valor) return ''
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return ''
  const partes = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(data)
  const ler = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((parte) => parte.type === tipo)?.value ?? ''
  return `${ler('day')}/${ler('month')}/${ler('year')} • ${ler('hour')}:${ler('minute')}`
}

function NotaArquivamento({
  justificativa,
  nome,
  quando,
}: {
  justificativa: string | null
  nome: string | null
  quando: string | null
}) {
  const meta = [nome, formatarNotaArquivamento(quando)].filter(Boolean).join(' • ')
  return (
    <div className="mt-6 rounded-xl bg-[#F4F4F4] px-4 py-3">
      <div className="flex items-start justify-between gap-6 mb-2">
        <p className="text-[13px] font-bold tracking-wide text-black">NOTA DE ARQUIVAMENTO:</p>
        {meta ? <p className="shrink-0 text-[13px] font-medium text-black">{meta}</p> : null}
      </div>
      <p className="mt-1 text-[13px] font-medium text-black text-justify">{justificativa?.trim() || 'Sem resposta'}</p>
    </div>
  )
}

function etapaLiberada(etapas: EtapaPainel[], index: number) {
  const etapa = etapas[index]
  if (!etapa || etapa.etapa === 'RECEBIDA') return false
  const anterior = etapas[index - 1]
  if (!anterior || anterior.etapa === 'RECEBIDA') return true
  return anterior.concluida
}

async function abrirArquivo(denunciaId: string, tipo: 'evidencia' | 'anexo', arquivoId: string) {
  try {
    const resposta = await nextClient<unknown>(
      `/api/denuncia/painel/${encodeURIComponent(denunciaId)}/arquivos/${tipo}/${encodeURIComponent(arquivoId)}`,
    )
    const data = extrairData(resposta as { url: string } | { data: { url: string } })
    if (!data?.url) throw new Error('Arquivo indisponível')
    window.open(data.url, '_blank', 'noopener,noreferrer')
  } catch (error) {
    toast.danger(extrairMensagemErro(error, 'Não foi possível abrir o arquivo'))
  }
}

async function removerAnexo(
  denunciaId: string,
  etapa: EtapaPainel,
  arquivoId: string,
  setDetalhe: (detalhe: DenunciaDetalhe) => void,
) {
  try {
    const resposta = await nextClient<unknown>(
      `/api/denuncia/painel/${encodeURIComponent(denunciaId)}/etapas/${encodeURIComponent(etapa.etapa)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          concluir: true,
          descricao: etapa.mensagem ?? '',
          removerAnexoIds: [arquivoId],
        }),
      },
    )
    const atualizado = normalizarDetalhe(resposta)
    if (!atualizado) throw new Error('Não foi possível remover o anexo')
    setDetalhe(atualizado)
    return true
  } catch (error) {
    toast.danger(extrairMensagemErro(error, 'Não foi possível remover o anexo'))
    return false
  }
}

function destacarNome(mensagem: string, nome?: string | null) {
  if (!nome || !mensagem.includes(nome)) return mensagem
  const [antes, ...resto] = mensagem.split(nome)
  return (
    <>
      {antes}
      <span className="text-[#1DA1F2]">{nome}</span>
      {resto.join(nome)}
    </>
  )
}

function CartaoTopo({
  rotulo,
  destaque = false,
  children,
}: {
  rotulo: string
  destaque?: boolean
  children: ReactNode
}) {
  return (
    <div>
      <p className="mb-2 text-[13px] text-black">{rotulo}</p>
      <div className={`rounded-[10px] px-4 py-3 ${destaque ? 'bg-black text-white' : 'bg-[#F4F4F4] text-black'}`}>
        <p className="text-sm font-bold tracking-wide">{children}</p>
      </div>
    </div>
  )
}

function textoOuSemResposta(valor: string) {
  const texto = valor.trim()
  if (!texto || texto === '—' || texto === '-') return 'Sem resposta'
  return texto
}

function GradeInfo({ itens }: { itens: [string, string][] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E3E3E3]">
      {itens.map(([rotulo, valor], indice) => (
        <div key={rotulo} className="px-4">
          <div className={`grid grid-cols-[140px_1fr] gap-3 py-3 text-sm ${indice === itens.length - 1 ? '' : 'border-b border-[#CCCCCC]'}`}>
            <span className="text-neutral-500">{rotulo}</span>
            <span className="font-semibold text-black">{textoOuSemResposta(valor)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

const CORES_AVATAR_CLARO = ['#D4E6F8', '#D5DCF6', '#E4D4F2', '#E7DFD6', '#D7EDD4', '#F6E3C8', '#D4EBE6']

function corAvatarClaro(iniciais: string) {
  let hash = 0
  for (const char of iniciais) hash = (hash + char.charCodeAt(0) * 17) % CORES_AVATAR_CLARO.length
  return CORES_AVATAR_CLARO[hash] ?? CORES_AVATAR_CLARO[0]
}

function ListaResponsaveis({
  equipe,
  atribuindoId,
  onFechar,
  onEscolher,
}: {
  equipe: ResponsavelPainel[]
  atribuindoId: string | null
  onFechar: () => void
  onEscolher: (usuarioId: string) => Promise<void>
}) {
  return (
    <>
      <button type="button" className="fixed inset-0 z-20 cursor-default" aria-label="Fechar" onClick={onFechar} />
      <div className="absolute top-full left-0 z-30 mt-2 min-w-56 rounded-xl bg-white py-2 shadow-lg">
        {equipe.length === 0 ? (
          <p className="px-3 py-3 text-sm text-neutral-500">Nenhum responsável disponível.</p>
        ) : (
          equipe.map((pessoa) => {
            const atribuindo = atribuindoId === pessoa.id
            return (
              <button
                key={pessoa.id}
                type="button"
                disabled={atribuindoId !== null}
                onClick={() => void onEscolher(pessoa.id)}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-2 text-left text-sm text-black disabled:cursor-wait"
              >
                <span
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-medium text-neutral-800"
                  style={{ backgroundColor: corAvatarClaro(pessoa.iniciais) }}
                >
                  {pessoa.iniciais.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1 truncate">{pessoa.nome}</span>
                {atribuindo ? <Loader2 size={16} className="shrink-0 animate-spin" /> : null}
              </button>
            )
          })
        )}
      </div>
    </>
  )
}

function ModalEtapa({
  denunciaId,
  etapa,
  onFechar,
  onSalvo,
}: {
  denunciaId: string
  etapa: EtapaPainel
  onFechar: () => void
  onSalvo: (detalhe: DenunciaDetalhe) => void
}) {
  const [concluir, setConcluir] = useState(etapa.concluida)
  const [descricao, setDescricao] = useState(etapa.mensagem ?? '')
  const [anexos, setAnexos] = useState<ArquivoPainel[]>(etapa.anexos)
  const [novos, setNovos] = useState<File[]>([])
  const [remover, setRemover] = useState<string[]>([])
  const [salvando, setSalvando] = useState(false)
  const [previa, setPrevia] = useState<{ nome: string; url: string; imagem: boolean } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const podeSalvar = descricao.trim().length > 0 || novos.length > 0 || remover.length > 0 || (!concluir && etapa.concluida)
  const totalArquivos = anexos.length + novos.length

  function adicionarArquivos(lista: FileList | null) {
    if (!lista) return
    const aceitos: File[] = []
    for (const arquivo of Array.from(lista)) {
      if (!ARQUIVO_OK.test(arquivo.name)) {
        toast.danger('Envie apenas PNG, JPG ou PDF')
        continue
      }
      if (arquivo.size > LIMITE_BYTES) {
        toast.danger('Cada arquivo pode ter no máximo 10MB')
        continue
      }
      aceitos.push(arquivo)
    }
    setNovos((atual) => {
      const restante = LIMITE_ARQUIVOS - anexos.length - atual.length
      if (aceitos.length > restante) toast.danger('Cada etapa aceita no máximo 5 arquivos')
      return [...atual, ...aceitos.slice(0, Math.max(0, restante))]
    })
  }

  async function salvar() {
    if (!podeSalvar) return
    setSalvando(true)
    try {
      const temArquivo = etapa.aceitaAnexo && (novos.length > 0 || remover.length > 0)
      const resposta = temArquivo
        ? await nextClient<unknown>(
          `/api/denuncia/painel/${encodeURIComponent(denunciaId)}/etapas/${encodeURIComponent(etapa.etapa)}`,
          { method: 'PATCH', body: corpoFormData(concluir, descricao.trim(), novos, remover) },
        )
        : await nextClient<unknown>(
          `/api/denuncia/painel/${encodeURIComponent(denunciaId)}/etapas/${encodeURIComponent(etapa.etapa)}`,
          {
            method: 'PATCH',
            body: JSON.stringify({
              concluir,
              descricao: descricao.trim(),
              ...(remover.length > 0 ? { removerAnexoIds: remover } : {}),
            }),
          },
        )
      const atualizado = normalizarDetalhe(resposta)
      if (!atualizado) throw new Error('Não foi possível atualizar a etapa')
      onSalvo(atualizado)
    } catch (error) {
      toast.danger(extrairMensagemErro(error, 'Não foi possível salvar a etapa'))
    } finally {
      setSalvando(false)
    }
  }

  function abrirNovo(arquivo: File) {
    const url = URL.createObjectURL(arquivo)
    const imagem = arquivo.type.startsWith('image/') || /\.(png|jpe?g|gif|webp)$/i.test(arquivo.name)
    setPrevia((atual) => {
      if (atual?.url.startsWith('blob:')) URL.revokeObjectURL(atual.url)
      return { nome: arquivo.name, url, imagem }
    })
  }

  function fecharPrevia() {
    if (previa?.url.startsWith('blob:')) URL.revokeObjectURL(previa.url)
    setPrevia(null)
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onFechar}>
        <div
          className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          onClick={(event) => event.stopPropagation()}
        >
          <img className="h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
          <h2 className="mt-3 text-2xl font-bold text-black">{etapa.titulo}</h2>
          <p className="mt-3 text-sm text-neutral-500">Status</p>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-sm font-semibold text-black">Marcar etapa como concluída?</span>
            <Interruptor ligado={concluir} onChange={setConcluir} />
          </div>
          <label className="mt-3 block text-sm font-medium text-black">
            Descrição *
            <span className="relative mt-2 block">
              <textarea
                value={descricao}
                maxLength={1000}
                onChange={(event) => setDescricao(event.target.value)}
                placeholder="Pequena descrição do que foi realizado nesta etapa"
                className="h-40 w-full resize-none rounded-xl border border-neutral-200 p-3 pb-7 text-sm text-black outline-none placeholder:text-neutral-400 focus:border-neutral-400"
              />
              <span className="pointer-events-none absolute right-3 bottom-2 text-xs text-neutral-400">{descricao.length}/1000</span>
            </span>
          </label>
          {etapa.aceitaAnexo ? (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-3.5 text-sm font-normal text-white"
                style={{ backgroundColor: colors.blueButton }}
              >
                Anexar documentos <Paperclip size={14} />
              </button>
              <input
                ref={inputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
                multiple
                className="hidden"
                onChange={(event) => {
                  adicionarArquivos(event.target.files);
                  event.target.value = ''
                }}
              />
              {totalArquivos > 0 ? <div className="mt-3 grid grid-cols-2 justify-items-start gap-2">
                {anexos.map((arquivo) => (
                  <ChipArquivo
                    key={arquivo.id}
                    nome={arquivo.nomeArquivo}
                    tamanho={formatarTamanho(arquivo.tamanhoBytes)}
                    corNome="#0065B6"
                    onAbrir={() => void abrirArquivo(denunciaId, 'anexo', arquivo.id)}
                    onRemover={() => {
                      setAnexos((atual) => atual.filter((item) => item.id !== arquivo.id))
                      setRemover((atual) => [...atual, arquivo.id])
                    }}
                  />
                ))}
                {novos.map((arquivo) => (
                  <ChipArquivo
                    key={`${arquivo.name}-${arquivo.size}`}
                    nome={arquivo.name}
                    tamanho={formatarTamanho(arquivo.size)}
                    corNome="#0065B6"
                    onAbrir={() => abrirNovo(arquivo)}
                    onRemover={() => setNovos((atual) => atual.filter((item) => item !== arquivo))}
                  />
                ))}
              </div> : null}
              {totalArquivos >= LIMITE_ARQUIVOS ? (
                <p className="mt-2 text-xs text-neutral-500">Limite de 5 arquivos nesta etapa.</p>
              ) : null}
            </div>
          ) : null}
          <button
            type="button"
            disabled={!podeSalvar || salvando}
            onClick={() => void salvar()}
            className="mt-3 w-full cursor-pointer rounded-[8px] py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
            style={podeSalvar && !salvando ? { backgroundColor: colors.black } : undefined}
          >
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
      {previa ? (
        <ModalEvidencia nome={previa.nome} url={previa.url} imagem={previa.imagem} onFechar={fecharPrevia} />
      ) : null}
    </>
  )
}

function ModalEvidencia({
  nome,
  url,
  imagem,
  onFechar,
}: {
  nome: string
  url: string | null
  imagem: boolean
  onFechar: () => void
}) {
  const [documentoPronto, setDocumentoPronto] = useState(false)

  useEffect(() => {
    setDocumentoPronto(false)
  }, [url])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onFechar}>
      <div
        className="flex h-[min(85vh,820px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E3E3E3] px-4 py-3">
          <p className="min-w-0 truncate text-sm text-black">{nome}</p>
          <button type="button" onClick={onFechar} className="cursor-pointer rounded-md p-1 text-black hover:bg-neutral-100" aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        <div className="relative min-h-0 flex-1 overflow-auto bg-[#F5F5F5]">
          {!url || !documentoPronto ? (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#F5F5F5]">
              <AppLoading />
            </div>
          ) : null}
          {url ? (
            imagem ? (
              <div className="flex h-full w-full items-center justify-center">
                <img src={url} alt={nome} onLoad={() => setDocumentoPronto(true)} className="max-h-full max-w-full object-contain" />
              </div>
            ) : (
              <iframe title={nome} src={url} onLoad={() => setDocumentoPronto(true)} className="h-full w-full border-0" />
            )
          ) : null}
        </div>
      </div>
    </div>
  )
}

function ModalArquivar({
  denunciaId,
  onFechar,
  onSalvo,
}: {
  denunciaId: string
  onFechar: () => void
  onSalvo: (detalhe: DenunciaDetalhe) => void
}) {
  const [confirmar, setConfirmar] = useState(false)
  const [justificativa, setJustificativa] = useState('')
  const [salvando, setSalvando] = useState(false)
  const podeSalvar = confirmar && justificativa.trim().length > 0

  async function salvar() {
    if (!podeSalvar) return
    setSalvando(true)
    try {
      const resposta = await nextClient<unknown>(`/api/denuncia/painel/${encodeURIComponent(denunciaId)}/arquivar`, {
        method: 'POST',
        body: JSON.stringify({ justificativa: justificativa.trim() }),
      })
      const atualizado = normalizarDetalhe(resposta)
      if (!atualizado) throw new Error('Não foi possível arquivar a denúncia')
      onSalvo(atualizado)
    } catch (error) {
      toast.danger(extrairMensagemErro(error, 'Não foi possível arquivar a denúncia'))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onFechar}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
        <img className="h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
        <h2 className="mt-3 text-2xl font-bold text-black">Arquivar denúncia</h2>
        <p className="mt-2 text-sm text-black"><span className="font-bold">Atenção:</span> Arquivar uma denúncia é uma ação permanente!</p>
        <p className="mt-3 text-sm text-black">Status</p>
        <div className="mt-1 flex items-center gap-3">
          <span className="text-sm font-semibold text-black">Arquivar esta denúncia?</span>
          <Interruptor ligado={confirmar} onChange={setConfirmar} />
        </div>
        <label className="mt-3 block text-sm font-normal text-black">
          Justificativa do arquivamento *
          <span className="relative mt-2 block">
            <textarea
              value={justificativa}
              maxLength={1000}
              onChange={(event) => setJustificativa(event.target.value)}
              placeholder="Pequena descrição do que levou ao arquivamento"
              className="h-40 w-full resize-none rounded-xl border border-neutral-200 p-3 pb-7 text-sm text-black outline-none placeholder:text-neutral-400 focus:border-neutral-400"
            />
            <span className="pointer-events-none absolute right-3 bottom-2 text-xs text-neutral-400">{justificativa.length}/1000</span>
          </span>
        </label>
        <button
          type="button"
          disabled={!podeSalvar || salvando}
          onClick={() => void salvar()}
          className="mt-3 w-full cursor-pointer rounded-[8px] py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
          style={podeSalvar && !salvando ? { backgroundColor: colors.black } : undefined}
        >
          {salvando ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </div>
  )
}

function Interruptor({ ligado, onChange }: { ligado: boolean; onChange: (valor: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      onClick={() => onChange(!ligado)}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${ligado ? '' : 'bg-neutral-300'}`}
      style={ligado ? { backgroundColor: '#047857' } : undefined}
    >
      <span className={`absolute top-0.5 flex size-5 items-center justify-center rounded-full bg-white transition-all ${ligado ? 'left-[22px]' : 'left-0.5'}`}>
        {ligado ? <Check size={12} strokeWidth={3} className="text-[#047857]" aria-hidden /> : null}
      </span>
    </button>
  )
}

function corpoFormData(concluir: boolean, descricao: string, arquivos: File[], removerIds: string[]) {
  const form = new FormData()
  form.set('concluir', concluir ? 'true' : 'false')
  form.set('descricao', descricao)
  arquivos.forEach((arquivo) => form.append('arquivos', arquivo))
  removerIds.forEach((arquivoId) => form.append('removerAnexoIds', arquivoId))
  return form
}

function useHeaderSlot() {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => {
    setSlot(document.getElementById('app-header-trailing'))
  }, [])
  return slot
}
