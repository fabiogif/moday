<?php

namespace App\Repositories\Contracts;

use App\Models\DashboardGoal;

interface DashboardGoalRepositoryInterface
{
    public function findForTenantAndPeriod(int $tenantId, string $periodStart): ?DashboardGoal;

    public function upsertForTenantAndPeriod(int $tenantId, string $periodStart, array $targets): DashboardGoal;
}
