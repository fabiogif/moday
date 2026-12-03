<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Tenant;
use App\Models\TenantMetrics;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

/** Regressões de erros vistos no log de produção em 2026-12-03. */
class ProductionLogFixesTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function estatisticas_publicas_de_loja_inexistente_retornam_404(): void
    {
        $this->getJson('/api/store/loja-que-nao-existe/reviews/stats')->assertNotFound();
    }

    #[Test]
    public function metricas_diarias_somam_pedidos_concluidos_pela_coluna_total(): void
    {
        $tenant = Tenant::factory()->accessible()->create();
        Order::factory()->create(['tenant_id' => $tenant->id, 'status' => 'Concluído', 'total' => 50]);
        Order::factory()->create(['tenant_id' => $tenant->id, 'status' => 'Entregue', 'total' => 25]);
        Order::factory()->create(['tenant_id' => $tenant->id, 'status' => 'Preparo', 'total' => 999]);

        $metric = TenantMetrics::recordDaily($tenant);

        $this->assertEquals(75, (float) $metric->total_revenue);
    }
}
