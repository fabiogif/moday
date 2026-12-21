<?php

namespace App\Repositories;

use App\Models\Order;
use App\Models\Client;
use App\Repositories\Contracts\DashboardRepositoryInterface;
use Illuminate\Support\Facades\DB;

/**
 * Indicadores do painel do restaurante: pedidos reais em `orders`
 * (PDV, Kanban, cardápio público e iFood). `SaleOrder` é o fluxo B2B
 * e não alimenta esta tela.
 */
class DashboardRepository implements DashboardRepositoryInterface
{
    private const CANCELED_STATUS = 'Cancelado';

    public function __construct(
        protected Order $orderModel,
        protected Client $clientModel
    ) {}

    public function getTotalRevenue(int $tenantId, string $startDate, string $endDate): float
    {
        return (float) $this->orderModel
            ->where('tenant_id', $tenantId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->where('status', '!=', self::CANCELED_STATUS)
            ->sum('total');
    }

    public function getRevenueByPeriod(int $tenantId, string $startDate, string $groupBy = 'month'): array
    {
        $format = match ($groupBy) {
            'day' => 'YYYY-MM-DD',
            'week' => 'IYYY-IW',
            'month' => 'YYYY-MM',
            'year' => 'YYYY',
            default => 'YYYY-MM'
        };

        $driver = config('database.default');
        $connection = config("database.connections.{$driver}.driver");

        if ($connection === 'pgsql') {
            $selectRaw = "TO_CHAR(created_at, '{$format}') as period, SUM(total) as revenue, COUNT(*) as orders";
        } elseif ($connection === 'sqlite') {
            $sqliteFormat = match ($groupBy) {
                'day' => '%Y-%m-%d',
                'week' => '%Y-%W',
                'month' => '%Y-%m',
                'year' => '%Y',
                default => '%Y-%m'
            };
            $selectRaw = "strftime('{$sqliteFormat}', created_at) as period, SUM(total) as revenue, COUNT(*) as orders";
        } else {
            $mysqlFormat = match ($groupBy) {
                'day' => '%Y-%m-%d',
                'week' => '%Y-%u',
                'month' => '%Y-%m',
                'year' => '%Y',
                default => '%Y-%m'
            };
            $selectRaw = "DATE_FORMAT(created_at, '{$mysqlFormat}') as period, SUM(total) as revenue, COUNT(*) as orders";
        }

        return $this->orderModel
            ->where('tenant_id', $tenantId)
            ->where('created_at', '>=', $startDate)
            ->where('status', '!=', self::CANCELED_STATUS)
            ->selectRaw($selectRaw)
            ->groupBy('period')
            ->orderBy('period')
            ->get()
            ->toArray();
    }

    public function getActiveClients(int $tenantId, string $startDate): int
    {
        return $this->clientModel
            ->where('tenant_id', $tenantId)
            ->where('is_active', true)
            ->whereHas('orders', function ($query) use ($startDate) {
                $query->where('created_at', '>=', $startDate)
                    ->where('status', '!=', self::CANCELED_STATUS);
            })
            ->count();
    }

    public function getTotalOrders(int $tenantId, string $startDate, string $endDate): int
    {
        return $this->orderModel
            ->where('tenant_id', $tenantId)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->where('status', '!=', self::CANCELED_STATUS)
            ->count();
    }

    public function getConversionRate(int $tenantId, string $startDate): array
    {
        $totalVisits = $this->clientModel
            ->where('tenant_id', $tenantId)
            ->where('created_at', '>=', $startDate)
            ->count();

        $totalOrders = $this->orderModel
            ->where('tenant_id', $tenantId)
            ->where('created_at', '>=', $startDate)
            ->where('status', '!=', self::CANCELED_STATUS)
            ->count();

        $conversionRate = $totalVisits > 0
            ? ($totalOrders / $totalVisits) * 100
            : 0;

        return [
            'total_visits' => $totalVisits,
            'total_orders' => $totalOrders,
            'conversion_rate' => round($conversionRate, 2)
        ];
    }

    public function getSalesPerformance(int $tenantId, string $startDate): array
    {
        $driver = config('database.default');
        $connection = config("database.connections.{$driver}.driver");

        if ($connection === 'pgsql') {
            $selectRaw = "TO_CHAR(created_at, 'YYYY-MM') as month, SUM(total) as revenue, COUNT(*) as orders";
        } elseif ($connection === 'sqlite') {
            $selectRaw = "strftime('%Y-%m', created_at) as month, SUM(total) as revenue, COUNT(*) as orders";
        } else {
            $selectRaw = 'DATE_FORMAT(created_at, "%Y-%m") as month, SUM(total) as revenue, COUNT(*) as orders';
        }

        return $this->orderModel
            ->where('tenant_id', $tenantId)
            ->where('created_at', '>=', $startDate)
            ->where('status', '!=', self::CANCELED_STATUS)
            ->selectRaw($selectRaw)
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->toArray();
    }

    public function getRecentTransactions(int $tenantId, int $limit = 10): array
    {
        return $this->orderModel
            ->where('tenant_id', $tenantId)
            ->with(['client:id,name,email', 'table:id,name'])
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->toArray();
    }

    public function getProfitMetrics(int $tenantId, string $startDate, string $endDate): array
    {
        $result = DB::table('order_product')
            ->join('products', 'order_product.product_id', '=', 'products.id')
            ->join('orders', 'order_product.order_id', '=', 'orders.id')
            ->where('orders.tenant_id', $tenantId)
            ->whereBetween('orders.created_at', [$startDate, $endDate])
            ->where('orders.status', '!=', self::CANCELED_STATUS)
            ->selectRaw('
                SUM(order_product.price * order_product.qty) as revenue,
                SUM(COALESCE(products.price_cost, 0) * order_product.qty) as cost
            ')
            ->first();

        $revenue = (float) ($result->revenue ?? 0);
        $cost    = (float) ($result->cost ?? 0);

        return [
            'revenue' => $revenue,
            'cost'    => $cost,
            'profit'  => $revenue - $cost,
            'margin'  => $revenue > 0 ? round((($revenue - $cost) / $revenue) * 100, 1) : 0,
        ];
    }

    public function getTopProducts(int $tenantId, string $startDate, int $limit = 10): array
    {
        return DB::table('order_product')
            ->join('products', 'order_product.product_id', '=', 'products.id')
            ->join('orders', 'order_product.order_id', '=', 'orders.id')
            ->where('orders.tenant_id', $tenantId)
            ->where('orders.created_at', '>=', $startDate)
            ->where('orders.status', '!=', self::CANCELED_STATUS)
            ->select(
                'products.id',
                'products.uuid',
                'products.name',
                'products.image',
                'products.price',
                DB::raw('SUM(order_product.qty) as total_quantity'),
                DB::raw('SUM(order_product.price * order_product.qty) as total_revenue'),
                DB::raw('COUNT(DISTINCT orders.id) as orders_count')
            )
            ->groupBy('products.id', 'products.uuid', 'products.name', 'products.image', 'products.price')
            ->orderBy('total_revenue', 'desc')
            ->limit($limit)
            ->get()
            ->toArray();
    }
}
