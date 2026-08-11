'use client'

import type { ReactNode } from 'react'
import { colors } from '@/app/colors'
import EmpresaLogoAvatar from '@/app/components/ui/empresaLogoAvatar'
import { valorNumero, valorPercentual } from '@/utils/formatarNumero'
import { formatarDataCabecalho } from '@/utils/formatarData'
import type { DadosCadastroEscopo } from '@/utils/escopoOperacional'
import { maskCnpjBR } from '@/utils/cnpjMask'
import {
  LAUDO_TIPO_ROTULO,
  META_REFERENCIA_PGR,
  NOTA_CABECALHO,
  NOTA_CABECALHO_TITULO,
  NOTA_LEGAL_RELATORIO,
  NOTA_TABELA_DIMENSAO,
  NOTA_TABELA_GHE,
} from './constants'
import { LaudoPdfFooter } from './LaudoPdfFooter'
import { chunkGhesParaPdf, layoutDimensoesInventario } from './paginateLaudo'
import { formatarDataEmissaoRelatorio, iniciaisNome, MiniFieldPdf, RiscoBadge } from './shared'

export type LaudoPdfDepartamento = {
  ghe?: string
  nome?: string
  totalRespostas?: number
  respondentes?: number
  mediaScore?: number | string
  risco?: string
}

export type LaudoPdfDimensao = {
  dimensao?: string
  nome?: string
  descricao?: string
  mediaScore?: number | string
  risco?: string
  representacao?: number | string
  probabilidade?: string
}

export type LaudoPdfInventarioLinha = {
  riscoPsicossocial?: string
  ghesAfetados?: string
  probabilidade?: string
  severidade?: string
  riscoComposto?: string
}

export type LaudoPdfAssinatura = {
  nome: string
  detalhe: string
} | null

export type LaudoPdfDocumentProps = {
  rotuloEscopo: string
  logoUrl?: string | null
  nomeFantasiaLogo?: string | null
  razaoSocialLogo?: string | null
  tituloRelatorio: string
  dataEmissaoRelatorio?: string | Date | null
  cadastroEscopo: DadosCadastroEscopo | null
  nomeResponsavel: string
  emailResponsavel: string
  dataInicio?: string | Date | null
  dataFim?: string | Date | null
  duracaoColeta: string
  convidados: number
  respondentes: number
  naoRespondentes: number
  taxaResposta: string
  departamentos: LaudoPdfDepartamento[]
  mediaGeralDepartamento?: number | string
  riscoGeralDepartamento?: string
  somaRespondentesDepartamentos: number
  dimensoes: LaudoPdfDimensao[]
  inventario: LaudoPdfInventarioLinha[]
  profissionalAssinatura: LaudoPdfAssinatura
  representanteAssinatura: LaudoPdfAssinatura
}

function textoCnpj(cnpj?: string | null): string {
  if (!cnpj?.trim()) return '—'
  return maskCnpjBR(cnpj) || '—'
}

function textoCepUf(cep?: string | null, uf?: string | null): string {
  const c = cep?.trim() || ''
  const u = uf?.trim() || ''
  if (!c && !u) return '—'
  if (c && u) return `${c}, ${u}`
  return c || u
}

function LaudoPdfPage({
  children,
  footer,
}: {
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div data-laudo-pdf-page className="laudo-pdf-page flex flex-col bg-white">
      <div className="laudo-pdf-page-body flex min-h-0 flex-1 flex-col gap-4">{children}</div>
      {footer}
    </div>
  )
}

