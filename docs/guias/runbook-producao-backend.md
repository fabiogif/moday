# Runbook de produção: backend Moday

Servidor: Oracle Cloud `ubuntu@163.176.233.174`. Domínio: `rest.albatec.com.br`. Change de origem: [`correcao-erros-producao-backend`](../../openspec/changes/archive/2026-10-08-correcao-erros-producao-backend/proposal.md).

## Diretório ativo e regra de ouro

- Backend: `/home/ubuntu/apps/moday-backend`, sincronizado pelo CI via rsync `--delete` a partir de `backend/`.
- Frontend: `/home/ubuntu/apps/moday-frontend` (systemd, porta 3000).
- **Nunca edite código no servidor.** O próximo deploy sobrescreve tudo, menos `.env` e `storage/`. Em 2026-10-01 o `routes/console.php` foi editado à mão, e a mudança só ficou permanente quando entrou no repo.

## Alterar `.env`

`env_file` só é lido quando o container é **criado**. `config:cache` sozinho não recarrega o `.env`.

```bash
cd /home/ubuntu/apps/moday-backend
cp .env .env.bak-$(date +%Y%m%d%H%M%S)
nano .env
# nginx junto: sem ele o nginx interno mantém o IP antigo do app → 502
docker compose -f docker-compose.production.yml up -d --force-recreate app nginx queue-worker scheduler reverb
```

Nunca recrie `mysql`/`redis` sem necessidade: isso derruba conexões em voo (`getaddrinfo for redis`, `Stream is already at the end`).

## Validação

| O quê | Comando | Esperado |
|---|---|---|
| Dependências | `curl -s https://rest.albatec.com.br/api/health/detailed` | `200`, todos os `checks` `true` |
| Agendamento | `docker exec moday-backend php artisan schedule:list` | 11 jobs de `routes/console.php`, sem `evolution:health` |
| E-mail | `docker exec moday-backend php artisan tinker` → `Mail::raw(...)` | e-mail recebido |
| Logs | `docker logs --since 1h moday-backend` | erros da app aparecem aqui (`LOG_STACK=daily,stderr`) |

## Scheduler (executor único)

- Executor: o container `moday-scheduler` (`php artisan schedule:work`).
- A cron do host `/etc/cron.d/moday-scheduler` foi **removida** em 2026-10-08 porque duplicava as execuções. Para rollback, recriar com:
  ```
  * * * * * ubuntu /usr/bin/docker exec moday-backend php artisan schedule:run 2>&1 | /usr/bin/logger -t moday-scheduler
  ```
  Nunca ative a cron e o container ao mesmo tempo.

## Reverb (WebSocket)

- Container `moday-reverb` em `127.0.0.1:8082`. No host, 8080 é do mailcow e 8081 do Reverb do distribtec.
- O nginx do host (`/etc/nginx/sites-available/rest.albatec.com.br`) faz proxy de `location ~ ^/apps?/` para `127.0.0.1:8082`.
- O backend publica em `REVERB_HOST=reverb:8080` (rede interna). Apontar para o domínio público fazia a requisição cair no Next.js, que respondia 404 (`Pusher error: 404 Not Found`).
- `REVERB_APP_KEY` (backend) precisa ser igual a `NEXT_PUBLIC_REVERB_APP_KEY` em `/home/ubuntu/apps/moday-frontend/.env.production`. É variável de build: trocar a chave exige rebuild do frontend.

## Guardas de deploy (`.gitlab-ci.yml`)

- `JWT_SECRET` vazio **falha** o deploy antes de recriar containers.
- `DB_PASSWORD` e `MYSQL_ROOT_PASSWORD` vêm de variáveis do CI.
- `--force-recreate` é escopado a `app nginx queue-worker scheduler reverb`.
- Sem `cmd | grep -q`: o runner usa `pipefail`, e o SIGPIPE falhava jobs de forma intermitente.
