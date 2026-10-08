# Design

## Context

- O código deployado vem de `moday/backend/`: o job de deploy do backend no `.gitlab-ci.yml` faz rsync `--delete` dele para `/home/ubuntu/apps/moday-backend`, excluindo `.env`, `storage/`, `vendor`. Já `backend_moday/` é outro repositório (`albatecrest`) e não entra aqui.
- O agendamento está em `backend/app/Console/Kernel.php` (11 jobs), mas `bootstrap/app.php` é do estilo Laravel 11 e não carrega esse Kernel. `routes/console.php` só tem `inspire` + `evolution:health`, e no servidor a segunda linha foi removida à mão.
- Executores ativos em prod: o container `moday-scheduler` (`schedule:work`, já no compose) **e** `/etc/cron.d/moday-scheduler` (`docker exec moday-backend php artisan schedule:run` a cada minuto).
- Portas do host: 8080 = mailcow, 8081 = Reverb do distribtec. O nginx do host serve `rest.albatec.com.br` com `/api` e `/storage` → `:8000` e `/` → frontend `:3000`.
- O app container é só php-fpm (`listen = 9000`), sem HTTP local.
- O distribtec já resolveu o mesmo conjunto de problemas (`distribtec/specs/active/saude-producao-backend/SPEC.md`, commits `1455abb` e `cfb384a`). O design reutiliza aquelas soluções.

## Goals / Non-Goals

**Goals:**
- Paridade com o distribtec nas mesmas peças (scheduler, Reverb, health, logs, guardas de CI), para que os dois backends sejam operados igual.

**Non-Goals:**
- Reativar o Evolution/WhatsApp.
- Agendar `RefreshIfoodTokensJob` (existe em `app/Jobs`, mas não estava no Kernel; fica como está).
- Docker secrets/Vault, staging.
- Unificar `backend/` e `backend_moday/`.

## Decisions

1. **Agendamento em `routes/console.php`, com remoção do `Kernel.php`.** É o padrão do Laravel 11. A alternativa, registrar o Kernel em `bootstrap/app.php`, manteria um padrão legado e duas fontes possíveis.
2. **Executor único = container `moday-scheduler`.** Ele já existe, é versionado no compose e é recriado no deploy. A cron do host fica fora do repo, invisível e dependente do nome do container. Remover a cron é ação no host, registrada no runbook.
3. **Reverb como container próprio na mesma imagem**, em `127.0.0.1:8082:8080`, com proxy no nginx do host via `location ~ ^/apps?/`. O backend publica em `reverb:8080` (rede interna): publicar pelo domínio público faz a requisição cair no frontend, que é a causa do 404 atual. A alternativa, `BROADCAST_DRIVER=log`, esconderia o erro sem entregar o tempo real que o frontend já usa (`frontend/src/lib/echo.ts`).
4. **`HealthCheckService` + rota `/api/health/detailed`**, copiados do distribtec, com throttle `12,1`, resposta só booleana e SMTP via `start()/stop()` do transport. O relatório externo sugeria `Mail::raw` real com `auth:api`, mas isso gasta cota e um monitor externo não teria token.
5. **Healthcheck do container** com `php -r "exit(@fsockopen('127.0.0.1', 9000) ? 0 : 1);"`. Não usa `curl localhost` porque o container não tem servidor HTTP.
6. **CI**: o `--force-recreate` passa a listar só `app nginx queue-worker scheduler reverb`. O nginx entra porque, recriando só o app, o nginx interno fica com o IP antigo e responde 502 (aconteceu no distribtec em 2026-10-08). Pré-check de `JWT_SECRET` vazio com `exit 1`. `DB_PASSWORD` já é forçado a partir de variável do CI. `LOG_STACK=daily,stderr` é adicionado se ausente.

## Risks / Trade-offs

- [O primeiro run do scheduler processa o atraso acumulado (dunning, downgrades, expiração de trial, purga LGPD)] → levantamento em prod, só SELECT, antes de recriar o `moday-scheduler` com o código novo. Se houver itens sensíveis, parar o container antes do deploy e ativar depois da revisão.
- [Remover a cron antes do deploy deixa uma janela sem executor] → irrelevante hoje (o schedule em prod está vazio). Ordem: deploy primeiro, cron removida logo depois.
- [O frontend lê `NEXT_PUBLIC_REVERB_*` em build] → a chave precisa estar no `.env.production` do servidor **antes** do build do frontend. Trocar a chave exige rebuild.
- [Proxy `/app/` no nginx do host pode colidir com uma rota do frontend que comece com `/app/`] → conferir as rotas do Next antes. A regex só casa `/app/` e `/apps/`, com barra.

**Levantamento em prod (2026-10-08, só SELECT):** 1 tenant (`active`). Lotes vencidos, trials expirados, faturas vencidas, pedidos > 1 ano, dunning (`Tenant::inDunning()`), downgrades, purga LGPD e pedidos agendados vencidos: todos **0**. Ativar não processa atraso acumulado.

## Migration Plan

1. Merge do código. O deploy do backend sobe o `reverb` e recria `scheduler` com o novo `routes/console.php`.
2. Servidor: gerar `REVERB_APP_ID/KEY` no `.env` do backend com `REVERB_HOST=reverb`, `PORT=8080`, `SCHEME=http`. Copiar a chave para o `.env.production` do frontend com host `rest.albatec.com.br:443`. Fazer isso **antes** do deploy, para o build do frontend já pegar a chave.
3. Nginx do host: adicionar o bloco do Reverb, rodar `nginx -t` e dar reload.
4. Remover `/etc/cron.d/moday-scheduler` depois de confirmar que o `moday-scheduler` lista os jobs.
5. **Rollback**: `git revert` dos commits. Nginx a partir do backup `.bak-<ts>`, `.env` a partir de `.env.bak-<ts>`, e recriar a cron a partir da linha registrada no runbook.
