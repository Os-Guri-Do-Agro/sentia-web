function somenteDigitos(cpf: string): string {
  return cpf.replace(/\D/g, '')
}

export function validarCpf(cpf: string): boolean {
  const d = somenteDigitos(cpf)
  if (d.length !== 11) return false
  if (/^(\d)\1{10}$/.test(d)) return false

  let soma = 0
  for (let i = 0; i < 9; i++) soma += Number.parseInt(d.charAt(i), 10) * (10 - i)
  let resto = (soma * 10) % 11
  if (resto === 10 || resto === 11) resto = 0
  if (resto !== Number.parseInt(d.charAt(9), 10)) return false

  soma = 0
  for (let i = 0; i < 10; i++) soma += Number.parseInt(d.charAt(i), 10) * (11 - i)
  resto = (soma * 10) % 11
  if (resto === 10 || resto === 11) resto = 0
  if (resto !== Number.parseInt(d.charAt(10), 10)) return false

  return true
}

export function mensagemErroCpfCampo(valorMascarado: string): string | null {
  const d = somenteDigitos(valorMascarado)
  if (d.length === 0) return null
  if (d.length < 11) return 'Informe os 11 dígitos do CPF'
  if (!validarCpf(d)) return 'CPF inválido'
  return null
}
