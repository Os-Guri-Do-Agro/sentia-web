'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, Pencil, Search } from 'lucide-react'
import { IconeOndeEstaRisco, IconeUser } from '@/icons/icons'
import type { DenunciaListaItem } from '@/types/denunciaPainel'
import {
  corAvatar,
  estiloStatus,
  formatarDataBarra,
  rotuloStatus,
  textoPrazo,
} from './format'

export type AbaDenuncia = 'visao-geral' | 'denuncias' | 'relatorios' | 'equipe'

const ABAS: { id: AbaDenuncia; label: string }[] = [
  { id: 'visao-geral', label: 'Visão Geral' },
  { id: 'denuncias', label: 'Denúncias' },
  { id: 'relatorios', label: 'Relatórios' },
  { id: 'equipe', label: 'Equipe' },
]

export function AbasDenuncia({ ativa }: { ativa: AbaDenuncia }) {
  const router = useRouter()
  return (
    <div className="flex flex-wrap gap-2">
      {ABAS.map((aba) => {
        const selecionada = aba.id === ativa
        return (
          <button
            key={aba.id}
            type="button"
            onClick={() => router.push(`/denuncias?aba=${aba.id}`)}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors ${selecionada ? 'bg-black text-white' : 'bg-white text-black hover:bg-neutral-100'
              }`}
            style={selecionada ? undefined : { backgroundColor: ativa === 'visao-geral' ? '#ffffff' : '#F3F3F3' }}
          >
            {aba.label}
          </button>
        )
      })}
    </div>
  )
}

export function AvatarIniciais({
  iniciais,
  nome,
}: {
  iniciais: string
  nome?: string | null
}) {
  return (
    <span
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
      style={{ backgroundColor: corAvatar(iniciais) }}
      title={nome ?? undefined}
    >
      {iniciais.slice(0, 2).toUpperCase()}
    </span>
  )
}

export function BadgeStatus({ status }: { status: string }) {
  return (
    <span
      className="inline-flex w-[120px] items-center justify-center whitespace-nowrap rounded-[4px] px-3 py-1.5 text-[11px] font-bold tracking-wide uppercase"
      style={estiloStatus(status)}
    >
      {rotuloStatus(status)}
    </span>
  )
}

export function EstadoVazioProtocolos() {
  return (
    <div className="flex flex-col items-start rounded-2xl bg-[#F6F6F6] px-8 py-10">
      <IconeOndeEstaRisco className="mb-2 size-6" aria-hidden />
      <h2 className="text-4xl font-bold tracking-tight text-black">Nenhum protocolo</h2>
      <p className="text-sm text-black">
        De momento não encontramos nenhum protocolo solicitado.
      </p>
    </div>
  )
}

const linhaBase = 'bg-[linear-gradient(#CCCCCC,#CCCCCC)] bg-no-repeat'
export const linhaMeio = `${linhaBase} bg-[length:100%_1px] bg-bottom`
export const linhaInicio = `${linhaBase} bg-[length:calc(100%-32px)_1px] bg-[position:right_bottom]`
export const linhaFim = `${linhaBase} bg-[length:calc(100%-32px)_1px] bg-[position:left_bottom]`

export function TabelaDenuncias({ itens }: { itens: DenunciaListaItem[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-200">
      <table className="min-w-full border-collapse text-left">
        <thead>
          <tr className="text-[11px] font-semibold tracking-[0.14em] text-black">
            <th className="py-3 pt-4 pr-4 pl-[32px] font-semibold">PROTOCOLO</th>
            <th className="px-4 py-3 pt-4 font-semibold">CATEGORIA</th>
            <th className="px-4 py-3 pt-4 font-semibold">RECEBIDA</th>
            <th className="px-4 py-3 pt-4 font-semibold">RESPONSÁVEL</th>
            <th className="px-4 py-3 pt-4 font-semibold">STATUS</th>
            <th className="py-3 pt-4 pr-[32px] pl-4 text-right font-semibold">
              <span className="inline-flex items-center justify-end gap-1">
                PRAZO
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item, indice) => {
            const linha = indice === itens.length - 1
            const inicio = linha ? '' : linhaInicio
            const meio = linha ? '' : linhaMeio
            const fim = linha ? '' : linhaFim
            const prazoCritico = item.statusExibicao === 'PRAZO_CRITICO'
            return (
            <tr key={item.id} className="text-sm font-semibold">
              <td className={`py-2.5 pr-4 pl-[32px] font-semibold text-black ${inicio}`}>{item.protocolo}</td>
              <td className={`px-4 py-2.5 text-black ${meio}`}>{item.categoria?.titulo ?? '—'}</td>
              <td className={`px-4 py-2.5 text-black ${meio}`}>{formatarDataBarra(item.recebidaEm)}</td>
              <td className={`px-4 py-2.5 ${meio}`}>
                {item.responsavel ? (
                  <span className="inline-flex items-center gap-2">
                    <AvatarIniciais iniciais={item.responsavel.iniciais} nome={item.responsavel.nome} />
                    <span className="text-black">{nomeCurto(item.responsavel.nome)}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-neutral-400">
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#F5F5F5]" aria-hidden>
                      <IconeUser className="size-4 opacity-40" />
                    </span>
                    ?
                  </span>
                )}
              </td>
              <td className={`px-4 py-2.5 ${meio}`}>
                <BadgeStatus status={item.statusExibicao} />
              </td>
              <td className={`py-2.5 pr-[32px] pl-4 text-right ${fim}`}>
                <span className="inline-flex items-center justify-end gap-1">
                  <span className={prazoCritico ? 'font-medium' : 'text-black'} style={prazoCritico ? { color: '#E8893A' } : undefined}>
                    {textoPrazo(item.diasRestantes, item.prazoRotulo)}
                  </span>
                  <Link
                    href={`/denuncias/${encodeURIComponent(item.id)}`}
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-neutral-700 hover:bg-neutral-100"
                    aria-label={`Abrir protocolo ${item.protocolo}`}
                  >
                    <Pencil size={16} />
                  </Link>
                </span>
              </td>
            </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function nomeCurto(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (partes.length < 2) return nome
  return `${partes[0]} ${partes[partes.length - 1]!.slice(0, 1)}.`
}

export function CampoBusca({
  valor,
  onChange,
}: {
  valor: string
  onChange: (valor: string) => void
}) {
  return (
    <label className="relative block">
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
      <input
        value={valor}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Busca por protocolo"
        className="h-10 w-56 rounded-full border border-transparent bg-[#F3F3F3] pr-4 pl-9 text-sm text-black outline-none placeholder:text-neutral-400 focus:border-neutral-300"
      />
    </label>
  )
}

export function ChipArquivo({
  nome,
  tamanho,
  onAbrir,
  onRemover,
  desabilitado = false,
  corNome,
  expandido = false,
  fundoBranco = false,
  compacto = false,
}: {
  nome: string
  tamanho?: string
  onAbrir?: () => void
  onRemover?: () => void
  desabilitado?: boolean
  corNome?: string
  expandido?: boolean
  fundoBranco?: boolean
  compacto?: boolean
}) {
  const nomeTamanho = (
    <>
      <span className={`min-w-0 truncate font-medium ${expandido ? 'flex-1' : ''}`} style={corNome ? { color: corNome } : undefined}>
        {nome}
      </span>
      {tamanho ? <span className={`shrink-0 ${expandido ? 'font-normal text-black' : 'text-neutral-500'}`}>({tamanho})</span> : null}
    </>
  )

  return (
    <span className={`items-center ${compacto ? 'inline-flex h-8 w-56 min-w-0 gap-1.5 rounded-md bg-[#F3F4F6] px-2.5 text-[13px]' : `gap-2 px-3 py-2 text-sm ${expandido ? 'flex w-full min-w-0 rounded-[5px] bg-[#F5F5F5]' : `inline-flex max-w-full rounded-lg text-neutral-800 ${fundoBranco ? 'bg-white' : 'bg-[#F3F4F6]'}`}`}`}>
      {compacto ? <span className="flex min-w-0 flex-1 items-center gap-1.5">{nomeTamanho}</span> : nomeTamanho}
      {onAbrir ? (
        <button type="button" onClick={onAbrir} className="shrink-0 cursor-pointer text-neutral-500 hover:text-black" aria-label={`Abrir ${nome}`}>
          <Eye size={compacto ? 14 : 15} />
        </button>
      ) : null}
      {onRemover ? (
        <button
          type="button"
          onClick={onRemover}
          disabled={desabilitado}
          className="shrink-0 cursor-pointer text-[18px] leading-none text-neutral-400 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={`Remover ${nome}`}
        >
          ×
        </button>
      ) : null}
    </span>
  )
}

export function CaixaErro({ mensagem, onTentar }: { mensagem: string; onTentar: () => void }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-6">
      <p className="text-center text-sm text-red-600">{mensagem}</p>
      <button type="button" onClick={onTentar} className="cursor-pointer rounded-lg bg-black px-4 py-2 text-sm text-white">
        Tentar novamente
      </button>
    </div>
  )
}
