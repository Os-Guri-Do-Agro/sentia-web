'use client'

import { useEffect, useRef, useState } from 'react'
import { colors } from '@/app/colors'

type PdfViewerProps = {
  url: string
  title?: string
  className?: string
  onLoadStart?: (url: string) => void
  onLoad?: (url: string) => void
}

/** Ignora oscilação de scrollbar e ruído de resize */
const WIDTH_STABLE_PX = 24

export default function PdfViewer({
  url,
  title,
  className = '',
  onLoadStart,
  onLoad,
}: PdfViewerProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const onLoadStartRef = useRef(onLoadStart)
  const onLoadRef = useRef(onLoad)
  const renderedUrlRef = useRef<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [containerWidth, setContainerWidth] = useState(0)
  const [renderWidth, setRenderWidth] = useState(0)

  onLoadStartRef.current = onLoadStart
  onLoadRef.current = onLoad

  useEffect(() => {
    const outer = outerRef.current
    if (!outer) return

    const updateWidth = () => {
      const w = Math.floor(outer.clientWidth)
      if (w <= 0) return
      setContainerWidth((prev) =>
        Math.abs(prev - w) < WIDTH_STABLE_PX ? prev : w,
      )
    }

    updateWidth()
    const observer = new ResizeObserver(() => {
      updateWidth()
    })
    observer.observe(outer)
    return () => observer.disconnect()
  }, [])

  // Debounce da rasterização ao redimensionar (ex.: recolher sidebar)
  useEffect(() => {
    if (containerWidth < 200) return
    const t = window.setTimeout(() => {
      setRenderWidth((prev) =>
        Math.abs(prev - containerWidth) < WIDTH_STABLE_PX ? prev : containerWidth,
      )
    }, 140)
    return () => window.clearTimeout(t)
  }, [containerWidth])

  useEffect(() => {
    let cancelled = false
    const container = containerRef.current
    const outer = outerRef.current
    if (!container || !url || renderWidth < 200) return

    const urlChanged = renderedUrlRef.current !== url

    if (outer && urlChanged) {
      outer.scrollTop = 0
    }

    if (urlChanged) {
      setLoading(true)
      setErro(null)
      onLoadStartRef.current?.(url)
    }

    async function render() {
      try {
        const pdfjs = await import('pdfjs-dist')
        pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

        const pdf = await pdfjs.getDocument({ url, withCredentials: false }).promise
        if (cancelled || !container) return

        const cssWidth = renderWidth
        const dpr = window.devicePixelRatio || 1
        const qualityBoost = cssWidth < 640 ? 1.25 : cssWidth < 1024 ? 1.5 : 1.75
        const pixelRatio = Math.max(dpr, 2) * qualityBoost

        const fragment = document.createDocumentFragment()

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          if (cancelled) return
          const page = await pdf.getPage(pageNum)
          const unscaled = page.getViewport({ scale: 1 })
          const displayScale = cssWidth / unscaled.width
          const viewport = page.getViewport({ scale: displayScale * pixelRatio })

          const canvas = document.createElement('canvas')
          canvas.width = Math.floor(viewport.width)
          canvas.height = Math.floor(viewport.height)
          canvas.style.width = '100%'
          canvas.style.height = 'auto'
          canvas.style.backgroundColor = '#ffffff'
          canvas.className = 'mb-3 block bg-white last:mb-0'
          canvas.setAttribute('aria-label', `${title ?? 'PDF'} — página ${pageNum}`)

          const context = canvas.getContext('2d', { alpha: false })
          if (!context) continue

          context.fillStyle = '#ffffff'
          context.fillRect(0, 0, canvas.width, canvas.height)

          await page.render({
            canvasContext: context,
            viewport,
            canvas,
            background: '#ffffff',
            intent: 'print',
          }).promise

          fragment.appendChild(canvas)
        }

        if (cancelled || !container) return
        container.replaceChildren(fragment)
        if (outer && urlChanged) outer.scrollTop = 0
        renderedUrlRef.current = url
        setLoading(false)
        if (urlChanged) onLoadRef.current?.(url)
      } catch {
        if (!cancelled) {
          setErro('Não foi possível exibir o PDF.')
          setLoading(false)
        }
      }
    }

    void render()

    return () => {
      cancelled = true
    }
  }, [url, title, renderWidth])

  const showLoadingOverlay = loading && renderedUrlRef.current !== url

  return (
    <div
      ref={outerRef}
      className={`relative min-h-0 w-full flex-1 overflow-auto bg-white ${className}`}
      style={{ backgroundColor: '#ffffff', scrollbarGutter: 'stable' }}
    >
      {showLoadingOverlay ? (
        <div
          className="absolute inset-0 z-10 flex items-start bg-white p-6"
          style={{ backgroundColor: '#ffffff' }}
        >
          <p className="text-sm" style={{ color: colors.grayMuted }}>
            Carregando conteúdo…
          </p>
        </div>
      ) : null}
      {erro ? <p className="p-6 text-sm text-red-600">{erro}</p> : null}
      <div ref={containerRef} className="w-full bg-white" style={{ backgroundColor: '#ffffff' }} />
    </div>
  )
}
