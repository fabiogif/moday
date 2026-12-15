<?php

namespace App\Services;

use App\Models\PaymentMethod;
use App\Repositories\Contracts\TableRepositoryInterface;
use App\Services\Sale\SaleOrderService;
use Illuminate\Support\Facades\Log;

class OfflineSyncService
{
    public function __construct(
        private readonly SaleOrderService $saleOrderService,
        private readonly OrderService $orderService,
        private readonly TableRepositoryInterface $tableRepository,
    ) {}

    /**
     * Persiste um lote de pedidos de restaurante feitos offline no app.
     * Cada pedido falha sozinho; o resultado por local_id permite ao app limpar a fila.
     */
    public function pushRestaurantOrders(int $tenantId, array $orders): array
    {
        $results = [];

        foreach ($orders as $orderData) {
            $localId = $orderData['local_id'];
            $tableId = isset($orderData['table_id']) ? (int) $orderData['table_id'] : null;

            try {
                if ($tableId) {
                    if (!$this->tableRepository->findForTenant($tableId, $tenantId)) {
                        throw new \DomainException('Mesa inválida.');
                    }
                }

                $order = $this->orderService->createOfflineOrder(
                    $tenantId,
                    $orderData['items'],
                    $tableId,
                    $orderData['notes'] ?? null,
                    $orderData['created_at'] ?? null,
                );

                $results[] = ['local_id' => $localId, 'success' => true, 'remote_id' => (string) $order->id];
            } catch (\DomainException $e) {
                $results[] = ['local_id' => $localId, 'success' => false, 'error' => $e->getMessage()];
            } catch (\Throwable $e) {
                Log::error('Offline order push failed', ['local_id' => $localId, 'error' => $e->getMessage()]);
                $results[] = ['local_id' => $localId, 'success' => false, 'error' => 'Erro interno ao processar pedido.'];
            }
        }

        return $results;
    }

    /**
     * Persists a batch of offline-queued B2B sale orders.
     * Returns per-item results so the client can purge synced entries from its queue.
     */
    public function syncOrders(int $tenantId, int $userId, array $orders): array
    {
        $results = [];

        foreach ($orders as $orderData) {
            $offlineId = $orderData['offline_id'];

            try {
                $paymentMethodName = PaymentMethod::query()
                    ->where('tenant_id', $tenantId)
                    ->where('id', $orderData['payment_method_id'])
                    ->value('name');

                $items = collect($orderData['products'] ?? [])->map(fn (array $item) => [
                    'product_id'       => $item['product_id'],
                    'quantity'         => $item['quantity'],
                    'unit_price'       => $item['price'],
                    'discount_percent' => 0,
                ])->all();

                $validated = [
                    'client_id'         => $orderData['client_id'],
                    'status'            => 'aprovado',
                    'payment_method'    => $paymentMethodName,
                    'payment_term_days' => $orderData['payment_term_days'] ?? 0,
                    'notes'             => $orderData['notes'] ?? null,
                    'freight_amount'    => 0,
                    'discount_amount'   => 0,
                ];

                $saleOrder = $this->saleOrderService->create($tenantId, $userId, $validated, $items);

                Log::info('OfflineSync: sale order created', [
                    'offline_id' => $offlineId,
                    'order_id'   => $saleOrder->id,
                ]);

                $results[] = [
                    'offline_id' => $offlineId,
                    'success'    => true,
                    'order_id'   => $saleOrder->id,
                    'identify'   => $saleOrder->identify,
                ];
            } catch (\Throwable $e) {
                Log::error('OfflineSync: failed', [
                    'offline_id' => $offlineId,
                    'error'      => $e->getMessage(),
                ]);

                $results[] = [
                    'offline_id' => $offlineId,
                    'success'    => false,
                    'error'      => $e->getMessage() ?: 'Erro ao processar pedido',
                ];
            }
        }

        return $results;
    }

    public function countSynced(array $results): int
    {
        return collect($results)->where('success', true)->count();
    }
}