function TabelaGhes({
  itens,
  mostrarTotal,
  mostrarNota,
  somaRespondentes,
  mediaGeral,
  riscoGeral,
}: {
  itens: LaudoPdfDepartamento[]
  mostrarTotal: boolean
  mostrarNota: boolean
  somaRespondentes: number
  mediaGeral?: number | string
  riscoGeral?: string
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-2xl font-semibold text-slate-900">
        Grupos homogêneos de exposição (GHEs) avaliados
      </h2>
      <p className="mt-1 text-xs text-slate-500">Resultados obtidos na segmentação por departamento</p>

      <div className="mt-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
              <th className="px-3 py-2 text-left font-medium">Departamento</th>
              <th className="px-3 py-2 text-left font-medium">Respondentes</th>
              <th className="px-3 py-2 text-left font-medium">Score</th>
              <th className="w-24 px-3 py-2 text-left font-medium">Risco</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item, idx) => (
              <tr key={`${item.nome ?? 'depto'}-${idx}`} className="border-b border-[#CCCCCC]">
                <td className="px-3 py-2.5 text-[15px] font-medium text-slate-900">
                  <span className="inline-flex items-center gap-2">
                    {item.ghe?.trim() ? (
                      <span
                        className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                        style={{ backgroundColor: '#EDF3FD', color: '#000000' }}
                      >
                        {item.ghe.trim()}
                      </span>
                    ) : null}
                    {item.nome?.trim() || '—'}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[15px] text-black">
                  {item.totalRespostas ?? item.respondentes ?? 0}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[15px] font-bold text-black">
                  {valorNumero(item.mediaScore)}
                </td>
                <td className="px-3 py-2.5">
                  <RiscoBadge valor={item.risco} />
                </td>
              </tr>
            ))}
            {mostrarTotal ? (
              <tr className="border-t border-[#CCCCCC] bg-slate-50">
                <td className="px-3 py-2.5 text-[15px] font-bold text-slate-900">TOTAL</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[15px] font-bold text-black">
                  {somaRespondentes}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[15px] font-bold text-black">
                  {valorNumero(mediaGeral)}
                </td>
                <td className="px-3 py-2.5">
                  <RiscoBadge valor={riscoGeral} />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {mostrarNota ? <p className="mt-3 text-[11px] text-slate-500">{NOTA_TABELA_GHE}</p> : null}
    </div>
  )
}

