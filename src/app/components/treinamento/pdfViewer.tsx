'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Maximize2, X } from 'lucide-react'
import { colors } from '@/app/colors'

type PdfViewerProps = {
  url: string
  title?: string
  className?: string
  onLoadStart?: (url: string) => void
  onLoad?: (url: string) => void
}

const ZOOM_HINT_STORAGE_KEY = 'sentia-pdf-zoom-hint-dismissed'

function ZoomHint({
  className = '',
  onClose,
}: {
  className?: string
  onClose: () => void
}) {
  const kbd =
    'rounded border border-neutral-200 bg-white px-1.5 py-0.5 font-sans text-[11px] font-semibold text-black'
  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 text-xs ${className}`}
      style={{ color: colors.grayMuted }}
    >
      <kbd className={kbd}>Ctrl</kbd>
      <kbd className={kbd}>+</kbd>
      <span>scroll na área do PDF para zoom</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar dica"
        title="Fechar"
        className="pointer-events-auto ml-0.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black"
      >
        <X size={12} strokeWidth={2.5} aria-hidden />
      </button>
    </div>
  )
}

/**
 * Viewer nativo do browser (vetorial / qualidade original).
 * Toolbar do Chrome oculta (#toolbar=0) no preview e na modal expandida.
 */
export default function PdfViewer({
  url,
  title,
  className = '',
  onLoadStart,
  onLoad,
}: PdfViewerProps) {
  const onLoadStartRef = useRef(onLoadStart)
  const onLoadRef = useRef(onLoad)
  const loadedUrlRef = useRef<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [expandido, setExpandido] = useState(false)
  const [montado, setMontado] = useState(false)
  const [dicaVisivel, setDicaVisivel] = useState(false)

  onLoadStartRef.current = onLoadStart
  onLoadRef.current = onLoad

  useEffect(() => {
    setMontado(true)
    try {
      setDicaVisivel(sessionStorage.getItem(ZOOM_HINT_STORAGE_KEY) !== '1')
    } catch {
      setDicaVisivel(true)
    }
  }, [])

  function fecharDica() {
    setDicaVisivel(false)
    try {
      sessionStorage.setItem(ZOOM_HINT_STORAGE_KEY, '1')
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadedUrlRef.current = null
    setExpandido(false)
    setLoading(true)
    setErro(null)
    onLoadStartRef.current?.(url)
  }, [url])

  useEffect(() => {
    if (!expandido) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setExpandido(false)
    }
    window.addEventListener('keydown', onKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [expandido])

  function handleLoad() {
    setLoading(false)
    setErro(null)
    if (loadedUrlRef.current !== url) {
      loadedUrlRef.current = url
      onLoadRef.current?.(url)
    }
  }

  function handleError() {
    setLoading(false)
    setErro('Não foi possível exibir o PDF no navegador.')
  }

  const showLoading = loading && loadedUrlRef.current !== url
  // Inline e modal: sem toolbar nativa do Chrome
  const viewerSrc = `${url}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`

  const iframeClass =
    'absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)] max-w-none border-0 bg-white outline-none'

  const modal =
    montado && expandido
      ? createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-3 sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label={title ?? 'PDF em tela cheia'}
            onClick={() => setExpandido(false)}
          >
            <div
              className="flex h-[min(94vh,100%)] w-[min(96vw,1280px)] max-w-none flex-col overflow-hidden rounded-[12px] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.25)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-100 px-3 py-2"
                style={{ backgroundColor: '#FAFAFA' }}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-black">
                    {title ?? 'Conteúdo'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandido(false)}
                  aria-label="Fechar"
                  title="Fechar"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-black transition-colors hover:bg-neutral-200"
                >
                  <X size={18} strokeWidth={2.25} aria-hidden />
                </button>
              </div>
              <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
                <iframe
                  key={`modal-${url}`}
                  src={viewerSrc}
                  title={title ?? 'Conteúdo do treinamento'}
                  className={iframeClass}
                  style={{ border: 'none', outline: 'none' }}
                />
                {dicaVisivel ? (
                  <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-neutral-200 bg-white/95 px-3 py-1.5 shadow-sm">
                    <ZoomHint onClose={fecharDica} />
                  </div>
                ) : null}
              </div>
            </div>
          </div>,
          document.body,
        )
      : null

  return (
    <div
      className={`relative flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-white ${className}`}
      style={{ backgroundColor: '#ffffff' }}
    >
      <div
        className="flex shrink-0 items-center justify-end gap-1 border-b border-neutral-100 px-2 py-1.5 sm:px-3"
        style={{ backgroundColor: '#FAFAFA' }}
      >
        <button
          type="button"
          onClick={() => setExpandido(true)}
          aria-label="Expandir PDF"
          title="Expandir"
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-semibold text-black transition-colors hover:bg-neutral-200"
        >
          <Maximize2 size={15} strokeWidth={2.25} aria-hidden />
          Expandir
        </button>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
        {showLoading ? (
          <div
            className="absolute inset-0 z-10 flex items-start bg-white p-6"
            style={{ backgroundColor: '#ffffff' }}
          >
            <p className="text-sm" style={{ color: colors.grayMuted }}>
              Carregando conteúdo…
            </p>
          </div>
        ) : null}

        {erro ? (
          <div className="flex h-full flex-col items-start justify-center gap-3 p-6">
            <p className="text-sm text-red-600">{erro}</p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold underline"
              style={{ color: colors.black }}
            >
              Abrir PDF em nova aba
            </a>
          </div>
        ) : (
          <>
            <iframe
              key={url}
              src={viewerSrc}
              title={title ?? 'Conteúdo do treinamento'}
              className={iframeClass}
              style={{ border: 'none', outline: 'none' }}
              onLoad={handleLoad}
              onError={handleError}
            />
            {dicaVisivel ? (
              <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-neutral-200 bg-white/95 px-3 py-1.5 shadow-sm">
                <ZoomHint onClose={fecharDica} />
              </div>
            ) : null}
          </>
        )}
      </div>

      {modal}
    </div>
  )
}
