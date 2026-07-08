---
id: ADR-011
title: Presentation Stack and Data Architecture
type: adr
status: superseded
superseded_by: ADR-010
created: 2026-06-30
updated: 2026-07-01
author: Miguel Martins
language: pt-br
supersedes: [ADR-010 (parcial)]
tags: [architecture, frontend, nextjs, tauri, integration, data-layer]
---

> **Nota:** Esta decisao foi superada — a implementacao real usa Vite 6 + React 18 + Tailwind 3 + React Router DOM. Consulte ADR-010 para a arquitetura final.

## Contexto

A migracao do Svelte para React (ADR-010) definiu React como framework de UI, mas deixou duas questoes em aberto: (1) qual build tool/routing usar (Vite vs Next.js), e (2) como integrar o frontend React com o Tauri e o backend Rust.

A implementacao inicial usou Next.js API Routes + Prisma ORM como camada de persistencia. Contudo, a analise da arquitetura real revelou que o Tauri ja possuia uma camada Rust completa (commands, engine, models, repositories) que nao era utilizada pelo frontend — criando duas camadas de dados paralelas e conflitantes.

Apos pesquisa de referencias (detalhadas abaixo), a decisao foi consolidar a arquitetura para usar Tauri Commands + rusqlite como camada primaria de dados, alinhando-se com as melhores praticas da comunidade Tauri.

## Alternativas Consideradas

### Para a Stack de Apresentacao

- **A: React 18 + Vite + React Router.** Plano original do ADR-010. Build rapido, configuracao simples. Porem, Vite puro exigiria configuracao manual de roteamento, otimizacao de assets e integracao com Tauri.

- **B: Next.js 16 (SPA mode) + Tauri.** Next.js em modo `output: "standalone"` gera um build estatico que o Tauri serve como WebView. App Router oferece roteamento nativo, suporte a layouts aninhados, e integracao direta com Tauri via commands.

- **C: Remix ou outro meta-framework.** Opcoes adicionais avaliadas, mas com menor suporte de comunidade e integracao Tauri menos testada.

### Para a Camada de Dados

- **D: API Routes + Prisma ORM (Atual).** Implementacao atual. Funcional, mas adiciona uma camada HTTP desnecessaria em um app desktop, duplica modelos de dados (Prisma schema + Rust structs), e viola ADR-002 (amount como Float no Prisma).

- **E: Tauri Commands + rusqlite (Decidido).** O frontend chama `invoke()` diretamente para o Rust. Uma unica camada de dados, tipos consistentes (i64 para centavos), sem servidor HTTP interno, sem duplicacao de schema.

## Decisao

### Camada de Apresentacao

Usar Next.js 16 (App Router) em modo SPA (sem SSR), servido via Tauri.

**Configuracao:**
- `next.config.js`: `output: "standalone"`
- `tauri.conf.json`: `build.frontendDist: "../.next/standalone"`
- Dev: Next.js dev server em `localhost:3001`, Tauri consome via `devUrl`

### Camada de Dados

Usar Tauri Commands + rusqlite como interface primaria de persistencia. O frontend chama `invoke('commandName', { ... })` para todas as operacoes de dominio (CRUD de planners, members, transactions, goals).

**API Routes do Next.js** sao mantidas como camada auxiliar para:
- Operacoes de seed de dados (`POST /api/seed`)
- Relatorios e exportacoes (`GET /api/reports`, `/api/quadros/export`)
- Integracao com LLM local (`POST /api/ollama`)
- Ferramentas de desenvolvimento (changelog, health check)

**Libraries de frontend:**
- TanStack Query: gerenciamento de cache e estado server-side para chamadas `invoke()`
- react-hook-form + Zod: validacao de formularios na borda do frontend
- Zustand: estado global client-side (navegacao, preferencias)

## Consequencias

### Positivas

- Uma unica fonte de verdade para dados (Rust models/structs)
- Tipos consistentes: `amount_cents: i64` em vez de `amount: Float` (resolve ADR-002)
- Sem duplicacao de schema (elimina Prisma schema)
- IPC nativo (message passing) em vez de HTTP localhost — menor latencia, zero overhead de serializacao HTTP
- Bundle menor (sem runtime Prisma no frontend)
- Seguranca: modelo de capacidades do Tauri para acesso a dados (capabilities)
- Separacao clara de camadas: Frontend (UI) → Tauri Commands (API) → Engine (regras) → Repositories (dados)

### Negativas

- Compilacao Rust mais lenta que TypeScript puro para iterar
- Debugging de `invoke()` menos ergonomico que `fetch()` (sem Network tab do DevTools)
- Curva de aprendizado: contribuidores precisam de Rust para o backend
- Necessidade de migrar dados existentes do `prisma/dev.db` para o formato `.planner`

### Neutras

- API Routes do Next.js permanecem como camada auxiliar — nao sao removidas, apenas rebaixadas de primarias para auxiliares
- O Rust backend existente (`src-tauri/src/commands/`, `engine/`, `models/`, `repositories/`) ja esta preparado — o trabalho e conectar o frontend via `invoke()`

## Referencias

### Oficiais

- [Tauri Architecture (v2.tauri.app)](https://v2.tauri.app/concept/architecture/) — IPC por message passing, nao HTTP
- [Tauri v2 CN (v2.tauri.org.cn)](https://v2.tauri.org.cn/develop/) — Documentacao oficial chinesa, mesmo padrao

### Projetos Production (GitHub)

- [Hermes Express (hxzss/hermes-express)](https://github.com/hxzss/hermes-express) — "Direct IPC: React calls Rust via invoke(), not HTTP roundtrips. ~40 native Rust commands, zero extra processes."
- [SideX (mingjyesheng-ioteye/bb_sidex)](https://github.com/mingjyesheng-ioteye/bb_sidex) — "VS Code rebuilt on Tauri. Storage: SQLite via rusqlite."
- [Ollama Grid Search (dezoito/ollama-grid-search)](https://github.com/dezoito/ollama-grid-search) — "SQLite is a natural fit for Tauri applications: serverless, zero configuration, single file."

### Comunidade Chinesa

- [CSDN: Por que escolher invoke em vez de Axios](https://blog.csdn.net/weixin_43361722/article/details/160825363) — "IPC evita restricoes CORS, ideal para integracao profunda com sistema local"
- [Alibaba Cloud: Tauri + Rust full guide](https://developer.aliyun.com/article/1535195) — Tutorial oficial do ecossistema Alibaba, padrao invoke()
- [Huawei Cloud: Tauri framework guide](https://bbs.huaweicloud.com/blogs/429005) — "Tauri API customizada: invoke() no frontend, #[tauri::command] no Rust"

### Arquitetura de Software

- [Clean Architecture e DDD em Rust (navy.systems)](https://navy.systems/articles/clean-architecture-and-domain-driven-design-in-rust) — Entities → Use Cases → Interfaces → Infrastructure
- [Tauri v2 Rust Backend Guide (Oflight Japan)](https://www.oflight.co.jp/en/columns/tauri-v2-rust-backend-development) — State API, command patterns, database integration
- [How I Build Desktop Apps with Tauri + Rust (VoidCraft)](https://voidcraft-blog.vercel.app/blog/how-i-build-desktop-apps-with-tauri-rust/) — "The frontend stays familiar. The privileged work moves behind commands."

### Internas

- ADR-002: Valores em Centavos (armazenamento como inteiros)
- ADR-010: Frontend Migration from Svelte to React
- GUARDRAILS.md: G-A01 (Core-First), G-A02 (Offline-First)
- `next.config.js`: `output: "standalone"`
- `tauri.conf.json`: `build` section