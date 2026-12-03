<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Plan;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * Cadastro progressivo (só nome/e-mail/senha), configuração do restaurante e checklist de onboarding.
 */
class ProgressiveRegistrationTest extends TestCase
{
    use RefreshDatabase;

    private Plan $planGratis;
    private Plan $planBasico;
    private Plan $planPremium;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();

        $base = ['description' => 'Plano', 'is_active' => true, 'max_users' => 5, 'max_products' => 100, 'max_orders_per_month' => 100, 'has_marketing' => false, 'has_reports' => false];
        $this->planGratis = Plan::create(['name' => 'Grátis', 'url' => 'gratis', 'price' => 0] + $base);
        $this->planPremium = Plan::create(['name' => 'Premium', 'url' => 'premium', 'price' => 200] + $base);
        $this->planBasico = Plan::create(['name' => 'Básico', 'url' => 'basico', 'price' => 49.90] + $base);
    }

    private function minimalPayload(string $suffix = 'a'): array
    {
        return [
            'name' => 'Ana Souza',
            'email' => "ana{$suffix}@test.com",
            'password' => 'password123',
        ];
    }

    /** Registra e devolve [tenant, headers autenticados com e-mail já verificado]. */
    private function registerVerified(string $suffix = 'a'): array
    {
        $response = $this->postJson('/api/register', $this->minimalPayload($suffix))->assertStatus(201);
        User::where('email', "ana{$suffix}@test.com")->update(['email_verified_at' => now()]);

        return [
            Tenant::where('uuid', $response->json('data.user.tenant.uuid'))->firstOrFail(),
            ['Authorization' => 'Bearer '.$response->json('data.token')],
        ];
    }

    public function test_minimal_payload_creates_account_on_cheapest_paid_plan_trial(): void
    {
        $response = $this->postJson('/api/register', $this->minimalPayload());

        $response->assertStatus(201)
            ->assertJsonPath('data.user.tenant.name', 'Restaurante de Ana Souza')
            ->assertJsonPath('data.user.tenant.slug', 'restaurante-de-ana-souza')
            ->assertJsonPath('data.trial_status.is_trial', true);

        $tenant = Tenant::where('name', 'Restaurante de Ana Souza')->firstOrFail();
        $this->assertSame($this->planBasico->id, $tenant->plan_id);
        $this->assertNull($tenant->cnpj);
    }

    public function test_two_accounts_without_cnpj_and_same_owner_name_get_distinct_provisional_names(): void
    {
        $this->postJson('/api/register', $this->minimalPayload('a'))->assertStatus(201);
        $this->postJson('/api/register', $this->minimalPayload('b'))
            ->assertStatus(201)
            ->assertJsonPath('data.user.tenant.name', 'Restaurante de Ana Souza 2');

        $this->assertSame(2, Tenant::whereNull('cnpj')->count());
    }

    public function test_legacy_full_payload_still_works_and_respects_chosen_plan(): void
    {
        $this->postJson('/api/register', [
            'company_name' => 'Cantina Legado',
            'company_cnpj' => '11.222.333/0001-81',
            'name' => 'Admin',
            'email' => 'legado@test.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'plan_id' => $this->planPremium->id,
        ])->assertStatus(201)->assertJsonPath('data.user.tenant.name', 'Cantina Legado');

        $this->assertDatabaseHas('tenants', ['name' => 'Cantina Legado', 'cnpj' => '11222333000181', 'plan_id' => $this->planPremium->id]);
    }

    public function test_password_confirmation_is_still_checked_when_sent(): void
    {
        $this->postJson('/api/register', $this->minimalPayload() + ['password_confirmation' => 'outra-senha'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    public function test_falls_back_to_free_plan_when_no_paid_plan_is_active(): void
    {
        Plan::whereKeyNot($this->planGratis->id)->update(['is_active' => false]);

        $this->postJson('/api/register', $this->minimalPayload())->assertStatus(201)
            ->assertJsonPath('data.trial_status.is_trial', false);
        $this->assertSame($this->planGratis->id, Tenant::firstOrFail()->plan_id);
    }

    public function test_setup_renames_restaurant_regenerates_slug_and_sets_segment(): void
    {
        [$tenant, $headers] = $this->registerVerified();

        $this->withHeaders($headers)->putJson("/api/tenant/{$tenant->uuid}", [
            'name' => 'Pizzaria da Ana',
            'segment' => 'pizzaria',
            'phone' => '11999998888',
        ])->assertOk()
            ->assertJsonPath('data.slug', 'pizzaria-da-ana')
            ->assertJsonPath('data.segment', 'pizzaria');
    }

    public function test_setup_rejects_name_of_another_restaurant_with_422(): void
    {
        Tenant::factory()->create(['name' => 'Nome Ocupado']);
        [$tenant, $headers] = $this->registerVerified();

        $this->withHeaders($headers)->putJson("/api/tenant/{$tenant->uuid}", ['name' => 'Nome Ocupado'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name']);

        // manter o próprio nome não conta como duplicado
        $this->withHeaders($headers)->putJson("/api/tenant/{$tenant->uuid}", ['name' => $tenant->name, 'segment' => 'bar'])
            ->assertOk();
    }

    public function test_setup_rejects_unknown_segment(): void
    {
        [$tenant, $headers] = $this->registerVerified();

        $this->withHeaders($headers)->putJson("/api/tenant/{$tenant->uuid}", ['segment' => 'nave-espacial'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['segment']);
    }

    public function test_onboarding_status_starts_empty_and_follows_real_data(): void
    {
        [$tenant, $headers] = $this->registerVerified();

        $this->withHeaders($headers)->getJson('/api/onboarding/status')
            ->assertOk()
            ->assertJsonPath('data.completed', 0)
            ->assertJsonPath('data.total', 7);

        $this->withHeaders($headers)->putJson("/api/tenant/{$tenant->uuid}", [
            'segment' => 'restaurante',
            'settings' => ['onboarding' => ['menu_published_at' => now()->toIso8601String()]],
        ])->assertOk();

        // dado de exemplo (mesmo instante do cadastro) não conta; criado depois conta
        Category::factory()->create(['tenant_id' => $tenant->id, 'created_at' => $tenant->created_at, 'updated_at' => $tenant->created_at]);
        $this->withHeaders($headers)->getJson('/api/onboarding/status')->assertJsonPath('data.steps.categories', false);

        $this->travel(2)->minutes();
        Category::factory()->create(['tenant_id' => $tenant->id]);
        Order::factory()->create(['tenant_id' => $tenant->id, 'status' => 'Concluído']);

        $this->withHeaders($headers)->getJson('/api/onboarding/status')
            ->assertJsonPath('data.steps.restaurant_info', true)
            ->assertJsonPath('data.steps.menu_published', true)
            ->assertJsonPath('data.steps.categories', true)
            ->assertJsonPath('data.steps.first_product', false)
            ->assertJsonPath('data.steps.first_order_received', true)
            ->assertJsonPath('data.steps.first_order_completed', true);
    }

    public function test_onboarding_status_is_scoped_to_own_tenant(): void
    {
        $other = Tenant::factory()->create();
        Order::factory()->create(['tenant_id' => $other->id, 'status' => 'Concluído']);
        [, $headers] = $this->registerVerified();

        $this->withHeaders($headers)->getJson('/api/onboarding/status')
            ->assertJsonPath('data.steps.first_order_received', false);
    }

    public function test_onboarding_status_requires_authentication(): void
    {
        $this->getJson('/api/onboarding/status')->assertStatus(401);
    }
}
