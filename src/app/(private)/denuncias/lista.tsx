'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { colors } from '@/app/colors'
import AppLoading from '@/app/components/ui/appLoading'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import type { DenunciaCategoria } from '@/types/denunciaCanal'
import type { ListaDenuncias, ResponsavelPainel, StatusExibicao } from '@/types/denunciaPainel'
import { extrairData } from '@/utils/extrairData'
import { normalizarEquipe, normalizarLista } from './normalizar'
import { AbasDenuncia, CaixaErro, CampoBusca, EstadoVazioProtocolos, TabelaDenuncias } from './ui'

const STATUS: { id: '' | StatusExibicao; label: string }[] = [
  { id: '', label: 'Todos' },
  { id: 'NAO_INICIADA', label: 'Não iniciada' },
  { id: 'EM_INVESTIGACAO', label: 'Em investigação' },
  { id: 'PRAZO_CRITICO', label: 'Prazo crítico' },
  { id: 'CONCLUIDA', label: 'Concluída' },
  { id: 'ARQUIVADA', label: 'Arquivada' },
]

export default function ListaDenunciasPainel() {
  const [busca, setBusca] = useState('')
  const [protocolo, setProtocolo] = useState('')
  const [responsavelId, setResponsavelId] = useState('')
  const [status, setStatus] = useState<'' | StatusExibicao>('')
  const [categoriaId, setCategoriaId] = useState('')
  const [pagina, setPagina] = useState(1)
  const [dados, setDados] = useState<ListaDenuncias | null>(null)
  const [responsaveis, setResponsaveis] = useState<ResponsavelPainel[]>([])
  const [categorias, setCategorias] = useState<DenunciaCategoria[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [filtroAberto, setFiltroAberto] = useState<'responsavel' | 'status' | 'categoria' | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setProtocolo(busca.trim())
      setPagina(1)
    }, 300)
    return () => window.clearTimeout(timer)
  }, [busca])

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(null)
    try {
      const qs = new URLSearchParams({ page: String(pagina), pageSize: '20' })
      if (protocolo) qs.set('protocolo', protocolo)
      if (responsavelId) qs.set('responsavelId', responsavelId)
      if (status) qs.set('status', status)
      if (categoriaId) qs.set('categoriaId', categoriaId)
      const resposta = await nextClient<unknown>(`/api/denuncia/painel?${qs.toString()}`)
      setDados(normalizarLista(resposta))
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível carregar as denúncias'))
    } finally {
      setCarregando(false)
    }
  }, [pagina, protocolo, responsavelId, status, categoriaId])

  useEffect(() => {
    void carregar()
  }, [carregar])

  useEffect(() => {
    let ativo = true
    void (async () => {
      try {
        const [brutoEquipe, brutoCategorias] = await Promise.all([
          nextClient<unknown>('/api/denuncia/painel/responsaveis'),
          nextClient<unknown>('/api/denuncia/categorias'),
        ])
        if (!ativo) return
        setResponsaveis(normalizarEquipe(brutoEquipe))
        const lista = extrairData(brutoCategorias as DenunciaCategoria[] | { data: DenunciaCategoria[] })
        setCategorias(Array.isArray(lista) ? lista : [])
      } catch {
        if (ativo) {
          setResponsaveis([])
          setCategorias([])
        }
      }
    })()
    return () => {
      ativo = false
    }
  }, [])

  return (
    <div className="px-6 py-8 sm:px-10">
      <AbasDenuncia ativa="denuncias" />
      <img className="mt-10 h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-black">Todas as denúncias.</h1>
          <p className="mt-1 text-base text-black">Painel completo de todos os protocolos solicitados.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CampoBusca valor={busca} onChange={setBusca} />
          <FiltroMenu
            rotulo="Responsável"
            aberto={filtroAberto === 'responsavel'}
            onToggle={() => setFiltroAberto((atual) => (atual === 'responsavel' ? null : 'responsavel'))}
            titulo="Responsável"
            opcoes={[{ id: '', label: 'Todos' }, ...responsaveis.map((item) => ({ id: item.id, label: item.nome }))]}
            selecionado={responsavelId}
            onSelecionar={(id) => {
              setResponsavelId(id)
              setPagina(1)
              setFiltroAberto(null)
            }}
          />
          <FiltroMenu
            rotulo="Status"
            aberto={filtroAberto === 'status'}
            onToggle={() => setFiltroAberto((atual) => (atual === 'status' ? null : 'status'))}
            titulo="Status"
            opcoes={STATUS.map((item) => ({ id: item.id, label: item.label }))}
            selecionado={status}
            onSelecionar={(id) => {
              setStatus(id as '' | StatusExibicao)
              setPagina(1)
              setFiltroAberto(null)
            }}
          />
          <FiltroMenu
            rotulo="Categoria"
            semScroll
            aberto={filtroAberto === 'categoria'}
            onToggle={() => setFiltroAberto((atual) => (atual === 'categoria' ? null : 'categoria'))}
            titulo="Categoria"
            opcoes={[{ id: '', label: 'Todas' }, ...categorias.map((item) => ({ id: item.id, label: item.titulo }))]}
            selecionado={categoriaId}
            onSelecionar={(id) => {
              setCategoriaId(id)
              setPagina(1)
              setFiltroAberto(null)
            }}
          />
        </div>
      </div>

      <div className="mt-8">
        {carregando ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <AppLoading />
          </div>
        ) : erro || !dados ? (
          <CaixaErro mensagem={erro ?? 'Não foi possível carregar as denúncias'} onTentar={carregar} />
        ) : dados.itens.length === 0 ? (
          <EstadoVazioProtocolos />
        ) : (
          <>
            <TabelaDenuncias itens={dados.itens} />
            {dados.totalPages > 1 ? (
              <div className="mt-4 flex items-center justify-end gap-3 text-sm">
                <button
                  type="button"
                  disabled={pagina <= 1}
                  onClick={() => setPagina((atual) => Math.max(1, atual - 1))}
                  className="cursor-pointer rounded-lg border border-neutral-200 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Anterior
                </button>
                <span className="text-neutral-500">
                  Página {dados.page} de {dados.totalPages}
                </span>
                <button
                  type="button"
                  disabled={pagina >= dados.totalPages}
                  onClick={() => setPagina((atual) => atual + 1)}
                  className="cursor-pointer rounded-lg border border-neutral-200 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}

function FiltroMenu({
  rotulo,
  aberto,
  onToggle,
  titulo,
  opcoes,
  selecionado,
  onSelecionar,
  semScroll = false,
}: {
  rotulo: string
  aberto: boolean
  onToggle: () => void
  titulo: string
  opcoes: { id: string; label: string }[]
  selecionado: string
  onSelecionar: (id: string) => void
  semScroll?: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const opcaoSelecionada = opcoes.find((opcao) => opcao.id === selecionado)
  const texto = selecionado && opcaoSelecionada ? opcaoSelecionada.label : rotulo

  useEffect(() => {
    if (!aberto) return
    const fecharAoClicarFora = (event: PointerEvent) => {
      const alvo = event.target
      if (!(alvo instanceof Node)) return
      if (containerRef.current?.contains(alvo)) return
      onToggle()
    }
    document.addEventListener('pointerdown', fecharAoClicarFora)
    return () => document.removeEventListener('pointerdown', fecharAoClicarFora)
  }, [aberto, onToggle])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex h-10 max-w-[220px] cursor-pointer items-center gap-2 rounded-[10px] border border-[#E8E8E8] bg-white px-4 text-sm text-neutral-800"
      >
        <span className="truncate">{texto}</span>
        <ChevronDown size={14} className="shrink-0" />
      </button>
      {aberto ? (
        <div className="absolute right-0 z-20 mt-2 w-64 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-base font-bold text-black">{titulo}</p>
            <button type="button" onClick={onToggle} className="cursor-pointer text-sm text-neutral-500">
              Fechar
            </button>
          </div>
          <div className={`flex flex-col gap-3 py-1 ${semScroll ? '' : 'max-h-64 overflow-y-auto'}`}>
            {opcoes.map((opcao) => {
              const selecionada = selecionado === opcao.id
              return (
                <button
                  key={opcao.id || 'todos'}
                  type="button"
                  onClick={() => onSelecionar(opcao.id)}
                  className="flex w-full cursor-pointer items-center gap-2.5 bg-transparent p-0 text-left text-sm leading-snug"
                  style={{ color: selecionada ? colors.blue : colors.grayText }}
                >
                  <span
                    aria-hidden
                    className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${selecionada ? 'border-[#306ED0]' : 'border-gray-300'}`}
                  >
                    {selecionada ? <span className="size-2 rounded-full bg-[#306ED0]" /> : null}
                  </span>
                  <span className="min-w-0">{opcao.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}
