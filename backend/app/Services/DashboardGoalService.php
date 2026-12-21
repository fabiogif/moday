<?php

namespace App\Services;

use App\Repositories\Contracts\DashboardGoalRepositoryInterface;
use App\Repositories\Contracts\DashboardRepositoryInterface;
use Carbon\Carbon;

class DashboardGoalService
{
    public function __construct(
        private readonly DashboardGoalRepositoryInterface $dashboardGoalRepository,
        private readonly DashboardRepositoryInterface $dashboardRepository,
    ) {}

    public function getCurrentMonth(int $tenantId): array
    {
        $periodStart = Carbon::now()->startOfMonth();
        $periodEnd = Carbon::now()->endOfMonth();
        $goal = $this->dashboardGoalRepository->findForTenantAndPeriod(
            $tenantId,
            $periodStart->toDateString()
        );

        $currentRevenue = $this->dashboardRepository->getTotalRevenue(
            $tenantId,
            $periodStart->toDateTimeString(),
            Carbon::now()->toDateTimeString()
        );
        $currentOrders = $this->dashboardRepository->getTotalOrders(
            $tenantId,
            $periodStart->toDateTimeString(),
            Carbon::now()->toDateTimeString()
        );
        $currentClients = $this->dashboardRepository->getActiveClients(
            $tenantId,
            $periodStart->toDateTimeString()
        );

        return [
            'period_start' => $periodStart->toDateString(),
            'period_end' => $periodEnd->toDateString(),
            'revenue' => $this->buildMetric(
                $goal?->revenue_target !== null ? (float) $goal->revenue_target : null,
                $currentRevenue
            ),
            'orders' => $this->buildMetric(
                $goal?->orders_target !== null ? (float) $goal->orders_target : null,
                (float) $currentOrders
            ),
            'clients' => $this->buildMetric(
                $goal?->clients_target !== null ? (float) $goal->clients_target : null,
                (float) $currentClients
            ),
        ];
    }

    public function upsertCurrentMonth(int $tenantId, array $targets): array
    {
        $this->dashboardGoalRepository->upsertForTenantAndPeriod(
            $tenantId,
            Carbon::now()->startOfMonth()->toDateString(),
            [
                'revenue_target' => $targets['revenue_target'] ?? null,
                'orders_target' => $targets['orders_target'] ?? null,
                'clients_target' => $targets['clients_target'] ?? null,
            ]
        );

        return $this->getCurrentMonth($tenantId);
    }

    private function buildMetric(?float $target, float $current): array
    {
        if ($target === null) {
            return [
                'target' => null,
                'current' => $current,
                'percent' => null,
                'completed' => false,
            ];
        }

        $percent = $target > 0 ? round(($current / $target) * 100, 1) : 0.0;

        return [
            'target' => $target,
            'current' => $current,
            'percent' => $percent,
            'completed' => $current >= $target,
        ];
    }
}
