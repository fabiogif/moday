# Plano: correção de erros de produção do Moday (backend)

Data: 2026-10-08 · Servidor `ubuntu@163.176.233.174` · Container `moday-backend` · Código deployado a partir de `moday/backend/` (rsync no `.gitlab-ci.yml`, **não** de `backend_moday/`).

Ponto de partida: um relatório de logs externo. Os dados abaixo foram **verificados no servidor** (só leitura) e corrigem várias premissas dele. Mesmo diagnóstico já aplicado no distribtec: `distribtec/specs/active/saude-producao-backend/SPEC.md`.

## Diagnóstico verificado

| Erro (relatório) | Total no `laravel.log` | Última ocorrência | Situação real |
|---|---|---|---|
| `Rate limiter [read] is not found` | 4 | 2026-06-01 | **Resolvido**. `read` já está em `bootstrap/app.php:61`. Mas existe definição **triplicada** (também em `AppServiceProvider:164` e `RouteServiceProvider:85`) |
| `array_merge(): Argument #2 ... int given` | 11 | 2026-06-01 | **Resolvido**. Não reaparece há 4 meses. Não exige ação |
| SMTP `535` | 566 | 2026-08-18 | **Resolvido**. Credenciais Brevo presentes (as mesmas que funcionam no distribtec hoje) |
| `Pusher error: 404 Not Found` | **1412** | 2026-10-07 | **Ativo**. `REVERB_HOST=albatec.com.br:443` (nem é o domínio do Moday, que é `rest.albatec.com.br`). Não há container Reverb nem proxy `/app/` no nginx |
| (não estava no relatório) Agendamento morto | — | — | **Ativo, silencioso**. Os 11 jobs estão em `app/Console/Kernel.php`, que o Laravel 11 ignora. `schedule:list` mostra só `inspire` |
| (não estava no relatório) Scheduler duplicado | — | — | O container `moday-scheduler` (`schedule:work`) **e** `/etc/cron.d/moday-scheduler` (`schedule:run` a cada minuto) estão ativos. Assim que houver jobs, todos rodam **2×** |
| (não estava no relatório) Edição manual no servidor | — | 2026-10-01 20:09 | `routes/console.php` foi editado no servidor ("REMOVIDO 2026-10-01: Evolution API desativado"). O `.env` também foi alterado na mesma data. O próximo deploy (rsync `--delete`) **desfaz** a edição e religa `evolution:health` |
| Redis `getaddrinfo` / `Stream is already at the end` | 32 | 2026-09-29 | **Causa identificada**. O `.gitlab-ci.yml:188` roda `up -d --force-recreate` **sem escopo** e recria mysql/redis em todo deploy (o distribtec já corrigiu isso) |
| (não estava no relatório) `CategoryService::update(): Argument #2 must be int` | 18 | 2026-09-26 | **Resolvido**. Assinatura `int\|string` já está em prod |
| (não estava no relatório) Evolution cURL 28 / `WhatsApp indisponível` | 16 / 14 | 2026-09-29 | Evolution foi desligado em 01/10. Para de ocorrer quando `evolution:health` sair do repo |
| Log | `laravel.log` com **39 MB**, sem rotação. `LOG_STACK` vazio | — | Débito |

### Itens do relatório original que **não** devem ser seguidos

- Registrar `read` de novo no `RouteServiceProvider`: já está triplicado. O certo é **remover** duplicatas, não adicionar.
- `QUEUE_CONNECTION=sync`, `CACHE_DRIVER=file`, `SESSION_DRIVER=file`: degradaria a produção (Redis está saudável).
- `app('firebase.jwt')`: não existe; o projeto usa `tymon/jwt-auth`.
- `BROADCAST_DRIVER=redis`: o frontend usa Echo/Reverb, e o driver `redis` exigiria outro servidor de socket.
- Health check com `Mail::raw` real e `auth:api`: gasta cota e o monitor externo não teria token. Usar o padrão do distribtec (handshake SMTP sem envio, rota pública com throttle, resposta só booleana).
- Editar arquivos no servidor: tudo vai pelo repo e pelo CI. Edição manual é sobrescrita no deploy seguinte.

