export type PasswordRule = {
  ok: boolean
  label: string
}

export function getPasswordRules(password: string): PasswordRule[] {
  return [
    { ok: password.length >= 6, label: 'Pelo menos 6 letras' },
    { ok: /[A-Z]/.test(password), label: 'Pelo menos 1 Maiúscula' },
    { ok: /[^A-Za-z0-9]/.test(password), label: 'Pelo menos 1 caractere especial' },
  ]
}

export function isPasswordValid(password: string): boolean {
  return getPasswordRules(password).every((rule) => rule.ok)
}
