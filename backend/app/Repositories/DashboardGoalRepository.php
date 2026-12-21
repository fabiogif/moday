<?php

namespace App\Repositories;

use App\Models\DashboardGoal;
use App\Repositories\Contracts\DashboardGoalRepositoryInterface;

class DashboardGoalRepository implements DashboardGoalRepositoryInterface
{
    public function __construct(
        protected DashboardGoal $dashboardGoal
    ) {}

    public function findForTenantAndPeriod(int $tenantId, string $periodStart): ?DashboardGoal
    {
        return $this->dashboardGoal
            ->where('tenant_id', $tenantId)
            ->whereDate('period_start', $periodStart)
            ->first();
    }

    public function upsertForTenantAndPeriod(int $tenantId, string $periodStart, array $targets): DashboardGoal
    {
        $values = [
            'revenue_target' => $targets['revenue_target'] ?? null,
            'orders_target' => $targets['orders_target'] ?? null,
            'clients_target' => $targets['clients_target'] ?? null,
        ];

        $goal = $this->findForTenantAndPeriod($tenantId, $periodStart);

        if ($goal) {
            $goal->update($values);

            return $goal->fresh();
        }

        return $this->dashboardGoal->create(array_merge($values, [
            'tenant_id' => $tenantId,
            'period_start' => $periodStart,
        ]));
    }
}
