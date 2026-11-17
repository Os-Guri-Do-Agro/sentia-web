'use client'

import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, Download, Pencil } from 'lucide-react'
import { RangeCalendar, toast } from '@heroui/react'
import { getLocalTimeZone, type DateValue } from '@internationalized/date'
import { RangeCalendarStateContext, useLocale } from 'react-aria-components'
import AppLoading from '@/app/components/ui/appLoading'
import { colors } from '@/app/colors'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import { baixarElementoComoPdfA4 } from '@/app/service/pdfExport'
import type { RelatorioDenuncias } from '@/types/denunciaPainel'
import {
  dataBarraDeIso,
  formatarDataExtenso,
  formatarEmissao,
  hojeSaoPaulo,
  nomeMes,
} from './format'
import { normalizarRelatorio } from './normalizar'
import { AbasDenuncia, CaixaErro } from './ui'

type TipoRelatorio = 'MENSAL' | 'CUSTOMIZADO'

const MESES_CURTOS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export default function RelatoriosDenuncia() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const emissao = searchParams.get('emissao') === '1'
  const hoje = useMemo(() => hojeSaoPaulo(), [])
  const tipo: TipoRelatorio = searchParams.get('tipo') === 'CUSTOMIZADO' ? 'CUSTOMIZADO' : 'MENSAL'
  const ano = numeroOu(searchParams.get('ano'), hoje.ano)
  const mesParam = searchParams.get('mes')
  /** Default do mensal: ano inteiro (Todos). Só usa mês se vier 1–12 na URL. */
  const mes =
    tipo === 'MENSAL' && mesParam != null && mesParam !== '' && mesParam !== 'todos'
      ? Math.min(12, Math.max(1, numeroOu(mesParam, hoje.mes)))
      : null
  const dataInicio = searchParams.get('dataInicio')
  const dataFim = searchParams.get('dataFim')
  const [dados, setDados] = useState<RelatorioDenuncias | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [baixando, setBaixando] = useState(false)
  const [popover, setPopover] = useState<'tipo' | 'mes' | 'intervalo' | null>(null)
  const relatorioRef = useRef<HTMLElement>(null)
  const tipoRef = useRef<HTMLDivElement>(null)
  const periodoRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!popover) return
    const fecharAoClicarFora = (event: PointerEvent) => {
      const alvo = event.target
      if (!(alvo instanceof Node)) return
      if (tipoRef.current?.contains(alvo) || periodoRef.current?.contains(alvo)) return
      setPopover(null)
    }
    document.addEventListener('pointerdown', fecharAoClicarFora)
    return () => document.removeEventListener('pointerdown', fecharAoClicarFora)
  }, [popover])

  const periodoPronto = tipo === 'MENSAL' || Boolean(dataInicio && dataFim)

  const navegar = useCallback(
    (parcial: {
      tipo?: TipoRelatorio
      ano?: number
      mes?: number | null
      dataInicio?: string | null
      dataFim?: string | null
      emissao?: boolean
    }) => {
      const proximoTipo = parcial.tipo ?? tipo
      const qs = new URLSearchParams()
      qs.set('aba', 'relatorios')
      qs.set('tipo', proximoTipo)
      if (parcial.emissao || (parcial.emissao !== false && emissao && parcial.tipo == null)) {
        qs.set('emissao', '1')
      }
      const proximoAno = parcial.ano ?? ano
      const proximoMes = parcial.mes === undefined ? mes : parcial.mes
      const inicio = parcial.dataInicio === undefined ? dataInicio : parcial.dataInicio
      const fim = parcial.dataFim === undefined ? dataFim : parcial.dataFim
      if (proximoTipo === 'MENSAL') {
        qs.set('ano', String(proximoAno))
        qs.set('mes', proximoMes == null ? 'todos' : String(proximoMes))
      } else {
        if (inicio) qs.set('dataInicio', inicio)
        if (fim) qs.set('dataFim', fim)
      }
      const mudouPeriodo =
        proximoTipo !== tipo ||
        (proximoTipo === 'MENSAL'
          ? proximoAno !== ano || proximoMes !== mes
          : inicio !== dataInicio || fim !== dataFim)
      if (mudouPeriodo && !parcial.emissao) setCarregando(true)
      router.replace(`/denuncias?${qs.toString()}`)
    },
    [ano, dataFim, dataInicio, emissao, mes, router, tipo],
  )

  const carregar = useCallback(async () => {
    if (!periodoPronto) {
      setCarregando(false)
      return
    }
    setCarregando(true)
    setErro(null)
    try {
      const qs = new URLSearchParams({ tipo })
      if (tipo === 'MENSAL') {
        qs.set('ano', String(ano))
        if (mes != null) qs.set('mes', String(mes))
        else qs.set('mes', 'todos')
      } else if (dataInicio && dataFim) {
        qs.set('dataInicio', paraApi(dataInicio))
        qs.set('dataFim', paraApi(dataFim))
      }
      const resposta = await nextClient<unknown>(`/api/denuncia/painel/relatorio?${qs.toString()}`)
      setDados(normalizarRelatorio(resposta))
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível carregar o relatório'))
    } finally {
      setCarregando(false)
    }
  }, [ano, dataFim, dataInicio, mes, periodoPronto, tipo])

  useEffect(() => {
    void carregar()
  }, [carregar])

  async function baixar() {
    if (!relatorioRef.current) return
    setBaixando(true)
    try {
      await baixarElementoComoPdfA4(
        relatorioRef.current,
        `relatorio-canal-denuncias-${ano}-${mes ?? 'todos'}`,
        { igualATela: true },
      )
    } catch (error) {
      toast.danger(extrairMensagemErro(error, 'Não foi possível baixar o relatório'))
    } finally {
      setBaixando(false)
    }
  }

  const rotuloPeriodo =
    tipo === 'MENSAL'
      ? mes == null
        ? `Todos ${ano}`
        : `${nomeMes(mes)} ${ano}`
      : dataInicio && dataFim
        ? `${formatarExibicao(dataInicio)} — ${formatarExibicao(dataFim)}`
        : 'Selecione o período'

  if (emissao && carregando && !dados) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <AppLoading />
      </div>
    )
  }

  if (emissao && dados && !erro) {
    return (
      <article ref={relatorioRef} className="bg-white px-10 py-12 sm:px-20">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-black">Relatório: Canal de denuncias</p>
            <h1 className="text-3xl font-bold tracking-tight text-black">
              Emissão: {formatarEmissao(dados.emitidoEm)}
            </h1>
          </div>
          <button
            type="button"
            data-pdf-exclude
            disabled={baixando}
            onClick={() => void baixar()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: colors.blueButton }}
          >
            {baixando ? 'Baixando...' : 'Baixar relatório'}
            <Download size={16} aria-hidden />
          </button>
        </div>
        <PainelEmissao dados={dados} />
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <BlocoInfo rotulo="Canal ativo desde" valor={formatarDataExtenso(dados.canalAtivoDesde)} />
          <BlocoInfo rotulo="Tipo de relatório" valor={tipo === 'MENSAL' ? 'Mensal' : 'Customizado'} />
          <BlocoInfo rotulo="Período" valor={rotuloPeriodo} />
        </div>
        <CategoriasEmissao dados={dados} />
      </article>
    )
  }

  return (
    <div className="px-6 py-8 sm:px-10">
      <AbasDenuncia ativa="relatorios" />
      <img className="mt-10 h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-black">Relatórios</h1>
          <p className="mt-1 text-sm text-neutral-500">Gere relatórios de conformidade por período.</p>
        </div>
        <button
          type="button"
          disabled={!periodoPronto || carregando || !dados}
          onClick={() => navegar({ emissao: true })}
          className="h-10 cursor-pointer rounded-lg px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          style={{ backgroundColor: colors.blueButton }}
        >
          Gerar relatório
        </button>
      </div>

      {carregando && !dados ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <AppLoading />
        </div>
      ) : erro && !dados ? (
        <CaixaErro mensagem={erro} onTentar={carregar} />
      ) : (
        <>
          {carregando ? <EsqueletoNumeros /> : <PainelNumeros dados={dados} />}
          <div className="mt-6 grid items-end gap-4 lg:grid-cols-3">
            <div>
              <p className="mb-2 text-[13px] text-black">Canal ativo desde</p>
              <div className="rounded-xl bg-black px-4 py-3 text-[15px] font-bold text-white">
                {formatarDataExtenso(dados?.canalAtivoDesde)}
              </div>
            </div>
            <div ref={tipoRef} className="relative">
              <p className="mb-2 text-[13px] text-black">Tipo de relatório</p>
              <button
                type="button"
                onClick={() => setPopover((atual) => (atual === 'tipo' ? null : 'tipo'))}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl bg-[#F4F4F4] px-4 py-3 text-left text-[15px] font-bold text-black"
              >
                {tipo === 'MENSAL' ? 'Mensal' : 'Customizado'}
                <Pencil size={16} />
              </button>
              {popover === 'tipo' ? (
                <div className="absolute z-20 mt-2 flex w-52 flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl">
                  {([
                    ['MENSAL', 'Mensal'],
                    ['CUSTOMIZADO', 'Customizado'],
                  ] as const).map(([id, label]) => {
                    const selecionado = tipo === id
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          navegar({
                            tipo: id,
                            mes: id === 'MENSAL' ? null : undefined,
                            emissao: false,
                          })
                          setPopover(null)
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 bg-transparent p-0 text-left text-sm"
                        style={{ color: selecionado ? colors.blue : colors.grayText }}
                      >
                        <span
                          aria-hidden
                          className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${selecionado ? 'border-[#306ED0]' : 'border-gray-300'}`}
                        >
                          {selecionado ? <span className="size-2 rounded-full bg-[#306ED0]" /> : null}
                        </span>
                        {label}
                      </button>
                    )
                  })}
                </div>
              ) : null}
            </div>
            <div ref={periodoRef}>
              <p className="mb-2 text-[13px] text-black">Período</p>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPopover((atual) => (atual === (tipo === 'MENSAL' ? 'mes' : 'intervalo') ? null : tipo === 'MENSAL' ? 'mes' : 'intervalo'))}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl bg-[#F4F4F4] px-4 py-3 text-left text-[15px] font-bold text-black"
                >
                  {rotuloPeriodo}
                  <Pencil size={16} />
                </button>
                {popover === 'mes' && tipo === 'MENSAL' ? (
                  <SeletorMes
                    ano={ano}
                    mes={mes}
                    onSelecionar={(proximoAno, proximoMes) => {
                      navegar({ ano: proximoAno, mes: proximoMes, tipo: 'MENSAL', emissao: false })
                      setPopover(null)
                    }}
                  />
                ) : null}
                <CalendarioPeriodo
                  aberto={popover === 'intervalo'}
                  onSalvar={(inicio, fim) => {
                    navegar({ tipo: 'CUSTOMIZADO', dataInicio: inicio, dataFim: fim, emissao: false })
                    setPopover(null)
                  }}
                />
              </div>
            </div>
          </div>
          {erro ? <p className="mt-4 text-sm text-red-600">{erro}</p> : null}
          {carregando ? <EsqueletoCategorias quantidade={dados?.porCategoria.length ?? 8} /> : <Categorias dados={dados} />}
        </>
      )}
    </div>
  )
}

function CartaoRelatorio({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white px-3 py-3">
      <p className="text-[11px] font-semibold tracking-[0.12em] text-neutral-400 uppercase">{rotulo}</p>
      <p className="mt-3 text-4xl font-bold tracking-tight text-black">{valor}</p>
    </div>
  )
}

function EsqueletoNumeros() {
  return (
    <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: 4 }, (_, indice) => (
        <div key={indice} className="rounded-2xl border border-neutral-200 bg-white px-3 py-3">
          <div className="h-3 w-28 animate-pulse rounded bg-neutral-200" />
          <div className="mt-3 h-10 w-16 animate-pulse rounded bg-neutral-200" />
        </div>
      ))}
    </section>
  )
}

function EsqueletoCategorias({ quantidade }: { quantidade: number }) {
  const linhas = Math.max(quantidade, 2)
  const meio = Math.ceil(linhas / 2)
  const colunas = [meio, linhas - meio]
  return (
    <section className="mt-6 rounded-2xl border border-neutral-200 p-4" aria-hidden>
      <div className="h-6 w-56 animate-pulse rounded bg-neutral-200" />
      <div className="mt-4 grid gap-x-10 md:grid-cols-2">
        {colunas.map((total, indice) => (
          <div key={indice} className="flex flex-col gap-3">
            {Array.from({ length: total }, (_, item) => (
              <div key={item}>
                <div className="mb-1 flex items-center justify-between">
                  <div className="h-4 w-36 animate-pulse rounded bg-neutral-200" />
                  <div className="h-4 w-4 animate-pulse rounded bg-neutral-200" />
                </div>
                <div className="h-2 animate-pulse rounded-full bg-neutral-100" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

function PainelNumeros({ dados }: { dados: RelatorioDenuncias | null }) {
  return (
    <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <CartaoRelatorio rotulo="Total denúncias" valor={String(dados?.total ?? 0)} />
      <CartaoRelatorio rotulo="Concluídas no período" valor={String(dados?.concluidas ?? 0)} />
      <CartaoRelatorio rotulo="Taxa resolução" valor={`${dados?.taxaResolucao ?? 0}%`} />
      <CartaoRelatorio rotulo="Tempo médio" valor={`${dados?.tempoMedioDias ?? 0} dias`} />
    </section>
  )
}

function PainelEmissao({ dados }: { dados: RelatorioDenuncias }) {
  const cartoes = [
    ['Total denúncias', String(dados.total)],
    ['Concluídas no período', String(dados.concluidas)],
    ['Taxa resolução', `${dados.taxaResolucao}%`],
    ['Tempo médio', `${dados.tempoMedioDias} dias`],
  ] as const
  return (
    <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cartoes.map(([rotulo, valor]) => (
        <div key={rotulo} className="rounded-xl border border-neutral-200 px-4 py-4">
          <p className="text-sm text-neutral-600">{rotulo}</p>
          <p className="mt-2 text-4xl font-bold tracking-tight text-black">{valor}</p>
        </div>
      ))}
    </section>
  )
}

function BlocoInfo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 px-4 py-4">
      <p className="text-sm text-neutral-600">{rotulo}</p>
      <p className="mt-2 text-2xl font-bold text-black">{valor}</p>
    </div>
  )
}

function CategoriasEmissao({ dados }: { dados: RelatorioDenuncias }) {
  const lista = dados.porCategoria ?? []
  const meio = Math.ceil(lista.length / 2) || 0
  const colunas = [lista.slice(0, meio), lista.slice(meio)]
  const total = dados.total ?? lista.reduce((soma, item) => soma + item.total, 0)
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-black">
        Denúncias por categoria{' '}
        <span className="font-medium text-black text-[12px]">{total} {total === 1 ? 'denúncia' : 'denúncias'}</span>
      </h2>
      <div className="mt-6 grid gap-x-16 md:grid-cols-2">
        {colunas.map((coluna, indice) => (
          <div key={indice} className="flex flex-col gap-5">
            {coluna.map((item) => (
              <div key={item.id}>
                <p className="font-bold text-black">{item.titulo}</p>
                <p className="text-sm text-neutral-500">{item.total} {item.total === 1 ? 'denúncia' : 'denúncias'}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

function BarraCategoria({ total, maior, atraso, animar }: { total: number; maior: number; atraso: number; animar: boolean }) {
  const alvo = total === 0 ? 0 : Math.max(6, (total / maior) * 100)
  const [largura, setLargura] = useState(animar ? 0 : alvo)

  useEffect(() => {
    if (!animar) {
      setLargura(alvo)
      return
    }
    const quadro = requestAnimationFrame(() => setLargura(alvo))
    return () => cancelAnimationFrame(quadro)
  }, [alvo, animar])

  return (
    <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
      <div
        className={animar ? 'h-2 rounded-full transition-[width] duration-700 ease-out' : 'h-2 rounded-full'}
        style={{ width: `${largura}%`, backgroundColor: '#21798F', transitionDelay: animar ? `${atraso}ms` : undefined }}
      />
    </div>
  )
}

function Categorias({ dados, animar = true }: { dados: RelatorioDenuncias | null; animar?: boolean }) {
  const lista = dados?.porCategoria ?? []
  const meio = Math.ceil(lista.length / 2) || 0
  const colunas = [lista.slice(0, meio), lista.slice(meio)]
  const maior = Math.max(...lista.map((item) => item.total), 1)
  const total = dados?.total ?? lista.reduce((soma, item) => soma + item.total, 0)
  return (
    <section className="mt-6 rounded-2xl border border-neutral-200 p-4">
      <h2 className="text-lg font-semibold text-black">
        Denúncias por categoria{' '}
      </h2>
      <div className="mt-4 grid gap-x-10 md:grid-cols-2">
        {colunas.map((coluna, indice) => (
          <div key={indice} className="flex flex-col gap-3">
            {coluna.map((item, itemIndice) => (
              <div key={item.id}>
                <div className="mb-1 flex items-center justify-between text-sm text-black font-bold">
                  <span>{item.titulo}</span>
                  <span>{item.total}</span>
                </div>
                <BarraCategoria total={item.total} maior={maior} atraso={(indice * meio + itemIndice) * 40} animar={animar} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

function SeletorMes({
  ano,
  mes,
  onSelecionar,
}: {
  ano: number
  mes: number | null
  onSelecionar: (ano: number, mes: number | null) => void
}) {
  const [anoVisivel, setAnoVisivel] = useState(ano)
  const todosSelecionado = mes == null && anoVisivel === ano
  return (
    <div className="absolute right-0 bottom-full z-20 w-72 translate-y-42 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl">
      <div className="mb-3 flex items-center justify-center gap-4">
        <button type="button" onClick={() => setAnoVisivel((atual) => atual - 1)} className="cursor-pointer p-1 text-black" aria-label="Ano anterior">
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-semibold text-black">{anoVisivel}</span>
        <button type="button" onClick={() => setAnoVisivel((atual) => atual + 1)} className="cursor-pointer p-1 text-black" aria-label="Próximo ano">
          <ChevronRight size={16} />
        </button>
      </div>
      <button
        type="button"
        onClick={() => onSelecionar(anoVisivel, null)}
        className={`mb-2 w-full cursor-pointer rounded-lg border px-2.5 py-2.5 text-sm ${
          todosSelecionado
            ? 'border-transparent font-semibold text-white'
            : 'border-neutral-200 text-black hover:bg-neutral-100'
        }`}
        style={todosSelecionado ? { backgroundColor: colors.blueButton } : undefined}
      >
        Todos
      </button>
      <div className="grid grid-cols-3 gap-2">
        {MESES_CURTOS.map((nome, indice) => {
          const numero = indice + 1
          const selecionado = anoVisivel === ano && mes != null && numero === mes
          return (
            <button
              key={nome}
              type="button"
              onClick={() => onSelecionar(anoVisivel, numero)}
              className={`cursor-pointer rounded-lg border px-2.5 py-2.5 text-sm ${selecionado ? 'border-transparent font-semibold text-white' : 'border-neutral-200 text-black hover:bg-neutral-100'}`}
              style={selecionado ? { backgroundColor: colors.blueButton } : undefined}
            >
              {nome}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TituloMesCalendario({ offset = 0 }: { offset?: number }) {
  const state = useContext(RangeCalendarStateContext)!
  const { locale } = useLocale()
  const inicio = state.visibleRange.start.add({ months: offset })
  const rotulo = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(inicio.toDate(getLocalTimeZone()))
  return <span className="text-sm font-medium capitalize">{rotulo}</span>
}

function dataIso(valor: DateValue) {
  const mes = String(valor.month).padStart(2, '0')
  const dia = String(valor.day).padStart(2, '0')
  return `${valor.year}-${mes}-${dia}`
}

function CalendarioPeriodo({
  aberto,
  onSalvar,
}: {
  aberto: boolean
  onSalvar: (inicio: string, fim: string) => void
}) {
  const [valor, setValor] = useState<{ start: DateValue; end: DateValue } | null>(null)
  if (!aberto) return null

  return (
    <div className="dual-calendar absolute right-0 bottom-full z-20 flex translate-y-42 flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl">
      <RangeCalendar
        aria-label="Selecionar período"
        className="@container-normal w-auto overflow-x-auto"
        visibleDuration={{ months: 2 }}
        value={valor}
        onChange={setValor}
      >
        <RangeCalendar.Heading className="sr-only" />
        <div className="flex w-max gap-8">
          <div className="w-64">
            <RangeCalendar.Header className="font-bold" style={{ color: colors.gray }}>
              <RangeCalendar.NavButton className="text-black" slot="previous" />
              <TituloMesCalendario offset={0} />
              <div className="size-6" />
            </RangeCalendar.Header>
            <RangeCalendar.Grid>
              <RangeCalendar.GridHeader className="bg-black">
                {(dia) => (
                  <RangeCalendar.HeaderCell className="font-bold" style={{ color: colors.gray }}>
                    {dia}
                  </RangeCalendar.HeaderCell>
                )}
              </RangeCalendar.GridHeader>
              <RangeCalendar.GridBody>{(data) => <RangeCalendar.Cell date={data} />}</RangeCalendar.GridBody>
            </RangeCalendar.Grid>
          </div>
          <div className="w-64">
            <RangeCalendar.Header className="font-bold" style={{ color: colors.gray }}>
              <div className="size-6" />
              <TituloMesCalendario offset={1} />
              <RangeCalendar.NavButton className="text-black" slot="next" />
            </RangeCalendar.Header>
            <RangeCalendar.Grid offset={{ months: 1 }}>
              <RangeCalendar.GridHeader>
                {(dia) => (
                  <RangeCalendar.HeaderCell className="font-bold" style={{ color: colors.gray }}>
                    {dia}
                  </RangeCalendar.HeaderCell>
                )}
              </RangeCalendar.GridHeader>
              <RangeCalendar.GridBody>
                {(data) => <RangeCalendar.Cell className="text-black" style={{ color: colors.black }} date={data} />}
              </RangeCalendar.GridBody>
            </RangeCalendar.Grid>
          </div>
        </div>
      </RangeCalendar>
      <div className="flex justify-end gap-2 border-t border-gray-100 pt-2">
        <button
          type="button"
          onClick={() => setValor(null)}
          className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium"
          style={{ color: colors.grayMuted }}
        >
          Limpar
        </button>
        <button
          type="button"
          onClick={() => {
            if (!valor) return
            onSalvar(dataIso(valor.start), dataIso(valor.end))
          }}
          disabled={!valor}
          className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          style={{ backgroundColor: colors.blue }}
        >
          Salvar
        </button>
      </div>
    </div>
  )
}

function numeroOu(valor: string | null, fallback: number) {
  const numero = Number(valor)
  return Number.isInteger(numero) && numero > 0 ? numero : fallback
}

function paraApi(valor: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return dataBarraDeIso(valor)
  return valor
}

function formatarExibicao(valor: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return dataBarraDeIso(valor)
  return valor
}
