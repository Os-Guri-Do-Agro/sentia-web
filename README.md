# Sentia Web

Aplicação web da **Sentia** — plataforma com autenticação, gestão de questionários e fluxo público para respostas (links personalizados).

## Stack


| Tecnologia                                         | Uso                             |
| -------------------------------------------------- | ------------------------------- |
| [Next.js](https://nextjs.org) 16 (App Router)      | Framework full-stack            |
| React 19 + TypeScript                              | UI e tipagem                    |
| [Tailwind CSS](https://tailwindcss.com) 4          | Estilização                     |
| [HeroUI](https://www.heroui.com)                   | Componentes de interface        |
| [Supabase](https://supabase.com) (`@supabase/ssr`) | Auth (incluindo OAuth Google)   |
| Bootstrap 5                                        | Parte da base de estilos legada |


## Pré-requisitos

- [Node.js](https://nodejs.org/) (versão compatível com o Next.js 16; LTS recomendado)
- npm (ou yarn / pnpm, se preferir)

## Como rodar localmente

```bash
git clone <url-do-repositório>
cd sentia-web
npm install
```

Crie um arquivo `.env` ou `.env.local` na raiz do projeto com as variáveis necessárias (veja abaixo).

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Scripts


| Comando         | Descrição                   |
| --------------- | --------------------------- |
| `npm run dev`   | Servidor de desenvolvimento |
| `npm run build` | Build de produção           |
| `npm run start` | Sobe o app após `build`     |


## Variáveis de ambiente

Valores concretos não devem ser commitados; configure no `.env` local e no provedor de deploy.


| Variável                        | Obrigatória              | Descrição                                                                            |
| ------------------------------- | ------------------------ | ------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | Sim (client + callback)  | URL base do projeto Supabase (ex.: `https://xxx.supabase.co` ou domínio customizado) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim                      | Chave anônima (pública) do Supabase                                                  |
| `API_URL`                       | Conforme uso no servidor | Base URL da API backend consumida pelas rotas server-side (`src/app/service/api.ts`) |


Para usar **domínio próprio no Auth** em vez de `*.supabase.co`, siga o guia em `[docs/custom-domain-supabase.md](docs/custom-domain-supabase.md)`.

## Estrutura (visão geral)

- `src/app/` — rotas, layouts e API routes (`src/app/api/...`)
- `src/app/components/` — componentes React reutilizáveis
- `src/types/` — tipos e enums compartilhados

Fluxos principais incluem área autenticada (questionários, perfil), rotas públicas de questionário (`/questionario/[urlPersonalizada]`), e callback OAuth em `src/app/auth/callback`.

## Licença / privacidade

Projeto privado (`"private": true` no `package.json`). Não distribuir chaves ou `.env` em repositórios públicos.