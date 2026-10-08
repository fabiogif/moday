<?php

use App\Jobs\ApplyScheduledDowngrades;
use App\Jobs\ArchiveOldOrders;
use App\Jobs\CollectTenantMetrics;
use App\Jobs\ExpireBatchesJob;
use App\Jobs\ExpireTrialAccounts;
use App\Jobs\ProcessDunningRules;
use App\Jobs\PurgeExpiredTenantData;
use App\Jobs\SendAdminAlerts;
use App\Jobs\SendTrialNotifications;
use App\Jobs\UpdateOverdueInvoices;
use Illuminate\Support\Facades\Schedule;

// Laravel 11 não carrega app/Console/Kernel.php — o agendamento vive aqui.
// Só executa se houver um processo rodando `schedule:work`/`schedule:run`
// (container `moday-scheduler` em docker-compose.production.yml — executor único).
// `evolution:health` removido: Evolution API desativado em 2026-10-01.

// Transiciona lotes vencidos para status expired às 00:30 todos os dias
Schedule::job(new ExpireBatchesJob())->dailyAt('00:30')->name('expire-batches')->withoutOverlapping();

// Expira trials automaticamente às 00:00 todos os dias
Schedule::job(new ExpireTrialAccounts())->dailyAt('00:00')->name('expire-trial-accounts')->withoutOverlapping();

// Envia notificações de trials próximos da expiração às 09:00 todos os dias
Schedule::job(new SendTrialNotifications())->dailyAt('09:00')->name('send-trial-notifications')->withoutOverlapping();

// ===== Admin System Jobs =====

// Coleta métricas diárias de todos os tenants às 23:00
Schedule::job(new CollectTenantMetrics())->dailyAt('23:00')->name('collect-tenant-metrics')->withoutOverlapping();

// Atualiza faturas vencidas a cada hora
Schedule::job(new UpdateOverdueInvoices())->hourly()->name('update-overdue-invoices')->withoutOverlapping();

// Envia alertas administrativos às 08:00 todos os dias
Schedule::job(new SendAdminAlerts())->dailyAt('08:00')->name('send-admin-alerts')->withoutOverlapping();

// Arquiva pedidos com mais de 1 ano às 02:00 todos os dias
Schedule::job(new ArchiveOldOrders())->dailyAt('02:00')->name('archive-old-orders')->withoutOverlapping();

// Ativa pedidos de venda agendados que chegaram ao horário
Schedule::command('orders:process-scheduled')->everyMinute()->name('process-scheduled-orders')->withoutOverlapping();

// ===== Subscription v2 Jobs =====

// Processa regras de dunning (D0/D3/D5/D7/D30/D90/D120) às 01:00
Schedule::job(new ProcessDunningRules())->dailyAt('01:00')->name('process-dunning-rules')->withoutOverlapping();

// Aplica downgrades agendados que chegaram ao vencimento às 01:30
Schedule::job(new ApplyScheduledDowngrades())->dailyAt('01:30')->name('apply-scheduled-downgrades')->withoutOverlapping();

// Purga dados de tenants LGPD D120 — semanal às 03:00 nas segundas
Schedule::job(new PurgeExpiredTenantData())->weeklyOn(1, '03:00')->name('purge-expired-tenant-data')->withoutOverlapping();
