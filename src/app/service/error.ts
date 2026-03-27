export function extrairMensagemErro(error: unknown, fallback: string): string {
  if (!(error instanceof Error)) return fallback

  const mensagem = error.message
  const separador = '—'
  const idx = mensagem.indexOf(separador)

  if (idx >= 0) {
    const trecho = mensagem.slice(idx + separador.length).trim()
    try {
      const parsed = JSON.parse(trecho) as { message?: string }
      if (parsed.message) return parsed.message
    } catch {
    }
  }

  return mensagem || fallback
}
