# Tasks

## 1. Agendamento (código)

- [x] 1.1 Mover os jobs de `backend/app/Console/Kernel.php` para `backend/routes/console.php` (`Schedule::job/command`, mesmos horários, `name()` e `withoutOverlapping()`), remover a linha `evolution:health` e apagar o `Kernel.php`. Verificar: `CACHE_STORE=array php artisan schedule:list` lista os 11 jobs e não lista `evolution:health`.
- [x] 1.2 Teste em `backend/tests/Feature` afirmando que o `Schedule` contém `expire-batches`, `process-dunning-rules`, `process-scheduled-orders`, `purge-expired-tenant-data` e não contém `evolution:health`. Verificar: `php artisan test --filter=scheduler` passa.

## 2. Health check

- [x] 2.1 Criar `backend/app/Services/HealthCheckService.php` (port do distribtec) e a rota pública `GET /api/health/detailed` com `throttle:12,1` em `backend/routes/api.php`, ao lado de `/health`. Verificar: os testes da 2.2.
- [x] 2.2 Testes: 200 com tudo ok, 503 com Redis falhando, 503 com `jwt.secret` vazio e corpo sem valores de config. Verificar: `php artisan test --filter=HealthCheck` passa.
- [x] 2.3 Healthcheck do serviço `app` em `backend/docker-compose.production.yml` → `php -r "exit(@fsockopen(\"127.0.0.1\", 9000) ? 0 : 1);"`. Verificar: o comando retorna `exit=0` dentro do `moday-backend` em prod (`docker exec`).

## 3. Reverb (código + templates)

- [x] 3.1 Adicionar o serviço `reverb` (container `moday-reverb`, mesma imagem, `env_file`, volumes do `queue-worker`, `ports: 127.0.0.1:8082:8080`, `php artisan reverb:start --host=0.0.0.0 --port=8080`) em `backend/docker-compose.production.yml`. Verificar: `docker compose -f docker-compose.production.yml config --services` inclui `reverb`.
- [x] 3.2 `backend/.env.production.example`: `REVERB_HOST=reverb`, `REVERB_PORT=8080`, `REVERB_SCHEME=http`, com comentário sobre o host público. `frontend/.env.production.example`: `NEXT_PUBLIC_REVERB_HOST=rest.albatec.com.br`. Verificar: `grep REVERB` nos dois arquivos.

## 4. CI e logs

- [x] 4.1 `.gitlab-ci.yml`: trocar `up -d --force-recreate` sem escopo por `up -d --force-recreate app nginx queue-worker scheduler reverb`, com comentário explicando. Verificar: `grep -n force-recreate .gitlab-ci.yml` e YAML válido (`python -c "import yaml;yaml.safe_load(open('.gitlab-ci.yml'))"`).
- [x] 4.2 `.gitlab-ci.yml`: pré-check `JWT_SECRET` vazio → `exit 1`, antes do recreate. Adicionar `LOG_STACK=daily,stderr` (só se ausente) e o mesmo em `backend/.env.production.example`. Verificar: YAML válido e `grep LOG_STACK`.

- [x] 4.3 (escopo adicionado na implementação) Remover `cmd | grep -q` do `.gitlab-ci.yml`: o runner usa `pipefail` e o SIGPIPE falha jobs de forma intermitente, como no distribtec (pipeline 335). Trocar por `extension_loaded()`, `docker ps -q -f` e here-string. Verificar: `grep -n '| *grep -q' .gitlab-ci.yml` vazio e YAML válido.

## 5. Levantamento antes da ativação (prod, só leitura)

- [x] 5.1 Em `moday-backend`, contar via tinker (só SELECT) o que cada job processaria: lotes vencidos, trials expirados (plano pago), faturas pendentes vencidas, pedidos > 1 ano, tenants em dunning, downgrades vencidos, tenants com purga LGPD vencida, pedidos agendados vencidos. Verificar: tabela registrada no `design.md` (seção Risks). Se houver purga LGPD > 0 ou dunning > 0, parar e pedir confirmação ao usuário antes do grupo 6.

## 6. Configuração do servidor

- [ ] 6.1 `.env` do backend (`/home/ubuntu/apps/moday-backend/.env`, backup antes): manter `REVERB_APP_ID/KEY/SECRET` existentes e definir `REVERB_HOST=reverb`, `REVERB_PORT=8080`, `REVERB_SCHEME=http`. `.env.production` do frontend (`/home/ubuntu/apps/moday-frontend`, backup antes): `NEXT_PUBLIC_REVERB_APP_KEY` igual ao backend, host `rest.albatec.com.br`, porta 443, `https`. Verificar: as chaves batem (comparação sem imprimir o valor).
- [ ] 6.2 Nginx do host (`/etc/nginx/sites-enabled/rest.albatec.com.br`, backup antes): bloco `location ~ ^/apps?/` → `127.0.0.1:8082` com Upgrade/Connection e `proxy_read_timeout 3600s`. Verificar: `nginx -t` ok, reload, e `curl https://rest.albatec.com.br/api/health` = 200.

## 7. Deploy e validação

- [ ] 7.1 Commit e push para `main`; acompanhar o deploy. Verificar: `moday-reverb` e `moday-scheduler` `Up`, `StartedAt` de `moday-mysql`/`moday-redis` inalterado, `curl https://rest.albatec.com.br/api/health` = 200.
- [ ] 7.2 Remover `/etc/cron.d/moday-scheduler` (guardar o conteúdo no runbook). Verificar: `docker exec moday-backend php artisan schedule:list` lista os jobs e não existe mais cron.
- [ ] 7.3 Validar o Reverb: handshake `wss://rest.albatec.com.br/app/<key>` responde `pusher:connection_established` e um `broadcast` de teste não loga `Pusher error`. Verificar: saída do teste e `grep -c "Pusher error"` sem novas linhas.
- [ ] 7.4 Validar `/api/health/detailed` em prod = 200 e todos os checks `true`; `docker logs moday-backend` mostra os logs da app.

## 8. Documentação

- [x] 8.1 Runbook `docs/guias/runbook-producao-backend.md`: diretório ativo, proibição de editar código no servidor, "alterar `.env` exige recriar app+nginx", Reverb (portas, chave compartilhada, rebuild do frontend), scheduler único (e a linha da cron removida, para rollback), comandos de validação. Atualizar `docs/guias/plano-correcao-erros-producao-2026-10.md` apontando para este change. Verificar: links relativos válidos.
