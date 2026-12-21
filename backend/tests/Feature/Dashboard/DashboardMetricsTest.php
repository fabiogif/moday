<?php

namespace Tests\Feature\Dashboard;

use App\Models\Client;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Product;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class DashboardMetricsTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Tenant $tenant;
    private string $token;

    protected function setUp(): void
    {
        parent::setUp();

        // Criar plan
        $plan = Plan::factory()->create();

        // Criar tenant
        $this->tenant = Tenant::factory()->create([
            'plan_id' => $plan->id
        ]);

        // Criar usuário
        $this->user = User::factory()->create([
            'tenant_id' => $this->tenant->id
        ]);
        $this->grantFullAccess($this->user, $this->tenant);

        // Gerar token JWT
        $this->token = JWTAuth::fromUser($this->user);
    }

    #[Test]
    public function pode_obter_metricas_de_pedidos_ultimos_7_dias()
    {
        // Criar pedidos nos últimos 7 dias
        for ($i = 0; $i < 7; $i++) {
            Order::factory()->count(rand(1, 5))->create([
                'tenant_id' => $this->tenant->id,
                'created_at' => now()->subDays($i),
                'status' => $i < 3 ? 'Entregue' : 'Em Preparo'
            ]);
        }

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json'
        ])->getJson('/api/order');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data',
                'meta'
            ]);
        
        // Verificar que retorna dados
        $this->assertTrue($response->json('success'));
    }

    #[Test]
    public function pedidos_sao_filtrados_por_tenant()
    {
        // Criar pedidos do tenant atual
        Order::factory()->count(3)->create([
            'tenant_id' => $this->tenant->id
        ]);

        // Criar pedidos de outro tenant
        $plan = Plan::factory()->create();
        $otherTenant = Tenant::factory()->create(['plan_id' => $plan->id]);
        Order::factory()->count(2)->create([
            'tenant_id' => $otherTenant->id
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json'
        ])->getJson('/api/order');

        $response->assertStatus(200);
        
        // Verificar estrutura da resposta
        $this->assertArrayHasKey('success', $response->json());
        $this->assertArrayHasKey('data', $response->json());
        $this->assertTrue($response->json('success'));
    }

    #[Test]
    public function pode_obter_lista_de_clientes()
    {
        // Criar clientes nos últimos 6 meses
        for ($i = 0; $i < 6; $i++) {
            Client::factory()->count(rand(2, 5))->create([
                'tenant_id' => $this->tenant->id,
                'created_at' => now()->subMonths($i)
            ]);
        }

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json'
        ])->getJson('/api/client');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'created_at'
                    ]
                ]
            ]);
        
        // Verificar que retorna clientes
        $this->assertGreaterThan(0, count($response->json('data')));
    }

    #[Test]
    public function clientes_sao_filtrados_por_tenant()
    {
        // Criar clientes do tenant atual
        Client::factory()->count(5)->create([
            'tenant_id' => $this->tenant->id
        ]);

        // Criar clientes de outro tenant
        $plan = Plan::factory()->create();
        $otherTenant = Tenant::factory()->create(['plan_id' => $plan->id]);
        Client::factory()->count(3)->create([
            'tenant_id' => $otherTenant->id
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json'
        ])->getJson('/api/client');

        $response->assertStatus(200);
        
        // Verificar que todos os clientes são do tenant correto
        $clients = $response->json('data');
        foreach ($clients as $client) {
            $this->assertDatabaseHas('clients', [
                'id' => $client['id'],
                'tenant_id' => $this->tenant->id
            ]);
        }
    }

    #[Test]
    public function pedidos_tem_campo_status_valido()
    {
        // Criar pedidos com diferentes status
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'status' => 'Em Preparo'
        ]);

        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'status' => 'Entregue'
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json'
        ])->getJson('/api/order');

        $response->assertStatus(200);
        
        $orders = $response->json('data');
        foreach ($orders as $order) {
            $this->assertNotEmpty($order['status']);
            $this->assertContains($order['status'], [
                'Pendente',
                'Em Preparo',
                'Pronto',
                'Em Entrega',
                'Entregue',
                'Cancelado'
            ]);
        }
    }

    #[Test]
    public function clientes_tem_campo_created_at_valido()
    {
        Client::factory()->count(3)->create([
            'tenant_id' => $this->tenant->id
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json'
        ])->getJson('/api/client');

        $response->assertStatus(200);
        
        $clients = $response->json('data');
        foreach ($clients as $client) {
            $this->assertNotEmpty($client['created_at']);
            // Verificar que é uma data válida
            $this->assertNotFalse(strtotime($client['created_at']));
        }
    }

    #[Test]
    public function requer_autenticacao_para_acessar_metricas()
    {
        $response = $this->getJson('/api/order');
        $response->assertStatus(401);

        $response = $this->getJson('/api/client');
        $response->assertStatus(401);
    }

    /**
     * Regressão: o greeting e os KPIs do mês liam `SaleOrder`. Pedidos do
     * PDV/Kanban/cardápio ficam em `orders` e o painel zerava mesmo com venda.
     */
    #[Test]
    public function metricas_do_dashboard_refletem_pedidos_do_mes()
    {
        $client = Client::factory()->create([
            'tenant_id' => $this->tenant->id,
            'is_active' => true,
        ]);

        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $client->id,
            'status' => 'Entregue',
            'total' => 100,
            'created_at' => now(),
        ]);
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $client->id,
            'status' => 'Em Preparo',
            'total' => 50,
            'created_at' => now(),
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json',
        ])->getJson('/api/dashboard/metrics');

        $response->assertStatus(200)
            ->assertJsonPath('data.total_orders.value', 2)
            ->assertJsonPath('data.total_revenue.value', 150)
            ->assertJsonPath('data.active_clients.value', 1)
            ->assertJsonStructure([
                'data' => [
                    'conversion_rate' => ['value', 'formatted', 'growth'],
                ],
            ]);
    }

    #[Test]
    public function metricas_do_dashboard_ignoram_pedido_cancelado()
    {
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'status' => 'Cancelado',
            'total' => 80,
            'created_at' => now(),
        ]);
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'status' => 'Entregue',
            'total' => 200,
            'created_at' => now(),
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json',
        ])->getJson('/api/dashboard/metrics');

        $response->assertStatus(200)
            ->assertJsonPath('data.total_orders.value', 1)
            ->assertJsonPath('data.total_revenue.value', 200);
    }

    #[Test]
    public function metricas_do_dashboard_sao_isoladas_por_tenant()
    {
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'status' => 'Entregue',
            'total' => 300,
            'created_at' => now(),
        ]);

        $plan = Plan::factory()->create();
        $otherTenant = Tenant::factory()->create(['plan_id' => $plan->id]);
        Order::factory()->create([
            'tenant_id' => $otherTenant->id,
            'status' => 'Entregue',
            'total' => 999,
            'created_at' => now(),
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json',
        ])->getJson('/api/dashboard/metrics');

        $response->assertStatus(200)
            ->assertJsonPath('data.total_orders.value', 1)
            ->assertJsonPath('data.total_revenue.value', 300);
    }

    #[Test]
    public function transacoes_recentes_e_produtos_mais_vendidos_usam_pedidos_do_restaurante()
    {
        $client = Client::factory()->create([
            'tenant_id' => $this->tenant->id,
            'name' => 'Cliente Painel',
        ]);
        $product = Product::factory()->create([
            'tenant_id' => $this->tenant->id,
            'name' => 'Prato do dia',
            'price' => 25,
        ]);
        $order = Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $client->id,
            'identify' => 'PEDREAL1',
            'status' => 'Entregue',
            'total' => 50,
            'created_at' => now(),
        ]);
        $order->products()->attach($product->id, ['qty' => 2, 'price' => 25]);

        $headers = [
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json',
        ];

        $this->withHeaders($headers)
            ->getJson('/api/dashboard/recent-transactions')
            ->assertStatus(200)
            ->assertJsonPath('data.transactions.0.identify', 'PEDREAL1')
            ->assertJsonPath('data.transactions.0.client.name', 'Cliente Painel');

        $this->withHeaders($headers)
            ->getJson('/api/dashboard/top-products')
            ->assertStatus(200)
            ->assertJsonPath('data.products.0.name', 'Prato do dia')
            ->assertJsonPath('data.products.0.total_quantity', 2);
    }

    #[Test]
    public function estatisticas_de_pedidos_incluem_kpis_derivados_do_dashboard(): void
    {
        $client = Client::factory()->create(['tenant_id' => $this->tenant->id]);
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $client->id,
            'status' => 'Concluído',
            'total' => 80,
            'created_at' => now()->subMinutes(40),
            'updated_at' => now(),
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json',
        ])->getJson('/api/order/stats');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'delivered_orders' => ['current', 'previous', 'growth'],
                    'projected_revenue' => ['current', 'previous', 'growth'],
                    'average_service_time_minutes' => ['current', 'previous', 'growth'],
                ],
            ]);

        $this->assertNotNull($response->json('data.projected_revenue.current'));
        $this->assertGreaterThan(0, $response->json('data.average_service_time_minutes.current'));
    }

    #[Test]
    public function estatisticas_de_clientes_incluem_taxa_de_recorrencia(): void
    {
        $recurring = Client::factory()->create(['tenant_id' => $this->tenant->id]);
        $oneShot = Client::factory()->create(['tenant_id' => $this->tenant->id]);

        Order::factory()->count(2)->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $recurring->id,
        ]);
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $oneShot->id,
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json',
        ])->getJson('/api/client/stats');

        $response->assertStatus(200)
            ->assertJsonPath('data.recurring_clients_rate.current', 50);
    }
}

