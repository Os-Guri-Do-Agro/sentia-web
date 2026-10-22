'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronDown, Info, Search } from 'lucide-react'
import { Modal } from '@heroui/react'
import { useCookies } from 'react-cookie'
import { colors } from '@/app/colors'
import PaginationControls from '@/app/(private)/questionnaire/list/PaginationControls'
import Button from '@/app/components/ui/appButton'
import AppLoading from '@/app/components/ui/appLoading'
import { extrairMensagemErro } from '@/app/service/error'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { nextClient } from '@/app/service/nextClient'
import { IconeOndeEstaRisco } from '@/icons/icons'
import type {
  AtualizacaoTrabalhistaCard,
  CategoriaAtualizacaoCatalogo,
  OrdemAtualizacaoTrabalhista,
  OrgaoAtualizacao,
  TipoAtualizacaoTrabalhista,
  TotalPorCategoria,
} from '@/types/api/atualizacao-trabalhista'
import {
  lerCatalogo,
  lerCategoriasPerfil,
  lerFeed,
  lerOrgaos,
  montarCategorias,
  montarQueryFeed,
  textoMonitorando,
} from './atualizacoesTrabalhistasUtils'

const ABAS: { id: TipoAtualizacaoTrabalhista; label: string; titulo: string }[] = [
  { id: 'norma_vigente', label: 'Normas vigentes', titulo: 'Normas vigentes' },
  { id: 'atualizacao', label: 'Atualizações', titulo: 'Atualizações trabalhistas' },
]

const INTRO_MODAL: Record<TipoAtualizacaoTrabalhista, string> = {
  norma_vigente:
    'Normas trabalhistas nacionais em vigor que se aplicam à sua organização e setor.',
  atualizacao:
    'Publicações recentes dos órgãos reguladores cabíveis que podem exigir ação da sua equipe.',
}

const TEXTO_VAZIO =
  'De momento não encontramos nenhuma atualização de normas trabalhistas nacionais em vigor que se aplicam à sua organização e setor junto aos órgãos reguladores cabíveis.'

const VAZIO: Record<TipoAtualizacaoTrabalhista, { titulo: string; texto: string }> = {
  norma_vigente: {
    titulo: 'Sem normas vigentes',
    texto: TEXTO_VAZIO,
  },
  atualizacao: {
    titulo: 'Sem normas vigentes',
    texto: TEXTO_VAZIO,
  },
}

