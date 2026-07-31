'use client'

import { useEffect, useRef, useState } from 'react'
import { colors } from '@/app/colors'

type Props = {
  logoUrl?: string | null
  nomeFantasia?: string | null
  razaoSocial?: string | null
  /** Classes de tamanho do círculo (ex.: h-12 w-12). */
  className?: string
  /** Classes do texto da inicial (ex.: text-base). */
  initialClassName?: string
  /** Cor de fundo do fallback. */
  fallbackBg?: string
  /** Chamado quando a imagem falha (ex.: URL assinada expirada) — refaça o GET. */
  onLogoError?: () => void
}

function inicialEmpresa(nomeFantasia?: string | null, razaoSocial?: string | null): string {
  return (nomeFantasia?.trim() || razaoSocial?.trim() || '?').slice(0, 1).toUpperCase()
}

export default function EmpresaLogoAvatar({
  logoUrl,
  nomeFantasia,
  razaoSocial,
  className = 'h-12 w-12 text-base',
  initialClassName,
  fallbackBg = colors.blue,
  onLogoError,
}: Props) {
  const [imgFalhou, setImgFalhou] = useState(false)
  const jaPediuRefresh = useRef(false)
  const url = logoUrl?.trim() || null

  useEffect(() => {
    setImgFalhou(false)
  }, [url])

  const mostrarImg = Boolean(url) && !imgFalhou
  const alt = nomeFantasia?.trim() || razaoSocial?.trim() || 'Logo da empresa'

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white ${className}`}
      style={mostrarImg ? undefined : { backgroundColor: fallbackBg }}
      aria-hidden={!mostrarImg}
    >
      {mostrarImg ? (
        // URL assinada externa — <img> nativo (não next/image)
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url!}
          alt={alt}
          className="h-full w-full object-cover"
          onLoad={() => {
            jaPediuRefresh.current = false
          }}
          onError={() => {
            setImgFalhou(true)
            if (!jaPediuRefresh.current) {
              jaPediuRefresh.current = true
              onLogoError?.()
            }
          }}
        />
      ) : (
        <span className={initialClassName}>{inicialEmpresa(nomeFantasia, razaoSocial)}</span>
      )}
    </div>
  )
}
