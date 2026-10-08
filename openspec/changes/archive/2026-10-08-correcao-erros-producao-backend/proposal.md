# Proposal

## Why

O backend do Moday em produção tem três falhas silenciosas, verificadas no servidor em 2026-10-08:

- **Nenhum job agendado roda.** O Laravel 11 ignora `app/Console/Kernel.php`, e `schedule:list` mostra só `inspire`.
- **Todo evento de tempo real falha.** São 1412 `Pusher error: 404`: `REVERB_HOST=albatec.com.br` e não existe servidor Reverb.
- **Todo deploy derruba a conexão com o Redis.** O `--force-recreate` sem escopo recria mysql e redis, o que gera `getaddrinfo for redis` e `Stream is already at the end`.

Além disso, `routes/console.php` foi editado à mão no servidor em 01/10 para desligar o Evolution. O próximo deploy desfaz essa edição.

## What Changes

- Mover os jobs de `app/Console/Kernel.php` para `routes/console.php` e remover o `Kernel.php`.
- Remover `evolution:health` do agendamento (Evolution desativado em 2026-10-01), trazendo para o repo a edição manual do servidor.
- Garantir um **único** executor do agendamento: o container `moday-scheduler`. A cron do host `/etc/cron.d/moday-scheduler` sai e isso fica documentado.
- Escopar `docker compose up -d --force-recreate` no `.gitlab-ci.yml` para `app nginx queue-worker scheduler reverb`. mysql e redis deixam de ser recriados.
- Adicionar o serviço `reverb` ao `docker-compose.production.yml` (`127.0.0.1:8082`). O backend publica pela rede interna (`reverb:8080`) e o nginx do host faz proxy de `/app/` e `/apps/` em `rest.albatec.com.br`.
- Corrigir os templates de ambiente: no backend, `REVERB_HOST=reverb`. No frontend, `NEXT_PUBLIC_REVERB_HOST=rest.albatec.com.br`, que hoje aponta por engano para `dist.albatec.com.br`.
- Adicionar `GET /api/health/detailed` (DB, Redis, config obrigatória e handshake SMTP sem envio; 503 em falha) e trocar o healthcheck do container `app`, hoje `exit(0)`, por uma checagem real do php-fpm.
- Logs: `LOG_STACK=daily,stderr`, para ter rotação e erros no `docker logs`.
- Pré-check no CI: o deploy falha se `JWT_SECRET` estiver vazio.

Fora de escopo: os erros `Rate limiter [read]` e `array_merge` (último em 2026-06-01, já resolvidos), o SMTP (último em 2026-08-18, credenciais Brevo válidas) e o `CategoryService::update` (assinatura já corrigida em prod).

## Capabilities

### New Capabilities
- `production-operations`: agendamento de jobs em produção, entrega de eventos em tempo real (Reverb), health check de dependências e guardas de deploy do backend.

### Modified Capabilities
(nenhuma)

## Impact

- **Código** (`backend/`): `routes/console.php`, `app/Console/Kernel.php` (removido), `routes/api.php`, novo `app/Services/HealthCheckService.php`, `tests/Feature/...`.
- **Infra**: `backend/docker-compose.production.yml` (serviço `reverb`, healthcheck), `.gitlab-ci.yml` (escopo do recreate, pré-check, `LOG_STACK`), `backend/.env.production.example`, `frontend/.env.production.example`.
- **Servidor** (fora do repo): `.env` do backend (chaves do Reverb), `.env.production` do frontend (chave + rebuild), nginx de `rest.albatec.com.br`, remoção de `/etc/cron.d/moday-scheduler`.
- **Comportamento**: ao ser ativado, o agendamento processa o atraso acumulado (dunning, downgrades, trials). Isso exige levantamento antes da ativação.
- **Referência**: mesmo desenho já aplicado no distribtec (`distribtec/specs/active/saude-producao-backend/SPEC.md`).
