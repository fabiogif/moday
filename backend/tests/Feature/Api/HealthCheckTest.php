<?php

namespace Tests\Feature\Api;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\Redis;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    #[Test]
    public function health_check_endpoint_retorna_status_ok()
    {
        $response = $this->getJson('/api/health');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'status',
                'timestamp',
                'version'
            ])
            ->assertJson([
                'status' => 'ok'
            ]);

        $this->assertNotEmpty($response->json('timestamp'));
        $this->assertNotEmpty($response->json('version'));
    }

    #[Test]
    public function health_check_endpoint_e_publico()
    {
        // Não deve requerer autenticação
        $response = $this->getJson('/api/health');

        $response->assertStatus(200);
    }

    #[Test]
    public function health_check_retorna_timestamp_valido()
    {
        $response = $this->getJson('/api/health');

        $timestamp = $response->json('timestamp');
        
        // Verifica se é um timestamp válido no formato ISO
        $this->assertMatchesRegularExpression(
            '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{6}Z$/',
            $timestamp
        );
    }

    #[Test]
    public function health_detailed_retorna_200_quando_dependencias_ok()
    {
        Redis::shouldReceive('connection->ping')->andReturn('PONG');

        $this->getJson('/api/health/detailed')
            ->assertStatus(200)
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('checks', ['database' => true, 'redis' => true, 'config' => true, 'smtp' => true]);
    }

    #[Test]
    public function health_detailed_retorna_503_quando_redis_cai()
    {
        Redis::shouldReceive('connection')->andThrow(new \RuntimeException('down'));

        $this->getJson('/api/health/detailed')
            ->assertStatus(503)
            ->assertJsonPath('status', 'degraded')
            ->assertJsonPath('checks.redis', false)
            ->assertJsonPath('checks.database', true);
    }

    #[Test]
    public function health_detailed_retorna_503_sem_jwt_secret_e_nao_expoe_valores()
    {
        Redis::shouldReceive('connection->ping')->andReturn('PONG');
        config(['jwt.secret' => '']);

        $response = $this->getJson('/api/health/detailed')
            ->assertStatus(503)
            ->assertJsonPath('checks.config', false);

        $this->assertStringNotContainsString((string) config('app.key'), $response->getContent());
    }

    #[Test]
    public function scheduler_registra_jobs_de_producao()
    {
        // routes/console.php é a única fonte do agendamento (Laravel 11 ignora Console\Kernel)
        $names = collect(app(Schedule::class)->events())
            ->map(fn ($event) => $event->description)
            ->all();

        foreach (['expire-batches', 'process-dunning-rules', 'process-scheduled-orders', 'purge-expired-tenant-data'] as $job) {
            $this->assertContains($job, $names);
        }

        // Evolution API desativado em 2026-10-01 — não pode voltar ao agendamento
        $commands = collect(app(Schedule::class)->events())->map(fn ($event) => $event->command)->implode(' ');
        $this->assertStringNotContainsString('evolution:health', $commands);
    }
}
