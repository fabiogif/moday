<?php

namespace Tests\Feature\Api;

use App\Models\Order;
use App\Models\Plan;
use App\Models\Product;
use App\Models\Profile;
use App\Models\Table;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

/**
 * POST /api/offline/orders — pedidos de restaurante feitos offline no app mobile.
 * Preço e total vêm do banco; produtos só do próprio tenant; ACL e limite do plano.
 */
class OfflineOrderPushTest extends TestCase
{
    private Tenant $tenant;
    private User $user;
    private Product $product;

    protected function setUp(): void
    {
        parent::setUp();

        $plan = Plan::factory()->create(['max_orders_per_month' => null]);
        $this->tenant = Tenant::factory()->accessible()->create(['plan_id' => $plan->id]);
        $this->user = User::factory()->create(['tenant_id' => $this->tenant->id]);
        $this->grantFullAccess($this->user, $this->tenant);
        $this->product = Product::factory()->create(['tenant_id' => $this->tenant->id, 'price' => 40, 'is_active' => true]);
    }

    private function push(array $orders, ?User $user = null)
    {
        return $this->withHeaders([
            'Authorization' => 'Bearer ' . JWTAuth::fromUser($user ?? $this->user),
            'Accept' => 'application/json',
        ])->postJson('/api/offline/orders', ['orders' => $orders]);
    }

    private function orderPayload(array $overrides = []): array
    {
        return array_merge([
            'local_id' => 'local-1',
            'total' => 0.01,
            'notes' => 'Sem cebola',
            'items' => [
                ['product_id' => $this->product->id, 'quantity' => 3, 'unit_price' => 0.01],
            ],
        ], $overrides);
    }

    #[Test]
    public function grava_pedido_com_preco_e_total_do_banco(): void
    {
        $response = $this->push([$this->orderPayload()])->assertOk();

        $result = $response->json('results.0');
        $this->assertSame('local-1', $result['local_id']);
        $this->assertTrue($result['success']);

        $order = Order::findOrFail((int) $result['remote_id']);
        $this->assertSame($this->tenant->id, $order->tenant_id);
        $this->assertNotEmpty($order->identify);
        $this->assertEquals(120.0, (float) $order->total);
        $this->assertSame('Sem cebola', $order->comment);

        $item = DB::table('order_product')->where('order_id', $order->id)->first();
        $this->assertSame(3, (int) $item->qty);
        $this->assertEquals(40.0, (float) $item->price);
    }

    #[Test]
    public function soma_linhas_repetidas_do_mesmo_produto(): void
    {
        $response = $this->push([$this->orderPayload(['items' => [
            ['product_id' => $this->product->id, 'quantity' => 2],
            ['product_id' => $this->product->id, 'quantity' => 1],
        ]])])->assertOk();

        $orderId = (int) $response->json('results.0.remote_id');
        $this->assertSame(3, (int) DB::table('order_product')->where('order_id', $orderId)->value('qty'));
        $this->assertEquals(120.0, (float) Order::find($orderId)->total);
    }

    #[Test]
    public function produto_de_outro_tenant_falha_so_o_proprio_pedido(): void
    {
        $other = Tenant::factory()->accessible()->create();
        $foreign = Product::factory()->create(['tenant_id' => $other->id, 'price' => 50]);

        $response = $this->push([
            $this->orderPayload(['local_id' => 'a', 'items' => [['product_id' => $foreign->id, 'quantity' => 100, 'unit_price' => 0.01]]]),
            $this->orderPayload(['local_id' => 'b']),
        ])->assertOk();

        $this->assertFalse($response->json('results.0.success'));
        $this->assertSame('Pedido contém produto inválido.', $response->json('results.0.error'));
        $this->assertTrue($response->json('results.1.success'));
        $this->assertDatabaseMissing('order_product', ['product_id' => $foreign->id]);
        $this->assertSame(1, Order::where('tenant_id', $this->tenant->id)->count());
    }

    #[Test]
    public function mesa_de_outro_tenant_e_rejeitada(): void
    {
        $other = Tenant::factory()->accessible()->create();
        $table = Table::factory()->create(['tenant_id' => $other->id]);

        $response = $this->push([$this->orderPayload(['table_id' => $table->id])])->assertOk();

        $this->assertFalse($response->json('results.0.success'));
        $this->assertSame('Mesa inválida.', $response->json('results.0.error'));
    }

    #[Test]
    public function mantem_horario_offline_recente_e_ignora_antigo(): void
    {
        $recent = now()->subHours(3)->startOfSecond();
        $old = now()->subDays(30);

        $response = $this->push([
            $this->orderPayload(['local_id' => 'recente', 'created_at' => $recent->getTimestampMs()]),
            $this->orderPayload(['local_id' => 'antigo', 'created_at' => $old->getTimestampMs()]),
        ])->assertOk();

        $recentOrder = Order::find((int) $response->json('results.0.remote_id'));
        $oldOrder = Order::find((int) $response->json('results.1.remote_id'));

        $this->assertSame($recent->getTimestamp(), $recentOrder->created_at->getTimestamp());
        $this->assertTrue($oldOrder->created_at->greaterThan(now()->subMinute()));
    }

    #[Test]
    public function payload_malformado_retorna_422(): void
    {
        $this->push([['local_id' => 'x', 'items' => [['product_id' => 'abc', 'quantity' => 0]]]])
            ->assertStatus(422);
    }

    #[Test]
    public function usuario_sem_permissao_recebe_403(): void
    {
        $profile = Profile::factory()->create(['tenant_id' => $this->tenant->id]);
        // ProfileFactory::configure() vincula todas as permissões do tenant ao perfil novo
        $profile->permissions()->detach();
        $waiter = User::factory()->create(['tenant_id' => $this->tenant->id, 'profile_id' => $profile->id]);

        $this->push([$this->orderPayload()], $waiter)->assertForbidden();
        $this->assertSame(0, Order::where('tenant_id', $this->tenant->id)->count());
    }

    #[Test]
    public function plano_no_limite_mensal_bloqueia_o_envio(): void
    {
        $this->tenant->plan->update(['max_orders_per_month' => 1]);
        Order::factory()->create(['tenant_id' => $this->tenant->id]);

        $this->push([$this->orderPayload()])->assertForbidden();
    }
}