function SecaoDimensoes({ dimensoes }: { dimensoes: LaudoPdfDimensao[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-2xl font-semibold text-slate-900">Resultados por dimensão</h2>
      <p className="mt-1 text-xs text-slate-500">
        Resultados por dimensão na segmentação dos Colaboradores
      </p>
      <div className="mt-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
              <th className="px-3 py-2 text-left font-medium">Dimensão</th>
              <th className="px-3 py-2 text-left font-medium">Representação</th>
              <th className="px-3 py-2 text-left font-medium">Score</th>
              <th className="px-3 py-2 text-left font-medium">Risco</th>
              <th className="w-24 px-3 py-2 text-left font-medium">Probabilidade</th>
            </tr>
          </thead>
          <tbody>
            {dimensoes.map((item, idx) => (
              <tr key={`${item.descricao ?? 'item'}-${idx}`} className="border-b border-[#CCCCCC]">
                <td className="min-w-0 px-3 py-2.5">
                  <p className="text-[15px] font-bold leading-tight text-slate-900">
                    {item.dimensao?.trim() || item.nome || '—'}
                  </p>
                  {item.descricao?.trim() ? (
                    <p className="text-[12px] text-slate-500">{item.descricao}</p>
                  ) : null}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[15px] text-black">
                  {item.representacao != null && item.representacao !== ''
                    ? valorPercentual(item.representacao)
                    : '—'}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[15px] font-bold text-black">
                  {valorNumero(item.mediaScore)}
                </td>
                <td className="px-3 py-2.5">
                  <RiscoBadge valor={item.risco} />
                </td>
                <td className="px-3 py-2.5">
                  <RiscoBadge valor={item.probabilidade} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] text-slate-500">{NOTA_TABELA_DIMENSAO}</p>
    </div>
  )
}

function SecaoInventario({ itens }: { itens: LaudoPdfInventarioLinha[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-2xl font-semibold text-slate-900">
        Inventário de Riscos psicossociais por GHE
      </h2>
      <div className="mt-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#CCCCCC] bg-slate-50 text-[11px] uppercase text-slate-500">
              <th className="px-3 py-2 text-left font-medium">Dimensão</th>
              <th className="px-3 py-2 text-left font-medium">GHE(S) afetados(s)</th>
              <th className="px-3 py-2 text-left font-medium">Probabilidade</th>
              <th className="px-3 py-2 text-left font-medium">Severidade</th>
              <th className="w-28 px-3 py-2 text-left font-medium">Risco Composto</th>
            </tr>
          </thead>
          <tbody>
            {itens.length > 0 ? (
              itens.map((row, idx) => (
                <tr
                  key={`${row.riscoPsicossocial ?? 'risco'}-${idx}`}
                  className="border-b border-[#CCCCCC]"
                >
                  <td className="px-3 py-2.5 text-[15px] font-bold text-slate-900">
                    {row.riscoPsicossocial?.trim() || '—'}
                  </td>
                  <td className="px-3 py-2.5 text-[15px] text-slate-800">
                    {row.ghesAfetados?.trim() || '—'}
                  </td>
                  <td className="px-3 py-2.5">
                    <RiscoBadge valor={row.probabilidade} />
                  </td>
                  <td className="px-3 py-2.5">
                    <RiscoBadge valor={row.severidade} />
                  </td>
                  <td className="px-3 py-2.5">
                    <RiscoBadge valor={row.riscoComposto} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-sm text-slate-500">
                  Nenhum item no inventário de riscos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SecaoMetodologias() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="grid grid-cols-[minmax(0,330px)_2px_minmax(0,1fr)] items-stretch">
        <div className="flex min-w-0 flex-col justify-center p-4">
          <h3 className="text-base font-semibold text-slate-900">Metodologias da avaliação</h3>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <p className="text-[13px] uppercase text-slate-500">Instrumento</p>
              <p className="text-[16px] font-semibold text-slate-900">COPSOQ-BR</p>
            </div>
            <div>
              <p className="text-[13px] uppercase text-slate-500">Número de itens</p>
              <p className="text-[16px] font-semibold text-slate-900">28</p>
            </div>
          </div>
        </div>
        <div className="my-4 w-full self-stretch bg-[#CCCCCC]" aria-hidden />
        <div className="min-w-0 p-4">
          <h3 className="text-base font-semibold text-slate-900">Nota</h3>
          <p className="mt-2 text-sm leading-[1.15] text-slate-700">{NOTA_LEGAL_RELATORIO}</p>
        </div>
      </div>
    </div>
  )
}

function SecaoAssinaturas({
  profissional,
  representante,
}: {
  profissional: LaudoPdfAssinatura
  representante: LaudoPdfAssinatura
}) {
  return (
    <div className="rounded-xl p-2">
      <h3 className="text-2xl font-semibold text-slate-900">Assinaturas</h3>
      <div className="mt-5 grid max-w-[760px] grid-cols-2 gap-9">
        <div className="min-w-0">
          <p className="text-[13px]" style={{ color: colors.black }}>
            Assinatura do profissional habilitado
          </p>
          <div className="mt-5 h-[42px]" aria-hidden />
          <div className="mt-7 border-t border-black/80" />
          {profissional ? (
            <>
              <p className="mt-3 text-[18px] font-medium leading-none text-slate-900">
                {profissional.nome}
              </p>
              {profissional.detalhe ? (
                <p className="mt-1.5 text-[13px] text-slate-700">{profissional.detalhe}</p>
              ) : null}
            </>
          ) : (
            <>
              <p className="mt-3 text-[18px] font-medium leading-none text-black/20">Nome completo</p>
              <p className="mt-1.5 text-[13px] text-black/20">Especialidade | Documento</p>
            </>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[13px]" style={{ color: colors.black }}>
            Ciência do representante legal da empresa
          </p>
          <div className="mt-5 h-[42px]" aria-hidden />
          <div className="mt-7 border-t border-black/80" />
          {representante ? (
            <>
              <p className="mt-3 text-[18px] font-medium leading-none text-slate-900">
                {representante.nome}
              </p>
              {representante.detalhe ? (
                <p className="mt-1.5 text-[13px] text-slate-700">{representante.detalhe}</p>
              ) : null}
            </>
          ) : (
            <>
              <p className="mt-3 text-[18px] font-medium leading-none text-black/20">Nome completo</p>
              <p className="mt-1.5 text-[13px] text-black/20">Cargo | CPF 000.000.000-00</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function CabecalhoCompleto(props: {
  rotuloEscopo: string
  logoUrl?: string | null
  nomeFantasiaLogo?: string | null
  razaoSocialLogo?: string | null
  tituloRelatorio: string
  codigoLaudo: string
  dataEmissao: string
  cadastroEscopo: DadosCadastroEscopo | null
  nomeResponsavel: string
  emailResponsavel: string
  dataInicio?: string | Date | null
  dataFim?: string | Date | null
  duracaoColeta: string
  convidados: number
  respondentes: number
  naoRespondentes: number
  taxaResposta: string
}) {
  const {
    rotuloEscopo,
    logoUrl,
    nomeFantasiaLogo,
    razaoSocialLogo,
    tituloRelatorio,
    codigoLaudo,
    dataEmissao,
    cadastroEscopo,
    nomeResponsavel,
    emailResponsavel,
    dataInicio,
    dataFim,
    duracaoColeta,
    convidados,
    respondentes,
    naoRespondentes,
    taxaResposta,
  } = props

  return (
    <>
      <div className="min-w-0">
        <p className="text-[12px] font-medium" style={{ color: colors.grayText }}>
          {rotuloEscopo}
        </p>
        <div className="mt-1 flex min-w-0 items-center gap-3">
          <EmpresaLogoAvatar
            logoUrl={logoUrl}
            nomeFantasia={nomeFantasiaLogo}
            razaoSocial={razaoSocialLogo}
          />
          <p
            className="truncate text-[28px] font-bold leading-none"
            style={{ color: colors.black }}
          >
            {nomeFantasiaLogo || razaoSocialLogo || '—'}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="space-y-2 px-5 pt-4">
          <p className="text-[11px] font-medium" style={{ color: colors.grayText }}>
            {LAUDO_TIPO_ROTULO}
          </p>
          <div className="flex flex-row items-start justify-between gap-4">
            <h2 className="min-w-0 flex-1 text-[26px] font-bold leading-tight text-slate-900">
              {tituloRelatorio}
            </h2>
            <div
              className="mt-3 flex shrink-0 flex-nowrap items-center divide-x divide-slate-200 text-[11px] font-medium"
              style={{ color: colors.grayText }}
            >
              <span className="whitespace-nowrap pr-3">{codigoLaudo}</span>
              <span className="whitespace-nowrap px-3">Emissão: {dataEmissao}</span>
              <span className="whitespace-nowrap pl-3">{META_REFERENCIA_PGR}</span>
            </div>
          </div>
        </div>

        <div className="mt-1 grid w-full grid-cols-[repeat(6,minmax(0,1fr))_minmax(0,0.85fr)_minmax(0,1.35fr)] items-start gap-x-0 px-5 py-4 [&>*]:min-w-0 [&>*:not(:last-child)]:pr-3 [&>*+*]:border-l [&>*+*]:border-slate-200 [&>*+*]:pl-3">
          <MiniFieldPdf label="CNPJ" value={textoCnpj(cadastroEscopo?.cnpj)} />
          <MiniFieldPdf label="Razão Social" value={cadastroEscopo?.razaoSocial?.trim() || '—'} wrap />
          <MiniFieldPdf label="Nome fantasia" value={cadastroEscopo?.nomeFantasia?.trim() || '—'} wrap />
          <MiniFieldPdf label="CEP" value={textoCepUf(cadastroEscopo?.cep, cadastroEscopo?.uf)} />
          <MiniFieldPdf
            label="CNAE principal"
            value={cadastroEscopo?.cnaeSetorSentia?.codigoCnae?.trim() || '—'}
          />
          <MiniFieldPdf label="Grau de Risco" value={cadastroEscopo?.grauRisco?.trim() || '—'} />
          <MiniFieldPdf
            label="# Total Colaboradores"
            value={
              cadastroEscopo?.totalColaboradores != null
                ? String(cadastroEscopo.totalColaboradores)
                : '—'
            }
          />
          <MiniFieldPdf
            label="Representante Legal"
            value={cadastroEscopo?.representanteLegal?.nome?.trim() || '—'}
            wrap
          />
        </div>
      </div>

      <div className="rounded-xl px-5 py-4" style={{ backgroundColor: '#EDF3FD' }}>
        <div className="grid grid-cols-[minmax(0,1.5fr)_repeat(3,auto)_minmax(0,1.2fr)] items-center gap-x-0 *:pr-5 [&>*+*]:border-l [&>*+*]:border-[#B8CBEC] [&>*+*]:pl-5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium" style={{ color: colors.grayText }}>
              Responsável interno
            </p>
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  nomeResponsavel ? '' : 'bg-slate-100 text-slate-400 opacity-70 ring-1 ring-slate-200/80'
                }`}
                style={
                  nomeResponsavel
                    ? { backgroundColor: colors.pinkLight, color: colors.pinkText }
                    : undefined
                }
                aria-hidden
              >
                {iniciaisNome(nomeResponsavel) || '—'}
              </div>
              <div className="min-w-0">
                <p
                  className={`truncate text-sm leading-tight ${
                    nomeResponsavel ? 'font-bold text-slate-900' : 'font-medium text-slate-400'
                  }`}
                >
                  {nomeResponsavel || 'Responsável interno'}
                </p>
                <p
                  className={`truncate text-[11px] ${emailResponsavel ? '' : 'text-slate-400'}`}
                  style={emailResponsavel ? { color: colors.grayText } : undefined}
                >
                  {emailResponsavel || 'E-mail do responsável interno'}
                </p>
              </div>
            </div>
          </div>
          <MiniFieldPdf label="Abertura coleta" value={formatarDataCabecalho(dataInicio)} />
          <MiniFieldPdf label="Encerramento coleta" value={formatarDataCabecalho(dataFim)} />
          <MiniFieldPdf label="Duração" value={duracaoColeta} />
          <MiniFieldPdf label="Anonimização dos dados" value="Respostas individuais inacessíveis" />
        </div>

        <div className="my-4 border-t border-black" />

        <div className="grid grid-cols-[repeat(4,auto)_minmax(0,1fr)] items-start gap-x-0 *:pr-5 [&>*+*]:border-l [&>*+*]:border-[#B8CBEC] [&>*+*]:pl-5">
          <MiniFieldPdf
            label="Colaboradores convidados"
            value={String(convidados)}
            valueClassName="text-[22px] leading-none"
          />
          <MiniFieldPdf
            label="Respondentes"
            value={String(respondentes)}
            valueClassName="text-[22px] leading-none"
          />
          <MiniFieldPdf
            label="Não respondentes"
            value={String(naoRespondentes)}
            valueClassName="text-[22px] leading-none"
          />
          <MiniFieldPdf
            label="Taxa de resposta"
            value={taxaResposta}
            valueClassName="text-[22px] leading-none"
          />
          <p className="text-xs leading-relaxed text-slate-700">
            <span className="font-bold text-slate-900">{NOTA_CABECALHO_TITULO}</span> {NOTA_CABECALHO}
          </p>
        </div>
      </div>
    </>
  )
}

export function LaudoPdfDocument(props: LaudoPdfDocumentProps) {
  const ano = new Date().getFullYear()
  const codigoLaudo = `LT-NR1-${ano}`
  const dataEmissao = formatarDataEmissaoRelatorio(props.dataEmissaoRelatorio)
  const nomeFantasiaRodape = props.cadastroEscopo?.nomeFantasia?.trim() || '—'

  const gheChunks = chunkGhesParaPdf(props.departamentos)
  const layoutInv = layoutDimensoesInventario(props.inventario)

  const paginasPosGhe =
    layoutInv.tipo === 'junto'
      ? 1
      : 1 + layoutInv.chunksInventario.length // dimensões + N inventário

  const totalPaginas = gheChunks.length + paginasPosGhe

  let paginaAtual = 0
  const footerProps = (pagina: number) => (
    <LaudoPdfFooter
      codigoLaudo={codigoLaudo}
      dataEmissao={dataEmissao}
      nomeFantasia={nomeFantasiaRodape}
      pagina={pagina}
      totalPaginas={totalPaginas}
    />
  )

  const pages: ReactNode[] = []

  gheChunks.forEach((chunk) => {
    paginaAtual += 1
    const n = paginaAtual
    pages.push(
      <LaudoPdfPage key={`ghe-${n}`} footer={footerProps(n)}>
        {chunk.comCabecalhoCompleto ? (
          <CabecalhoCompleto
            rotuloEscopo={props.rotuloEscopo}
            logoUrl={props.logoUrl}
            nomeFantasiaLogo={props.nomeFantasiaLogo}
            razaoSocialLogo={props.razaoSocialLogo}
            tituloRelatorio={props.tituloRelatorio}
            codigoLaudo={codigoLaudo}
            dataEmissao={dataEmissao}
            cadastroEscopo={props.cadastroEscopo}
            nomeResponsavel={props.nomeResponsavel}
            emailResponsavel={props.emailResponsavel}
            dataInicio={props.dataInicio}
            dataFim={props.dataFim}
            duracaoColeta={props.duracaoColeta}
            convidados={props.convidados}
            respondentes={props.respondentes}
            naoRespondentes={props.naoRespondentes}
            taxaResposta={props.taxaResposta}
          />
        ) : null}
        <TabelaGhes
          itens={chunk.itens}
          mostrarTotal={chunk.mostrarTotal}
          mostrarNota={chunk.mostrarNota}
          somaRespondentes={props.somaRespondentesDepartamentos}
          mediaGeral={props.mediaGeralDepartamento}
          riscoGeral={props.riscoGeralDepartamento}
        />
      </LaudoPdfPage>,
    )
  })

  if (layoutInv.tipo === 'junto') {
    paginaAtual += 1
    const n = paginaAtual
    pages.push(
      <LaudoPdfPage key={`junto-${n}`} footer={footerProps(n)}>
        <SecaoDimensoes dimensoes={props.dimensoes} />
        <SecaoInventario itens={props.inventario} />
        <SecaoMetodologias />
        <SecaoAssinaturas
          profissional={props.profissionalAssinatura}
          representante={props.representanteAssinatura}
        />
      </LaudoPdfPage>,
    )
  } else {
    paginaAtual += 1
    const nDim = paginaAtual
    pages.push(
      <LaudoPdfPage key={`dim-${nDim}`} footer={footerProps(nDim)}>
        <SecaoDimensoes dimensoes={props.dimensoes} />
      </LaudoPdfPage>,
    )

    layoutInv.chunksInventario.forEach((chunk, idx) => {
      paginaAtual += 1
      const n = paginaAtual
      pages.push(
        <LaudoPdfPage key={`inv-${idx}-${n}`} footer={footerProps(n)}>
          <SecaoInventario itens={chunk.itens} />
          {chunk.ultima ? (
            <>
              <SecaoMetodologias />
              <SecaoAssinaturas
                profissional={props.profissionalAssinatura}
                representante={props.representanteAssinatura}
              />
            </>
          ) : null}
        </LaudoPdfPage>,
      )
    })
  }

  return <div className="laudo-pdf-document">{pages}</div>
}
