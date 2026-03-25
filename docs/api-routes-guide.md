# Guia: Como funcionam as API Routes neste projeto

## O problema que essa arquitetura resolve

O token de autenticação fica salvo em um **cookie seguro** (HttpOnly), que **só o servidor consegue ler**. O browser não tem acesso direto a ele.

Por isso, quando um componente no browser precisa buscar dados da API externa, ele não pode chamar a API diretamente — precisaria do token. A solução é criar uma "ponte" no servidor Next.js:

```
Browser → Rota Next.js (server) → API Externa
            ↑ aqui o token é lido do cookie
```

---

## Os 4 arquivos que formam o padrão

```
src/app/
├── api/
│   └── questionario/
│       ├── paginado/
│       │   └── route.ts        ← 1. A rota (endpoint Next.js)
│       └── [id]/
│           └── route.ts        ← 1. Rota com parâmetro dinâmico
│
└── service/
    ├── api.ts                  ← 2. Fetch para API externa (usa o cookie)
    ├── quest-service.ts        ← 3. Funções que chamam a API externa
    └── nextClient.ts           ← 4. Fetch para as rotas Next.js (usado no browser)
```

---

## Camada 1 — `api.ts` (fetch para API externa)

```ts
// src/app/service/api.ts
export async function api(path: string, options: RequestInit = {}) {
  const cookieStore = await cookies()         // lê o cookie do servidor
  const token = cookieStore.get('token')?.value

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,       // adiciona o token automaticamente
      ...options.headers,
    },
    cache: 'no-store',
  })

  if (!res.ok) throw new Error(`[${res.status}] ...`)
  return res.json()
}
```

**Quando usar:** Só dentro de arquivos do servidor (services, route.ts). Nunca em Client Components.

---

## Camada 2 — `quest-service.ts` (funções de negócio)

```ts
// src/app/service/quest-service.ts
export async function getQuestionariosPagined(page: number, size: number) {
  return api(`questionario/paginado?page=${page}&size=${size}`, {
    method: 'GET',
  })
}

export async function deleteQuestionario(id: string) {
  return api(`/questionario/${id}`, { method: 'DELETE' })
}
```

**Quando usar:** São as funções que chamam endpoints da API externa. Cada função representa uma operação (buscar, criar, deletar).

---

## Camada 3 — `route.ts` (endpoint do Next.js)

O arquivo `route.ts` dentro de `src/app/api/` cria endpoints acessíveis via HTTP. O nome da pasta vira a URL.

### GET com query params

```ts
// src/app/api/questionario/paginado/route.ts
// URL: GET /api/questionario/paginado?page=1&pageSize=10

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number(searchParams.get('page') ?? '1')
    const size = Number(searchParams.get('pageSize') ?? '10')

    const data = await getQuestionariosPagined(page, size)
    return NextResponse.json(data)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
```

### DELETE com parâmetro na URL

```ts
// src/app/api/questionario/[id]/route.ts
// URL: DELETE /api/questionario/abc123
//                                ^^^^^^ vira o { id }

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params       // pega o valor do [id] da URL

    if (!id) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    await deleteQuestionario(id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
```

### GET + POST na mesma rota

```ts
// src/app/api/secao/route.ts
// GET  /api/secao
// POST /api/secao

export async function GET() {
  try {
    const data = await api('secao', { method: 'GET' })
    return NextResponse.json(data)
  } catch (error) { ... }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()         // lê o body da requisição
    const data = await api('secao', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    return NextResponse.json(data)
  } catch (error) { ... }
}
```

---

## Camada 4 — `nextClient.ts` (fetch no browser)

```ts
// src/app/service/nextClient.ts
export async function nextClient<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {   // chama /api/... do próprio Next.js
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
    cache: 'no-store',
  })

  if (!res.ok) throw new Error(...)
  return res.json() as Promise<T>
}
```

**Quando usar:** Dentro de Client Components (`'use client'`) para chamar suas próprias rotas Next.js.

---

## Fluxo completo de uma requisição

```
Client Component
  └─ nextClient('/api/questionario/paginado?page=1')
        └─ GET /api/questionario/paginado (route.ts)
              └─ getQuestionariosPagined(1, 10)  (quest-service.ts)
                    └─ api('questionario/paginado?page=1&size=10')  (api.ts)
                          └─ fetch(BASE_URL + path, { Authorization: Bearer <token> })
                                └─ API Externa
```

---

## Como criar uma nova rota — passo a passo

### Exemplo: buscar uma seção pelo ID

**Passo 1** — Crie o arquivo da rota:

```
src/app/api/secao/[id]/route.ts
```

**Passo 2** — Escreva a função no service (se ainda não existir):

```ts
// src/app/service/secao-service.ts
import { api } from './api'

export async function getSecaoById(id: string) {
  return api(`secao/${id}`, { method: 'GET' })
}
```

**Passo 3** — Escreva o `route.ts`:

```ts
// src/app/api/secao/[id]/route.ts
import { NextResponse } from 'next/server'
import { getSecaoById } from '@/app/service/secao-service'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params
    const data = await getSecaoById(id)
    return NextResponse.json(data)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
```

**Passo 4** — Use no Client Component:

```tsx
'use client'
import { nextClient } from '@/app/service/nextClient'

const secao = await nextClient<Secao>(`/api/secao/${id}`)
```

---

## Resumo das regras

| Onde estou? | Qual fetch usar? |
|---|---|
| `route.ts` / Server Component / service | `api()` — tem acesso ao cookie |
| Client Component (`'use client'`) | `nextClient()` — chama `/api/...` |

| O que quero fazer? | Estrutura da pasta |
|---|---|
| Rota fixa | `src/app/api/recurso/route.ts` |
| Rota com ID | `src/app/api/recurso/[id]/route.ts` |
| Rota paginada | `src/app/api/recurso/paginado/route.ts` |
