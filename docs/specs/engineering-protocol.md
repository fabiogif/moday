# Protocolo de Engenharia — Moday / Alba Tec

Processo para mudanças **Medium** e **High/Critical** (ver §5). Existe porque essas mudanças mexem em auth, tenant, dinheiro ou dados de produção, onde um erro de premissa custa caro: alinhar o plano antes é mais barato que desfazer depois.
Complementa (não substitui) `docs/specs/audit.md`: este arquivo cobre o **antes** (investigar → plano → aprovação); o audit cobre o **depois** (checklist de fechamento).

Prioridade se houver conflito: `moday.md` → `laravel.md` / `react.md` → `graphify.md` → este protocolo.

Não existe `AGENTS.md` neste projeto. Não invente Clean Architecture / DDD / UseCases sem precedente no módulo.

---

## 0. Fontes de verdade

| Prioridade | Fonte |
|------------|--------|
| 1 | `docs/specs/moday.md` + `.cursor/rules/moday.mdc` |
| 2 | `docs/specs/laravel.md` / `react.md` (+ rules) |
| 3 | `docs/specs/graphify.md` + `.cursor/rules/graphify.mdc` |
| 4 | Demais `docs/specs/*` e `.cursor/rules/*` |
| 5 | `CLAUDE.md` |
| 6 | Código do **módulo vizinho** maduro |

Se documentação e implementação divergirem: reporte a inconsistência e siga o padrão predominante do módulo (não a exceção).

---

## 1. Investigar antes de perguntar

Não pergunte o que o repositório já responde.

### Graphify

Para exploração ampla, `graphify query` / `path` / `explain` a partir de `backend/` ou `frontend/` costuma ser mais barato que `Grep` em massa. Depois de alterar código, `graphify update .` na pasta do app modificado (detalhes em `CLAUDE.md`).

### Também consultar

Specs, rules, manifests/lockfiles, `.env.example`, testes, CI/Docker/scripts de deploy, implementações similares no módulo vizinho.

### Não perguntar (já definido)

- Stack: Laravel + Next.js/React + mobile separado
- BE: Routes → Controller → FormRequest → Service → Repository → Model → Resource
- FE: Page → Hook → `apiClient`/`endpoints` → componente reutilizável
- Multi-tenant: `tenant_id` / `AuthTenantService` / `forTenant`
- Auth: `auth:api` + `acl.permission` + `plan.feature` / `plan.order_limit` / `plan.user_limit` quando o módulo usa
- Validação: Form Request (BE) / Zod + RHF (FE)
- Design System Alba Tec (violeta `#7C3AED`, Poppins)
- Naming e pastas: `docs/specs/naming.md` + módulo vizinho

---

## 2. Análise de arquitetura

Antes de propor solução, identificar no módulo alvo:

- Fluxo Controller → Service → Repository (facade + sub-services só se o domínio já tiver, ex. Orders)
- Hooks / `endpoints` / componentes reutilizáveis no FE
- Middleware auth, tenant, ACL, plan
- Abstrações existentes — **estender, não duplicar**

Nunca criar sem precedente: Entities DDD, UseCase classes, ServiceInterface, DTOs/libs “genéricas”.

---

## 3. Análise de impacto

| Área | Checar |
|------|--------|
| Direto | Arquivos nos apps corretos |
| Indireto | Dependências via graphify |
| Compatibilidade | APIs públicas/tenant; mobile se consumir o contrato |
| Banco | Migrations, índices, queries, seeders — sem DROP/TRUNCATE destrutivo sem consentimento explícito |
| FE | Pages, hooks, state, cache cliente |
| BE | Controllers, Services, Repos, Jobs, Events, Permissions, plan features |
| Infra | Docker, Redis/cache, workers, storage, deploy Oracle |

Se afetar **auth, ACL, schema, APIs públicas ou vários módulos**: parar após a análise, explicar riscos e aguardar aprovação.

---

## 4. Plano e aprovação (Medium / High)

Antes de implementar, apresente um plano e espere aprovação explícita, sem editar arquivos até lá. O formato é livre; o plano é bom quando o usuário consegue aprovar ou corrigir sem precisar perguntar nada. Normalmente cobre:

- **Objetivo e critério de aceite**: o que muda para o usuário e como saber que funcionou.
- **Riscos**: principalmente auth, tenant, pagamentos, migrations e dados de produção, com a mitigação de cada um.
- **Plano**: arquivos, migrations, endpoints e testes, com paths reais; como desfazer se der errado (migration down, revert).
- **Perguntas que bloqueiam**: só as que, respondidas errado, invalidam a solução; cada uma com um default recomendado.

Se houver uma alternativa óbvia que você descartou, diga em uma linha por quê.

---

## 5. Proporcionalidade

| Nível | Exemplos | Ação |
|-------|----------|------|
| Small | typo, comentário, rename óbvio, ~&lt;20 linhas | Implementar direto |
| Medium | endpoint no padrão, UI, validação, refactor local | Seção 4 → aprovação → implementar |
| High/Critical | auth, ACL, plan, payments, migrations, infra, delete em massa, sync | Seção 4 → aprovação → implementar |

---

## 6. Durante a implementação

Se assumptions falharem ou a arquitetura divergir:

1. Parar  
2. Explicar o que mudou, risco e plano atualizado  
3. Não improvisar camadas novas  

Preservar:

- Controller fino; Service com regra; Repository só persistência; `ApiResponseClass`
- FE sem regra de negócio no componente; paths em `endpoints`; nunca `use-api.ts` legado
- Secrets só em `.env`
- Preferir 404 a vazar recurso de outro tenant

---

## 7. Princípios

Reuse → Composition → Simplicidade → Convenção do repo → Mudanças pequenas → Compatibilidade → Testabilidade → Segurança multi-tenant.

SOLID, DRY, KISS, YAGNI — sem abstração “para o futuro”.

---

## 8. Proibido

- Duplicar Controller / Service / Repository / Hook / Componente / Modal
- Inventar padrão diferente do módulo vizinho
- Bypass de FormRequest / Zod
- Eloquent ou HTML no Controller (salvo exceção já existente no módulo)
- Quebrar API pública sem aprovação
- Secrets no código; `--no-verify`; force push em main/master
- Commit / push / deploy sem pedido explícito do usuário
- Dead code ou blocos comentados novos

---

## 9. Definition of Done

Só encerre quando:

1. Critérios de aceite ok  
2. Arquitetura do módulo preservada  
3. Sem duplicação / abstração desnecessária  
4. Tenant / auth / ACL / plan respeitados quando aplicável  
5. Validação de input ok  
6. Testes alinhados ao domínio (ou justificativa)  
7. `docs/specs/audit.md` percorrido e desvios bloqueantes corrigidos  
8. Docs/specs atualizados se o contrato mudou  
9. `graphify update .` rodado nos apps tocados  
10. Design System respeitado no FE  

Este protocolo cobre o antes; o `audit.md` continua valendo para o fechamento.
