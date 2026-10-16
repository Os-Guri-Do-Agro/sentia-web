'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import AppLoading from '@/app/components/ui/appLoading'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import type { VisaoGeralDenuncias } from '@/types/denunciaPainel'
import { normalizarVisao } from './normalizar'
import { AbasDenuncia, CaixaErro, EstadoVazioProtocolos, TabelaDenuncias } from './ui'

export default function VisaoGeralDenuncia() {
  const router = useRouter()
  const [dados, setDados] = useState<VisaoGeralDenuncias | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(null)
    try {
      const resposta = await nextClient<unknown>('/api/denuncia/painel/visao-geral')
      setDados(normalizarVisao(resposta))
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível carregar a visão geral'))
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    void carregar()
  }, [carregar])

  return (
    <div>
      <section className="bg-[#CCCCCC] px-6 pt-8 pb-8 sm:px-10">
        <AbasDenuncia ativa="visao-geral" />
        <div className="mt-10 text-white">
          <img className="mb-4 h-10 w-10" src="/betaProfileManFundoBranco.png" alt="" aria-hidden />
          <h1 className="text-4xl font-bold tracking-tight">Gestão de denúncias.</h1>
          <p className="mt-1 text-[18px] text-white/80">Resumo das principais métricas e protocolos mais urgentes.</p>
        </div>
        {dados && !erro ? (
          <CartoesVisao dados={dados} onAbrirLista={() => router.push('/denuncias?aba=denuncias')} />
        ) : null}
      </section>

      {carregando ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <AppLoading />
        </div>
      ) : erro || !dados ? (
        <CaixaErro mensagem={erro ?? 'Não foi possível carregar a visão geral'} onTentar={carregar} />
      ) : (
        <section className="px-6 py-10 sm:px-10">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-black">Requerem atenção</h2>
            <button
              type="button"
              onClick={() => router.push('/denuncias?aba=denuncias')}
              className="cursor-pointer text-sm font-semibold text-[#1DA1F2]"
            >
              Ver todos
            </button>
          </div>
          {dados.requeremAtencao.length === 0 ? (
            <EstadoVazioProtocolos />
          ) : (
            <TabelaDenuncias itens={dados.requeremAtencao} />
          )}
        </section>
      )}
    </div>
  )
}

function CartoesVisao({ dados, onAbrirLista }: { dados: VisaoGeralDenuncias; onAbrirLista: () => void }) {
  const vazio = visaoVazia(dados)
  return (
    <section className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      <CartaoVisao rotulo="Total denúncias" valor={String(dados.total)} vazio={vazio} onClick={onAbrirLista} />
      <CartaoVisao rotulo="Em investigação" valor={String(dados.emInvestigacao)} vazio={vazio} />
      <CartaoVisao rotulo="Prazo crítico" valor={String(dados.prazoCritico)} vazio={vazio} />
      <CartaoVisao rotulo="Não iniciadas" valor={String(dados.naoIniciadas)} vazio={vazio} />
      <CartaoVisao rotulo="Concluídas" valor={String(dados.concluidas)} vazio={vazio} />
      <CartaoVisao rotulo="Taxa resolução" valor={`${dados.taxaResolucao}%`} vazio={vazio} />
    </section>
  )
}

function visaoVazia(dados: VisaoGeralDenuncias) {
  return (
    dados.total === 0 &&
    dados.emInvestigacao === 0 &&
    dados.prazoCritico === 0 &&
    dados.naoIniciadas === 0 &&
    dados.concluidas === 0 &&
    dados.taxaResolucao === 0
  )
}

function CartaoVisao({
  rotulo,
  valor,
  vazio,
  onClick,
}: {
  rotulo: string
  valor: string
  vazio: boolean
  onClick?: () => void
}) {
  const className =
    'flex h-[120px] flex-col justify-between rounded-[14px] border border-neutral-200 bg-white px-3 py-3 text-left shadow-[0_8px_24px_rgba(0,0,0,0.04)]'
  const conteudo = (
    <>
      <p className="text-[12px] font-bold tracking-[0.12em] text-black uppercase">{rotulo}</p>
      <p className={`mt-1 text-[45px] font-bold tracking-tight ${vazio ? 'text-[#CCCCCC]' : 'text-black'}`}>{valor}</p>
    </>
  )
  if (!onClick) return <div className={className}>{conteudo}</div>
  return (
    <button type="button" onClick={onClick} className={`${className} cursor-pointer`}>
      {conteudo}
    </button>
  )
}
