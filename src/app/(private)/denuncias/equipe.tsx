'use client'

import { useCallback, useEffect, useState } from 'react'
import AppLoading from '@/app/components/ui/appLoading'
import { extrairMensagemErro } from '@/app/service/error'
import { nextClient } from '@/app/service/nextClient'
import type { ResponsavelPainel } from '@/types/denunciaPainel'
import { normalizarEquipe } from './normalizar'
import { AbasDenuncia, AvatarIniciais, CaixaErro, linhaFim, linhaInicio, linhaMeio } from './ui'

export default function EquipeDenuncia() {
  const [equipe, setEquipe] = useState<ResponsavelPainel[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)

  const carregar = useCallback(async () => {
    setCarregando(true)
    setErro(null)
    try {
      const resposta = await nextClient<unknown>('/api/denuncia/painel/equipe')
      setEquipe(normalizarEquipe(resposta))
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível carregar a equipe'))
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    void carregar()
  }, [carregar])

  return (
    <div className="px-6 py-8 sm:px-10">
      <AbasDenuncia ativa="equipe" />
      <img className="mt-10 h-10 w-10" src="/betaProfileMan2.png" alt="" aria-hidden />
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-black">Equipe de compliance.</h1>
      <p className="mt-1 text-[16px] text-black">Membros com acesso ao Canal de Denúncias.</p>

      <div className="mt-8">
        {carregando ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <AppLoading />
          </div>
        ) : erro ? (
          <CaixaErro mensagem={erro} onTentar={carregar} />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-neutral-200">
            <table className="min-w-full border-collapse text-left">
              <thead>
                <tr className="text-[11px] font-semibold tracking-[0.14em] text-black">
                  <th className="py-3 pt-4 pr-4 pl-[32px] font-semibold">MEMBRO</th>
                  <th className="px-4 py-3 pt-4 font-semibold">EMAIL</th>
                  <th className="py-3 pt-4 pr-[32px] pl-4 text-right font-semibold">CARGO</th>
                </tr>
              </thead>
              <tbody>
                {equipe.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 pr-[32px] pl-[32px] text-sm font-semibold text-black">
                      Nenhum membro com acesso ao canal.
                    </td>
                  </tr>
                ) : (
                  equipe.map((membro, indice) => {
                    const ultima = indice === equipe.length - 1
                    return (
                    <tr key={membro.id} className="text-sm font-semibold">
                      <td className={`py-2.5 pr-4 pl-[32px] text-black ${ultima ? '' : linhaInicio}`}>
                        <span className="inline-flex items-center gap-2">
                          <AvatarIniciais iniciais={membro.iniciais} nome={membro.nome} />
                          {membro.nome}
                        </span>
                      </td>
                      <td className={`px-4 py-2.5 text-black ${ultima ? '' : linhaMeio}`}>{membro.email ?? '—'}</td>
                      <td className={`py-2.5 pr-[32px] pl-4 text-right text-black ${ultima ? '' : linhaFim}`}>{membro.cargo ?? '—'}</td>
                    </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
