'use client'

import CanalAcompanhamento from '@/app/components/denuncia/canalAcompanhamento'
import CanalLanding from '@/app/components/denuncia/canalLanding'
import CanalRelato from '@/app/components/denuncia/canalRelato'
import { IconeCanal } from '@/app/components/denuncia/canalUi'
import { nextClient, NextClientError } from '@/app/service/nextClient'
import type {
  ApiEnvelope,
  DenunciaCanal,
  DenunciaCategoria,
  DenunciaCriada,
  DenunciaForm,
} from '@/types/denunciaCanal'
import { FORM_DENUNCIA_VAZIO } from '@/types/denunciaCanal'
import { useEffect, useState } from 'react'

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

type Tela = 'inicio' | 'relato' | 'acompanhar'

export default function CanalPublico({ slug }: { slug: string }) {
  const slugCanal = slug.trim().toLowerCase()
  const slugValido = SLUG_RE.test(slugCanal)
  const [tela, setTela] = useState<Tela>('inicio')
  const [canal, setCanal] = useState<DenunciaCanal | null>(null)
  const [categorias, setCategorias] = useState<DenunciaCategoria[]>([])
  const [carregando, setCarregando] = useState(slugValido)
  const [erroCanal, setErroCanal] = useState<string | null>(slugValido ? null : 'Canal de denúncias não encontrado')
  const [statusCanal, setStatusCanal] = useState<number | null>(slugValido ? null : 404)
  const [form, setForm] = useState<DenunciaForm>(FORM_DENUNCIA_VAZIO)
  const [etapa, setEtapa] = useState(1)
  const [protocolo, setProtocolo] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    if (!slugValido) return
    let ativo = true
    setCarregando(true)
    setErroCanal(null)

    async function carregar() {
      try {
        const canalRes = await nextClient<ApiEnvelope<DenunciaCanal>>(
          `/api/denuncia/canal/${encodeURIComponent(slugCanal)}`,
        )
        if (!ativo) return
        setCanal(canalRes.data)
        setStatusCanal(null)
        try {
          const categoriasRes = await nextClient<ApiEnvelope<DenunciaCategoria[]>>('/api/denuncia/categorias')
          if (!ativo) return
          setCategorias([...categoriasRes.data].sort((a, b) => a.ordem - b.ordem))
        } catch {
          if (ativo) setCategorias([])
        }
      } catch (error) {
        if (!ativo) return
        const status = error instanceof NextClientError ? error.status : 500
        setStatusCanal(status)
        setErroCanal(
          error instanceof NextClientError && error.message
            ? error.message
            : 'Não foi possível abrir este canal.',
        )
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    void carregar()
    return () => {
      ativo = false
    }
  }, [slugCanal, slugValido, tentativa])

  useEffect(() => {
    const nome = canal?.nome?.trim()
    document.title = nome ? `Canal de denúncias · ${nome}` : 'Canal de denúncias'
  }, [canal?.nome])

  function voltarInicio() {
    setTela('inicio')
    if (protocolo) {
      setForm(FORM_DENUNCIA_VAZIO)
      setProtocolo(null)
      setEtapa(1)
    }
  }

  function enviado(data: DenunciaCriada) {
    setProtocolo(data.protocolo)
  }

  if (carregando) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <p className="text-sm text-neutral-500">Carregando canal…</p>
      </div>
    )
  }

  if (erroCanal || !canal) {
    const naoEncontrado = statusCanal === 404
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-6 py-16">
        <IconeCanal />
        <p className="mt-4 text-sm text-neutral-700">Canal de denúncias</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950">
          {naoEncontrado ? 'Canal não encontrado' : 'Não foi possível abrir o canal'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">
          {naoEncontrado
            ? 'O endereço pode estar incorreto ou este canal foi desativado.'
            : erroCanal}
        </p>
        {!naoEncontrado ? (
          <button
            type="button"
            onClick={() => setTentativa((valor) => valor + 1)}
            className="mt-6 w-fit cursor-pointer rounded-lg bg-[#3B82F6] px-4 py-2 text-sm font-semibold text-white"
          >
            Tentar de novo
          </button>
        ) : null}
      </div>
    )
  }

  if (tela === 'relato') {
    return (
      <CanalRelato
        slug={slugCanal}
        categorias={categorias}
        form={form}
        onChange={setForm}
        etapa={etapa}
        onEtapa={setEtapa}
        protocolo={protocolo}
        onEnviado={enviado}
        onInicio={voltarInicio}
      />
    )
  }

  if (tela === 'acompanhar') {
    return <CanalAcompanhamento slug={slugCanal} onInicio={() => setTela('inicio')} />
  }

  return (
    <CanalLanding
      onIniciar={() => {
        if (protocolo) {
          setForm(FORM_DENUNCIA_VAZIO)
          setProtocolo(null)
          setEtapa(1)
        }
        setTela('relato')
      }}
      onAcompanhar={() => setTela('acompanhar')}
    />
  )
}
