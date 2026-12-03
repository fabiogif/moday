<?php

namespace App\Repositories;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Repositories\Contracts\OnboardingRepositoryInterface;
use Carbon\CarbonInterface;

class OnboardingRepository implements OnboardingRepositoryInterface
{
    public function hasProductsTouchedSince(int $tenantId, CarbonInterface $since): bool
    {
        return Product::where('tenant_id', $tenantId)->where('updated_at', '>', $since)->exists();
    }

    public function hasCategoriesTouchedSince(int $tenantId, CarbonInterface $since): bool
    {
        return Category::where('tenant_id', $tenantId)->where('updated_at', '>', $since)->exists();
    }

    public function hasOrders(int $tenantId): bool
    {
        return Order::where('tenant_id', $tenantId)->exists();
    }

    public function hasOrderWithStatus(int $tenantId, array $completedStatuses): bool
    {
        return Order::where('tenant_id', $tenantId)->whereIn('status', $completedStatuses)->exists();
    }
}