## Fases

### Fase 0: Parar edições manuais (P0, antes de qualquer deploy)
1. Levar para o repo (`moday/backend/routes/console.php`) a remoção de `evolution:health`. Senão o próximo deploy religa o health check do Evolution desativado.
2. Comparar o `.env` do servidor (alterado em 01/10) com `.env.production.example` e registrar o que mudou e por quê.

### Fase 1: Escopar o `--force-recreate` (P0)
`.gitlab-ci.yml:188`: trocar por `up -d --force-recreate app nginx queue-worker scheduler`. Isso elimina os erros de DNS/stream do Redis a cada deploy. É o mesmo fix do distribtec (`af83930`).

### Fase 2: Agendamento (P0)
1. Mover os jobs de `app/Console/Kernel.php` para `routes/console.php` (`Schedule::job(...)`) e apagar o `Kernel.php`.
2. Manter **um** executor: o container `moday-scheduler` (`schedule:work`). Remover `/etc/cron.d/moday-scheduler` (mudança de host, não está no repo; documentar).
3. **Antes de ativar**, levantar em prod (só SELECT) o atraso que cada job vai processar: dunning, downgrades, trials, arquivamento. Mesmo procedimento do distribtec.
4. Teste: asserção de que o `Schedule` contém os jobs esperados.

### Fase 3: Reverb (P1)
Mesmo desenho do distribtec:
- Serviço `reverb` no `docker-compose.production.yml`, em `127.0.0.1:<porta livre>` (8080 é do mailcow e 8081 do distribtec, então usar **8082**).
- Backend: `REVERB_HOST=reverb`, `REVERB_PORT=8080`, `REVERB_SCHEME=http` (rede interna).
- Nginx do host (`rest.albatec.com.br`): `location ~ ^/apps?/` → `127.0.0.1:8082` com headers de Upgrade.
- Frontend: `NEXT_PUBLIC_REVERB_HOST=rest.albatec.com.br:443`, com a chave igual a `REVERB_APP_KEY`, e rebuild.
- Incluir `reverb` no `--force-recreate` escopado da Fase 1.

### Fase 4: Limpeza e observabilidade (P2)
- Remover os `RateLimiter::for('read')` duplicados (deixar só em `bootstrap/app.php`) e conferir se o mesmo vale para os outros limitadores.
- `LOG_STACK=daily,stderr` no template e no CI. Rotacionar ou compactar os 39 MB atuais.
- Pré-check no CI: falhar o deploy com `JWT_SECRET`/`DB_PASSWORD` vazios.
- Portar `/api/health/detailed` + `HealthCheckService` do distribtec, e o healthcheck do container com `fsockopen(127.0.0.1:9000)`.

### Fase 5: Documentar
Runbook em `moday/docs/` cobrindo: diretório ativo (`/home/ubuntu/apps/moday-backend`), "`.env` exige recriar container (+ nginx)", proibição de editar código no servidor e comandos de validação.

## Critérios de aceite

- [ ] Nenhum `Pusher error` novo por 48h após a Fase 3.
- [ ] `schedule:list` em prod lista os jobs. Cada job roda 1× (conferir log de `process-scheduled-orders`).
- [ ] Deploy não reinicia `moday-redis`/`moday-mysql` (conferir `StartedAt` antes e depois).
- [ ] Nenhum `getaddrinfo for redis` após 2 deploys.
- [ ] `routes/console.php` do servidor idêntico ao do repo após o deploy.

## Riscos

- Ligar o agendamento executa dunning, downgrades e expiração de trial **acumulados**. Levantar antes (Fase 2.3).
- Remover a cron do host é uma mudança fora do repo. Registrar no runbook.

---

**Execução:** este plano virou o change OpenSpec [`correcao-erros-producao-backend`](../../openspec/changes/archive/2026-10-08-correcao-erros-producao-backend/proposal.md). A operação do dia a dia está em [`runbook-producao-backend.md`](runbook-producao-backend.md).