function Pills({
  ariaLabel,
  className,
  itens,
  ativo,
  onChange,
}: {
  ariaLabel: string
  className?: string
  itens: { id: string; label: string; desabilitado?: boolean }[]
  ativo: string
  onChange: (id: string) => void
}) {
  return (
    <nav className={`flex flex-wrap gap-2 ${className ?? ''}`} aria-label={ariaLabel}>
      {itens.map((item) => {
        const selecionado = item.id === ativo && !item.desabilitado
        return (
          <button
            key={item.id}
            type="button"
            disabled={item.desabilitado}
            onClick={() => onChange(item.id)}
            aria-pressed={selecionado}
            aria-disabled={item.desabilitado || undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              item.desabilitado ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
            style={
              item.desabilitado
                ? { backgroundColor: '#F3F3F3', color: colors.grayMuted }
                : selecionado
                  ? { backgroundColor: colors.black, color: colors.white }
                  : { backgroundColor: '#F3F3F3', color: colors.black }
            }
          >
            {item.label}
          </button>
        )
      })}
    </nav>
  )
}

function OrdenarPorData({
  ordem,
  onChange,
}: {
  ordem: OrdemAtualizacaoTrabalhista
  onChange: (ordem: OrdemAtualizacaoTrabalhista) => void
}) {
  const [aberto, setAberto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!aberto) return
    function fecharAoClicarFora(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) setAberto(false)
    }
    function fecharComEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setAberto(false)
    }
    document.addEventListener('mousedown', fecharAoClicarFora)
    document.addEventListener('keydown', fecharComEscape)
    return () => {
      document.removeEventListener('mousedown', fecharAoClicarFora)
      document.removeEventListener('keydown', fecharComEscape)
    }
  }, [aberto])

  const opcoes: { id: OrdemAtualizacaoTrabalhista; label: string }[] = [
    { id: 'desc', label: 'Mais recentes primeiro' },
    { id: 'asc', label: 'Mais antigas primeiro' },
  ]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-neutral-200 bg-white px-4 text-sm font-medium text-black"
        style={{ color: colors.black }}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={() => setAberto((atual) => !atual)}
      >
        Ordenar por data
        <ChevronDown size={16} aria-hidden />
      </button>
      {aberto ? (
        <div
          role="dialog"
          aria-label="Ordenar por data"
          className="absolute right-0 z-20 mt-2 w-[320px] rounded-2xl border border-neutral-100 bg-white p-4 shadow-lg"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <p className="text-xl font-bold" style={{ color: colors.black }}>
              Ordenar por data
            </p>
            <button
              type="button"
              className="cursor-pointer text-sm font-medium text-neutral-400 hover:text-neutral-600"
              onClick={() => setAberto(false)}
            >
              Fechar
            </button>
          </div>
          <div role="radiogroup" aria-label="Ordenar por data" className="flex flex-col gap-3">
            {opcoes.map((opcao) => {
              const selecionada = opcao.id === ordem
              return (
                <button
                  key={opcao.id}
                  type="button"
                  role="radio"
                  aria-checked={selecionada}
                  className="flex cursor-pointer items-center gap-3 text-left text-sm"
                  style={{ color: selecionada ? colors.blue : colors.black }}
                  onClick={() => onChange(opcao.id)}
                >
                  <span
                    className="flex size-5 shrink-0 items-center justify-center rounded-full border-2"
                    style={{ borderColor: selecionada ? colors.blue : '#D0D0D0' }}
                  >
                    {selecionada ? (
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: colors.blue }}
                      />
                    ) : null}
                  </span>
                  {opcao.label}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function CardNoticia({ item }: { item: AtualizacaoTrabalhistaCard }) {
  return (
    <article
      className="flex h-full w-full flex-col rounded-2xl border bg-white p-4"
      style={{ borderColor: colors.grayLight }}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-xs font-medium tracking-wide" style={{ color: colors.gray }}>
          {item.orgaosLabel}
        </p>
        {item.dataPublicacao ? (
          <p className="shrink-0 text-xs font-medium tracking-wide" style={{ color: colors.gray }}>
            {item.dataPublicacao}
          </p>
        ) : null}
      </div>

      <h2 className="mt-2 text-lg font-bold leading-snug" style={{ color: colors.black }}>
        {item.titulo}
      </h2>
      <p className="mt-2 line-clamp-4 text-sm leading-snug" style={{ color: colors.gray }}>
        {item.resumo}
      </p>

      {item.links.length > 0 ? (
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
          {item.links.map((link, indice) => (
            <a
              key={`${link.ordem}-${indice}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.links.length > 1 ? `Ver notícia ${indice + 1}` : 'Ver notícia'}
              className="inline-flex items-center rounded-[5px] border px-3 py-1.5 text-[11px] font-semibold tracking-wide"
              style={{ borderColor: colors.blueButton, color: colors.blueButton }}
            >
              VER NOTÍCIA
            </a>
          ))}
        </div>
      ) : null}
    </article>
  )
}

function EstadoVazio({ tipo }: { tipo: TipoAtualizacaoTrabalhista }) {
  const vazio = VAZIO[tipo]
  return (
    <div className="max-w-xl rounded-2xl bg-[#F6F6F6] px-6 py-6">
      <IconeOndeEstaRisco className="size-8" aria-hidden />
      <h2 className="mt-3 text-2xl font-bold" style={{ color: colors.black }}>
        {vazio.titulo}
      </h2>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: colors.black }}>
        {vazio.texto}
      </p>
    </div>
  )
}

export default function AtualizacoesTrabalhistasPage() {
  const [cookies] = useCookies(['token'])
  const token = typeof cookies.token === 'string' ? cookies.token : ''
  const perfilSeq = useRef(0)
  const feedSeq = useRef(0)

  const [tipo, setTipo] = useState<TipoAtualizacaoTrabalhista>('norma_vigente')
  const [ordem, setOrdem] = useState<OrdemAtualizacaoTrabalhista>('desc')
  const [orgaoCodigo, setOrgaoCodigo] = useState<string | null>(null)
  const [rascunhoBusca, setRascunhoBusca] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [categoriaAtivaId, setCategoriaAtivaId] = useState<string | null>(null)
  const [categorias, setCategorias] = useState<CategoriaAtualizacaoCatalogo[]>([])
  const [totaisPorCategoria, setTotaisPorCategoria] = useState<TotalPorCategoria[] | null>(null)
  const [orgaos, setOrgaos] = useState<OrgaoAtualizacao[]>([])
  const [itens, setItens] = useState<AtualizacaoTrabalhistaCard[]>([])
  const [totalPages, setTotalPages] = useState(0)
  const [carregandoInicial, setCarregandoInicial] = useState(true)
  const [carregandoFeed, setCarregandoFeed] = useState(false)
  const [perfilOk, setPerfilOk] = useState(false)
  const [erroInicial, setErroInicial] = useState<string | null>(null)
  const [erroFeed, setErroFeed] = useState<string | null>(null)
  const [tentativaPerfil, setTentativaPerfil] = useState(0)
  const [tentativaFeed, setTentativaFeed] = useState(0)
  const [infoAberta, setInfoAberta] = useState(false)

  const categoriaIdEfetiva =
    categoriaAtivaId && categorias.some((item) => item.id === categoriaAtivaId)
      ? categoriaAtivaId
      : (categorias[0]?.id ?? null)
  const categoriaAtiva = categorias.find((item) => item.id === categoriaIdEfetiva) ?? null
  const variasCategorias = categorias.length > 1
  const categoriaCodigoFeed = variasCategorias ? (categoriaAtiva?.codigo ?? null) : null
  const aba = ABAS.find((item) => item.id === tipo) ?? ABAS[0]
  const monitorando = textoMonitorando(
    orgaos.map((orgao) => orgao.codigo),
    categoriaAtiva?.descricao ?? null,
  )

  useEffect(() => {
    const meu = ++perfilSeq.current
    feedSeq.current += 1
    setPerfilOk(false)
    setCarregandoInicial(true)
    setErroInicial(null)
    setErroFeed(null)
    setItens([])
    setTotalPages(0)

    const claims = getUserClaimsFromToken(token || null)
    if (!claims.centroCustoId && !claims.empresaId) {
      setCategorias([])
      setTotaisPorCategoria(null)
      setOrgaos([])
      setCarregandoFeed(false)
      setErroInicial('Empresa ou centro de custo não informado no token')
      setCarregandoInicial(false)
      return
    }

    const perfilPath = claims.centroCustoId
      ? `/api/centro-custo/${encodeURIComponent(claims.centroCustoId)}`
      : `/api/empresa/${encodeURIComponent(claims.empresaId!)}`

    void (async () => {
      try {
        const [perfilRaw, catalogoRaw, orgaosRaw] = await Promise.all([
          nextClient(perfilPath),
          nextClient('/api/atualizacao-trabalhista/categorias'),
          nextClient('/api/atualizacao-trabalhista/orgaos'),
        ])
        if (perfilSeq.current !== meu) return
        const categoriasPerfil = montarCategorias(
          lerCategoriasPerfil(perfilRaw),
          lerCatalogo(catalogoRaw),
        )
        setCategorias(categoriasPerfil)
        setTotaisPorCategoria(null)
        setOrgaos(lerOrgaos(orgaosRaw))
        setCarregandoFeed(categoriasPerfil.length > 0)
        setPerfilOk(true)
      } catch (error) {
        if (perfilSeq.current !== meu) return
        setCategorias([])
        setTotaisPorCategoria(null)
        setOrgaos([])
        setCarregandoFeed(false)
        setErroInicial(
          extrairMensagemErro(error, 'Não foi possível carregar as atualizações trabalhistas'),
        )
      } finally {
        if (perfilSeq.current === meu) setCarregandoInicial(false)
      }
    })()
  }, [token, tentativaPerfil])

  useEffect(() => {
    if (!perfilOk || carregandoInicial) {
      feedSeq.current += 1
      if (!perfilOk && !carregandoInicial) setCarregandoFeed(false)
      return
    }
    if (categorias.length === 0 || (variasCategorias && !categoriaCodigoFeed)) {
      feedSeq.current += 1
      setItens([])
      setTotalPages(0)
      setCarregandoFeed(false)
      setErroFeed(null)
      return
    }

    const meu = ++feedSeq.current
    let cancelado = false
    let trocouCategoria = false
    setCarregandoFeed(true)
    setErroFeed(null)
    const qs = montarQueryFeed({
      tipo,
      ordem,
      page,
      categoriaCodigo: categoriaCodigoFeed,
      orgaoCodigo,
      q,
    })

    void nextClient(`/api/atualizacao-trabalhista/feed?${qs}`)
      .then((raw) => {
        if (cancelado || feedSeq.current !== meu) return
        const feed = lerFeed(raw)
        setTotaisPorCategoria(feed.totaisPorCategoria)
        if (feed.totaisPorCategoria && variasCategorias && categoriaCodigoFeed) {
          const totalAtual =
            feed.totaisPorCategoria.find((item) => item.codigo === categoriaCodigoFeed)?.total ?? 0
          if (totalAtual === 0) {
            const proxima = categorias.find(
              (categoria) =>
                (feed.totaisPorCategoria?.find((item) => item.codigo === categoria.codigo)?.total ??
                  0) > 0,
            )
            if (proxima && proxima.codigo !== categoriaCodigoFeed) {
              trocouCategoria = true
              setCategoriaAtivaId(proxima.id)
              setPage(1)
              return
            }
          }
        }
        setItens(feed.itens)
        setTotalPages(feed.totalPages)
      })
      .catch((error) => {
        if (cancelado || feedSeq.current !== meu) return
        setItens([])
        setTotalPages(0)
        setErroFeed(extrairMensagemErro(error, 'Não foi possível carregar as notícias'))
      })
      .finally(() => {
        if (cancelado || feedSeq.current !== meu || trocouCategoria) return
        setCarregandoFeed(false)
      })

    return () => {
      cancelado = true
    }
  }, [
    perfilOk,
    carregandoInicial,
    categorias,
    variasCategorias,
    categoriaCodigoFeed,
    tipo,
    ordem,
    orgaoCodigo,
    q,
    page,
    tentativaFeed,
    categorias,
  ])

  useEffect(() => {
    const termo = rascunhoBusca.trim()
    if (termo === q) return
    const timer = window.setTimeout(() => {
      setErroFeed(null)
      setCarregandoFeed(true)
      setQ(termo)
      setPage(1)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [rascunhoBusca, q])

  function prepararRecarga() {
    setErroFeed(null)
    setCarregandoFeed(true)
  }

  function trocarTipo(id: string) {
    if ((id !== 'norma_vigente' && id !== 'atualizacao') || id === tipo) return
    prepararRecarga()
    setTipo(id)
    setPage(1)
  }

  function categoriaSemNoticias(codigo: string) {
    if (!totaisPorCategoria) return false
    return (totaisPorCategoria.find((item) => item.codigo === codigo)?.total ?? 0) === 0
  }

  function trocarCategoria(id: string) {
    if (id === categoriaIdEfetiva) return
    const categoria = categorias.find((item) => item.id === id)
    if (!categoria || categoriaSemNoticias(categoria.codigo)) return
    prepararRecarga()
    setCategoriaAtivaId(id)
    setPage(1)
  }

  function trocarOrgao(codigo: string | null) {
    if (codigo === orgaoCodigo) return
    prepararRecarga()
    setOrgaoCodigo(codigo)
    setPage(1)
  }

  function trocarOrdem(proxima: OrdemAtualizacaoTrabalhista) {
    if (proxima === ordem) return
    prepararRecarga()
    setOrdem(proxima)
    setPage(1)
  }

  function enviarBusca(event: FormEvent) {
    event.preventDefault()
    const termo = rascunhoBusca.trim()
    if (termo === q) return
    prepararRecarga()
    setQ(termo)
    setPage(1)
  }

  const carregandoLista = carregandoInicial || carregandoFeed

  return (
    <div className="w-full px-6 pb-12 pt-8 sm:px-10">
      <Pills
        ariaLabel="Tipo de notícia"
        className={variasCategorias ? 'mb-3' : 'mb-8'}
        itens={ABAS.map((item) => ({ id: item.id, label: item.label }))}
        ativo={tipo}
        onChange={trocarTipo}
      />

      {variasCategorias ? (
        <Pills
          ariaLabel="Setor"
          className="mb-8"
          itens={categorias.map((item) => ({
            id: item.id,
            label: item.nome,
            desabilitado: categoriaSemNoticias(item.codigo),
          }))}
          ativo={categoriaIdEfetiva ?? ''}
          onChange={trocarCategoria}
        />
      ) : null}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <Image
            src="/betaProfileMan2.png"
            alt=""
            width={40}
            height={40}
            className="mb-2 size-10 object-contain"
          />
          <div className="flex items-center gap-2">
            <h1 className="text-[32px] font-bold leading-tight" style={{ color: colors.black }}>
              {aba.titulo}
            </h1>
            <button
              type="button"
              className="cursor-pointer rounded-full p-1 text-neutral-400 hover:text-neutral-600"
              aria-label={`Sobre ${aba.titulo}`}
              onClick={() => setInfoAberta(true)}
            >
              <Info size={18} aria-hidden />
            </button>
          </div>
          {categoriaAtiva?.descricao ? (
            <p className="mt-1 max-w-xl text-sm leading-relaxed" style={{ color: colors.gray }}>
              {categoriaAtiva.descricao}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form onSubmit={enviarBusca} className="relative">
            <Search
              size={16}
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              value={rascunhoBusca}
              onChange={(event) => setRascunhoBusca(event.target.value)}
              placeholder="Palavra chave"
              aria-label="Palavra chave"
              className="h-10 w-full rounded-full border border-neutral-200 bg-[#F4F4F4] pr-4 pl-9 text-sm text-black outline-none placeholder:text-neutral-400 focus:border-neutral-400 sm:w-56"
            />
          </form>
          <OrdenarPorData ordem={ordem} onChange={trocarOrdem} />
        </div>
      </div>

      {!carregandoInicial && orgaos.length > 0 ? (
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Órgãos">
          <button
            type="button"
            aria-pressed={orgaoCodigo == null}
            onClick={() => trocarOrgao(null)}
            className="cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            style={
              orgaoCodigo == null
                ? { backgroundColor: colors.black, color: colors.white }
                : { backgroundColor: '#F3F3F3', color: colors.black }
            }
          >
            Todos
          </button>
          {orgaos.map((orgao) => {
            const selecionado = orgao.codigo === orgaoCodigo
            return (
              <button
                key={orgao.id}
                type="button"
                aria-pressed={selecionado}
                onClick={() => trocarOrgao(orgao.codigo)}
                className="cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                style={
                  selecionado
                    ? { backgroundColor: colors.black, color: colors.white }
                    : { backgroundColor: '#F3F3F3', color: colors.black }
                }
              >
                {orgao.codigo}
              </button>
            )
          })}
        </div>
      ) : null}

      {carregandoLista ? (
        <AppLoading text="Carregando notícias..." />
      ) : erroInicial ? (
        <EstadoErro texto={erroInicial} onTentar={() => setTentativaPerfil((atual) => atual + 1)} />
      ) : erroFeed ? (
        <EstadoErro texto={erroFeed} onTentar={() => setTentativaFeed((atual) => atual + 1)} />
      ) : itens.length === 0 ? (
        <EstadoVazio tipo={tipo} />
      ) : (
        <div className="grid w-full items-stretch gap-5 md:grid-cols-2">
          {itens.map((item) => (
            <CardNoticia key={item.id} item={item} />
          ))}
        </div>
      )}

      {!carregandoLista && !erroInicial && !erroFeed && totalPages > 1 ? (
        <PaginationControls
          page={page}
          totalPages={totalPages}
          onPageChange={(proxima) => {
            if (proxima === page) return
            prepararRecarga()
            setPage(proxima)
          }}
        />
      ) : null}

      <Modal isOpen={infoAberta} onOpenChange={setInfoAberta}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="relative flex w-full max-w-[440px] flex-col rounded-[10px] p-6 pt-12">
              <button
                type="button"
                onClick={() => setInfoAberta(false)}
                className="absolute top-4 right-5 cursor-pointer text-sm font-semibold text-neutral-500 hover:text-neutral-700"
              >
                Fechar
              </button>
              <Modal.Header className="flex flex-col items-center text-center">
                <Modal.Heading className="text-xl font-bold text-black">{aba.titulo}</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <div className="space-y-4 text-left text-sm leading-relaxed" style={{ color: colors.black }}>
                  <p>{INTRO_MODAL[tipo]}</p>
                  {tipo === 'atualizacao' ? (
                    <p>
                      <span className="font-semibold">Atualizações:</span> Semanais — toda segunda-feira.
                    </p>
                  ) : monitorando ? (
                    <p>{monitorando}</p>
                  ) : null}
                </div>
              </Modal.Body>
              <Modal.Footer className="w-full px-0 pt-2">
                <Button
                  text="Ok, entendi"
                  onPress={() => setInfoAberta(false)}
                  style={{ width: '100%', flex: 1, fontWeight: 600 }}
                />
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  )
}

function EstadoErro({ texto, onTentar }: { texto: string; onTentar: () => void }) {
  return (
    <div className="max-w-xl rounded-2xl bg-[#F6F6F6] px-6 py-6">
      <p className="text-sm leading-relaxed" style={{ color: colors.gray }}>
        {texto}
      </p>
      <button
        type="button"
        onClick={onTentar}
        className="mt-4 cursor-pointer text-sm font-semibold"
        style={{ color: colors.blueButton }}
      >
        Tentar novamente
      </button>
    </div>
  )
}
