<?php

namespace App\Http\Controllers\Api;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Api\OfflineSyncRequest;
use App\Http\Requests\Api\PushOfflineOrdersRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\Table;
use App\Services\AuthTenantService;
use App\Services\OfflineSyncService;
use Illuminate\Http\{JsonResponse, Request};
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Auth;

class OfflineSyncController extends Controller
{
    public function __construct(
        protected AuthTenantService $authTenantService,
        protected OfflineSyncService $offlineSyncService,
    ) {}

    /**
     * Returns a snapshot of products, categories and tables for offline use.
     * Supports incremental sync via ?updated_after=<timestamp_ms>
     */
    public function snapshot(Request $request): JsonResponse
    {
        $tenantId     = Auth::user()->tenant_id;
        $updatedAfter = $request->input('updated_after')
            ? \Carbon\Carbon::createFromTimestampMs($request->integer('updated_after'))
            : null;

        $productQuery  = Product::where('tenant_id', $tenantId)->whereNull('deleted_at');
        $categoryQuery = Category::where('tenant_id', $tenantId);
        $tableQuery    = Table::where('tenant_id', $tenantId);

        if ($updatedAfter) {
            $productQuery->where('updated_at', '>=', $updatedAfter);
            $categoryQuery->where('updated_at', '>=', $updatedAfter);
            $tableQuery->where('updated_at', '>=', $updatedAfter);
        }

        $products   = $productQuery->get(['id', 'name', 'price', 'image', 'is_active', 'updated_at']);
        $categories = $categoryQuery->orderBy('sort_order')->get(['id', 'name', 'sort_order']);
        $tables     = $tableQuery->get(['id', 'name', 'status']);

        return response()->json([
            'products' => $products->map(fn ($p) => [
                'id'          => $p->id,
                'name'        => $p->name,
                'price'       => (float) $p->price,
                'category_id' => null,
                'image_url'   => $p->image ? asset('storage/' . $p->image) : null,
                'is_active'   => (bool) $p->is_active,
            ]),
            'categories' => $categories->map(fn ($c) => [
                'id'         => $c->id,
                'name'       => $c->name,
                'sort_order' => $c->sort_order ?? 0,
            ]),
            'tables' => $tables->map(fn ($t) => [
                'id'      => $t->id,
                'name'    => $t->name,
                'section' => null,
                'status'  => $t->status ?? 'free',
            ]),
            'timestamp' => now()->timestampMs(),
        ]);
    }

    /** POST /api/offline/sync */
    public function sync(OfflineSyncRequest $request): JsonResponse
    {
        [$user, $tenantId] = $this->authTenantService->requireAuthenticatedTenant();

        $results = $this->offlineSyncService->syncOrders($tenantId, $user->id, $request->orders);
        $synced  = $this->offlineSyncService->countSynced($results);

        return ApiResponseClass::sendResponse([
            'synced'  => $synced,
            'failed'  => count($results) - $synced,
            'results' => $results,
        ], "{$synced} pedido(s) sincronizado(s)", 200);
    }

    /** GET /api/offline/status */
    public function status(): JsonResponse
    {
        [$user, $tenantId] = $this->authTenantService->requireAuthenticatedTenant();

        return ApiResponseClass::sendResponse([
            'online'    => true,
            'tenant_id' => $tenantId,
            'user_id'   => $user->id,
            'timestamp' => now()->toISOString(),
        ], 'OK', 200);
    }

    /**
     * POST /api/offline/orders — lote de pedidos de restaurante feitos offline no app.
     */
    public function pushOrders(PushOfflineOrdersRequest $request): JsonResponse
    {
        [, $tenantId] = $this->authTenantService->requireAuthenticatedTenant();

        $results = $this->offlineSyncService->pushRestaurantOrders($tenantId, $request->validated()['orders']);

        return response()->json(['results' => $results]);
    }
}
