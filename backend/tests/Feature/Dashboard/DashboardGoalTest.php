<?php

namespace Tests\Feature\Dashboard;

use App\Models\Client;
use App\Models\DashboardGoal;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Profile;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class DashboardGoalTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Tenant $tenant;
    private string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $plan = Plan::factory()->create();
        $this->tenant = Tenant::factory()->accessible()->create([
            'plan_id' => $plan->id,
        ]);
        $this->user = User::factory()->create([
            'tenant_id' => $this->tenant->id,
        ]);
        $this->grantFullAccess($this->user, $this->tenant);
        $this->token = JWTAuth::fromUser($this->user);
    }

    #[Test]
    public function retorna_progresso_do_mes_sem_metas_definidas(): void
    {
        $client = Client::factory()->create([
            'tenant_id' => $this->tenant->id,
            'is_active' => true,
        ]);
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $client->id,
            'status' => 'Entregue',
            'total' => 80,
            'created_at' => now(),
        ]);

        $this->withHeaders($this->headers())
            ->getJson('/api/dashboard/goals')
            ->assertOk()
            ->assertJsonPath('data.revenue.target', null)
            ->assertJsonPath('data.revenue.current', 80)
            ->assertJsonPath('data.orders.current', 1)
            ->assertJsonPath('data.clients.current', 1);
    }

    #[Test]
    public function salva_metas_e_calcula_progresso_com_pedidos_reais(): void
    {
        $client = Client::factory()->create([
            'tenant_id' => $this->tenant->id,
            'is_active' => true,
        ]);
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $client->id,
            'status' => 'Entregue',
            'total' => 150,
            'created_at' => now(),
        ]);
        Order::factory()->create([
            'tenant_id' => $this->tenant->id,
            'client_id' => $client->id,
            'status' => 'Cancelado',
            'total' => 999,
            'created_at' => now(),
        ]);

        $this->withHeaders($this->headers())
            ->putJson('/api/dashboard/goals', [
                'revenue_target' => 300,
                'orders_target' => 2,
                'clients_target' => 4,
            ])
            ->assertOk()
            ->assertJsonPath('data.revenue.target', 300)
            ->assertJsonPath('data.revenue.current', 150)
            ->assertJsonPath('data.revenue.percent', 50)
            ->assertJsonPath('data.orders.current', 1)
            ->assertJsonPath('data.clients.current', 1)
            ->assertJsonPath('data.revenue.completed', false);

        $this->assertDatabaseHas('dashboard_goals', [
            'tenant_id' => $this->tenant->id,
            'revenue_target' => 300,
            'orders_target' => 2,
            'clients_target' => 4,
        ]);
    }

    #[Test]
    public function atualiza_meta_existente_do_mes(): void
    {
        DashboardGoal::query()->create([
            'tenant_id' => $this->tenant->id,
            'period_start' => now()->startOfMonth()->toDateString(),
            'revenue_target' => 100,
            'orders_target' => 10,
            'clients_target' => 5,
        ]);

        $this->withHeaders($this->headers())
            ->putJson('/api/dashboard/goals', [
                'revenue_target' => 500,
                'orders_target' => null,
                'clients_target' => 8,
            ])
            ->assertOk()
            ->assertJsonPath('data.revenue.target', 500)
            ->assertJsonPath('data.orders.target', null)
            ->assertJsonPath('data.clients.target', 8);

        $this->assertSame(1, DashboardGoal::query()->where('tenant_id', $this->tenant->id)->count());
    }

    #[Test]
    public function rejeita_meta_invalida(): void
    {
        $this->withHeaders($this->headers())
            ->putJson('/api/dashboard/goals', [
                'revenue_target' => 0,
                'orders_target' => 1.5,
            ])
            ->assertStatus(422);
    }

    #[Test]
    public function isola_metas_por_tenant(): void
    {
        $otherTenant = Tenant::factory()->accessible()->create([
            'plan_id' => Plan::factory()->create()->id,
        ]);
        DashboardGoal::query()->create([
            'tenant_id' => $otherTenant->id,
            'period_start' => now()->startOfMonth()->toDateString(),
            'revenue_target' => 9999,
            'orders_target' => 99,
            'clients_target' => 50,
        ]);

        $this->withHeaders($this->headers())
            ->getJson('/api/dashboard/goals')
            ->assertOk()
            ->assertJsonPath('data.revenue.target', null);

        $this->withHeaders($this->headers())
            ->putJson('/api/dashboard/goals', [
                'revenue_target' => 200,
            ])
            ->assertOk();

        $this->assertDatabaseHas('dashboard_goals', [
            'tenant_id' => $otherTenant->id,
            'revenue_target' => 9999,
        ]);
        $this->assertDatabaseHas('dashboard_goals', [
            'tenant_id' => $this->tenant->id,
            'revenue_target' => 200,
        ]);
    }

    #[Test]
    public function bloqueia_metas_sem_permissao_do_dashboard(): void
    {
        $profile = Profile::factory()->create([
            'tenant_id' => $this->tenant->id,
            'name' => 'Sem dashboard',
        ]);
        $profile->permissions()->detach();
        $user = User::factory()->create([
            'tenant_id' => $this->tenant->id,
            'profile_id' => $profile->id,
        ]);

        $this->withHeaders([
            'Authorization' => 'Bearer ' . JWTAuth::fromUser($user),
            'Accept' => 'application/json',
        ])
            ->getJson('/api/dashboard/goals')
            ->assertForbidden();
    }

    #[Test]
    public function exige_autenticacao(): void
    {
        $this->getJson('/api/dashboard/goals')->assertUnauthorized();
    }

    private function headers(): array
    {
        return [
            'Authorization' => 'Bearer ' . $this->token,
            'Accept' => 'application/json',
        ];
    }
}
