# Instruções do Projeto — Moday

## Estrutura do repositório

- `backend/` — API Laravel 11 (PHP 8.2)
- `frontend/` — Next.js App Router (React 19, TypeScript)
- `docs/` — documentação; só `docs/specs/` é normativa, o resto é histórico
- `scripts/` — scripts shell utilitários (`scripts/test/`, `backend/scripts/`)

`backend_moday/`, `moday_frontend/`, `moday_mobile/` e `mobile/` são cópias antigas, fora do git (gitignoradas). Não use como referência de código: o código vivo está em `backend/` e `frontend/`. (A pilha Docker local ainda sobe a partir de `backend_moday/`, montando `../backend`.)

## Specs — leia as que a tarefa toca

As specs em `docs/specs/` descrevem o código real. Se o código divergir de uma spec, o código manda; aponte a divergência.

| Quando | Ler |
|--------|-----|
| Qualquer mudança de código | `moday.md` |
| Backend | `backend.md`, `laravel.md` (e `modules.md` para achar o módulo) |
| Frontend | `frontend.md`, `react.md` |
| Criar classe, componente ou arquivo novo | `coding-standards.md`, `design-patterns.md`, `naming.md` |
| Auth, tenant, permissões, dados sensíveis | `security.md` |
| Queries, listagens, cache | `performance.md` |
| Escrever ou ajustar testes | `testing.md` |
| Mudança Medium/High (ver tabela de proporcionalidade) | `engineering-protocol.md` |
| Antes de dar a tarefa por concluída | `audit.md` |
| Não sabe onde algo vive | `architecture.md`, `graphify.md` |
| Termo de domínio desconhecido | `glossary.md` |

Em conflito entre specs: `moday.md` → `laravel.md` / `react.md` → `graphify.md`.

`.cursor/rules/project-specs.mdc` tem o mesmo índice para o Cursor; ao mudar um, mude o outro.

## Princípios

- Siga o padrão do módulo vizinho (Controller → Service → Repository no backend; Page → Hook → `apiClient` no frontend). O projeto não usa Clean Architecture, DDD ou interfaces sem precedente; manter um padrão só é o que deixa a base navegável.
- Antes de criar service, hook ou componente, procure um existente que resolva.
- Antes de concluir, percorra `audit.md` e corrija o que falhar.

## graphify

Cada app tem seu próprio grafo: `backend/graphify-out/` e `frontend/graphify-out/` (o do frontend só existe depois de rodar `/graphify frontend` pela primeira vez). Não há merge entre grafos neste projeto.

- Perguntas sobre o backend: `graphify query "<pergunta>"` (ou `path` / `explain`) a partir de `backend/`. Frontend: a partir de `frontend/`.
- `graphify path "<A>" "<B>"` para relações e `graphify explain "<conceito>"` para conceitos focados retornam um subgrafo bem menor que `GRAPH_REPORT.md` ou grep bruto.
- `graphify-out/GRAPH_REPORT.md` só para revisão ampla, ou quando `query` / `path` / `explain` não bastarem.
- Depois de modificar código, rode `graphify update .` na pasta do app modificado (AST-only quando só código mudou, sem custo de API), para o grafo não ficar desatualizado.
