'use client'

import {
  formatarDataCurta,
  formatarDataTimeline,
  formatarPrazoCurto,
  mascararProtocolo,
  mensagemAcompanhamento,
  PASSOS_ACOMPANHAMENTO,
} from '@/app/components/denuncia/denunciaFormat'
import { BotaoPrimario } from '@/app/components/denuncia/canalUi'
import AppCheckbox from '@/app/components/ui/appCheckbox'
import { IconeOndeEstaRisco } from '@/icons/icons'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import type { ApiEnvelope, DenunciaAcompanhamento } from '@/types/denunciaCanal'
import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'

export default function CanalAcompanhamento({
  slug,
  onInicio,
}: {
  slug: string
  onInicio: () => void
}) {
  const [protocolo, setProtocolo] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [resultado, setResultado] = useState<DenunciaAcompanhamento | null>(null)
  const [semCorrespondencia, setSemCorrespondencia] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function consultar(event: FormEvent) {
    event.preventDefault()
    const numero = protocolo.trim()
    if (!numero) {
      setErro('Informe o número do protocolo.')
      setResultado(null)
      setSemCorrespondencia(false)
      return
    }

    setCarregando(true)
    setErro(null)
    setSemCorrespondencia(false)
    setResultado(null)
    try {
      const resposta = await nextClient<ApiEnvelope<DenunciaAcompanhamento>>(
        `/api/denuncia/canal/${encodeURIComponent(slug)}/acompanhamento/${encodeURIComponent(numero)}`,
      )
      setResultado(resposta.data)
      setProtocolo(mascararProtocolo(resposta.data.protocolo))
    } catch (error) {
      if (error instanceof NextClientError && error.status === 404) {
        setSemCorrespondencia(true)
        return
      }
      setErro(
        error instanceof NextClientError && error.message
          ? error.message
          : 'Não foi possível consultar o protocolo.',
      )
    } finally {
      setCarregando(false)
    }
  }

  const historico = new Map((resultado?.historico ?? []).map((item) => [item.status, item.ocorridoEm]))

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6">
      <img className="h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
      <p className="mt-3 text-sm text-black">Acompanhamento</p>
      <h1 className="mt-1 text-[32px] leading-tight font-bold tracking-tight text-black">
        Consultar denúncia
      </h1>
      <p className="mt-1 text-[15px] leading-snug text-black">
        Informe o número de protocolo que você recebeu ao finalizar seu relato.
      </p>

      <form onSubmit={consultar} className="mt-10">
        <label htmlFor="protocolo" className="mb-2 block text-sm text-black">
          Número do protocolo *
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            id="protocolo"
            value={protocolo}
            onChange={(event) => {
              setProtocolo(mascararProtocolo(event.target.value))
              setErro(null)
            }}
            placeholder="XXX-9999-99999"
            maxLength={14}
            autoCapitalize="characters"
            spellCheck={false}
            autoComplete="off"
            className="box-border h-[42px] w-full rounded-[6px] bg-[#F5F5F5] px-4 text-sm font-semibold tracking-wide text-black outline-none placeholder:text-neutral-500 sm:w-[280px]"
          />
          <BotaoPrimario type="submit" disabled={carregando} className="!h-[42px] !w-max !rounded-[6px] !px-4 !py-0">
            <Search className="size-4" aria-hidden />
            {carregando ? 'Consultando...' : 'Consultar'}
          </BotaoPrimario>
        </div>
        {erro ? <p className="mt-2 text-sm text-red-600">{erro}</p> : null}
      </form>

      {semCorrespondencia ? (
        <div className="mt-4 w-full max-w-[780px] rounded-[6px] bg-[#F5F5F5] px-4 py-4">
          <IconeOndeEstaRisco className="size-6" aria-hidden />
          <h2 className="mt-2 text-2xl font-bold text-black">Sem correspondência</h2>
          <p className="text-[16px] leading-[1.1] text-black ">
            Parece que nenhum protocolo ativo ou em andamento corresponde ao número inserido, por
            favor verifique se o número está correto ou se o protocolo já foi finalizado.
          </p>
        </div>
      ) : null}

      {resultado ? (
        <div className="mt-8">
          <div className="flex flex-wrap gap-3">
            <Chip rotulo="Categoria" valor={resultado.categoria?.titulo || '—'} />
            <Chip rotulo="Identificação" valor={resultado.anonima ? 'Anônimo' : 'Identificado'} />
            <Chip rotulo="Enviado" valor={formatarDataCurta(resultado.enviadoEm) || '—'} />
            <Chip rotulo="Prazo de resposta" valor={formatarDataCurta(resultado.prazoResposta) || '—'} />
          </div>

          <ol className="mt-4 w-[65%] rounded-[10px] bg-[#F5F5F5] p-[30px]">
            {PASSOS_ACOMPANHAMENTO.map((passo, indice) => {
              const arquivada = resultado.status === 'ARQUIVADA'
              const quandoArquivada = historico.get('ARQUIVADA')
              const indiceParada = arquivada
                ? PASSOS_ACOMPANHAMENTO.findIndex((item) => !historico.get(item.status))
                : -1
              const parada = indiceParada === -1 ? PASSOS_ACOMPANHAMENTO.length - 1 : indiceParada
              const ocorridoEm = historico.get(passo.status)
              const concluido = Boolean(ocorridoEm) && !(arquivada && indice >= parada)
              const momentoArquivada = arquivada && indice === parada
              const ultimo = indice === PASSOS_ACOMPANHAMENTO.length - 1
              return (
                <li key={passo.status} className="relative flex gap-3 pb-6 last:pb-0">
                  {indice < PASSOS_ACOMPANHAMENTO.length - 1 ? (
                    <span className="absolute top-5 bottom-0 left-[8px] w-px bg-[#D4D4D4]" aria-hidden />
                  ) : null}
                  <AppCheckbox checked={concluido} readOnly size="sm" className="relative z-10 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-black">{passo.titulo}</p>
                    {concluido && ocorridoEm ? (
                      <p className="mt-0.5 text-xs text-black">{formatarDataTimeline(ocorridoEm)}</p>
                    ) : momentoArquivada && quandoArquivada ? (
                      <p className="mt-0.5 text-xs text-black">{formatarDataTimeline(quandoArquivada)}</p>
                    ) : (
                      <p className={`mt-1 ${ultimo && resultado.prazoResposta ? 'text-xs text-neutral-400' : 'text-sm text-black'}`}>
                        {ultimo && resultado.prazoResposta
                          ? `Prazo: até ${formatarPrazoCurto(resultado.prazoResposta)}`
                          : 'Aguardando'}
                      </p>
                    )}
                    {momentoArquivada ? (
                      <p className="mt-2 rounded-[4px] bg-[#BEBEBE] px-3 py-2 text-sm text-white">
                        Atenção: Esta denúncia foi arquivada.
                      </p>
                    ) : concluido ? (
                      <p className="mt-2 rounded-[4px] bg-white px-3 py-2 text-sm text-black">
                        {mensagemAcompanhamento(passo.status, resultado.anonima)}
                      </p>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onInicio}
        className="mt-10 cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-black hover:bg-neutral-50"
      >
        Voltar ao início
      </button>
    </div>
  )
}

function Chip({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="min-w-[148px]">
      <p className="mb-1.5 text-xs text-neutral-500">{rotulo}</p>
      <div className="rounded-[6px] bg-[#F5F5F5] px-4 py-2.5 text-sm font-semibold text-black">{valor}</div>
    </div>
  )
}
