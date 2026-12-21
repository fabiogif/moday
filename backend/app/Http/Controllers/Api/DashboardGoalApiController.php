<?php

namespace App\Http\Controllers\Api;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Dashboard\UpsertDashboardGoalRequest;
use App\Services\AuthTenantService;
use App\Services\DashboardGoalService;
use Illuminate\Http\JsonResponse;

class DashboardGoalApiController extends Controller
{
    public function __construct(
        private readonly DashboardGoalService $dashboardGoalService,
        private readonly AuthTenantService $authTenantService,
    ) {}

    public function show(): JsonResponse
    {
        try {
            [, $tenantId] = $this->authTenantService->requireAuthenticatedTenant();

            return ApiResponseClass::sendResponse(
                $this->dashboardGoalService->getCurrentMonth($tenantId),
                'Metas do mês carregadas com sucesso'
            );
        } catch (\Exception $ex) {
            return ApiResponseClass::rollback($ex, 'Erro ao carregar metas do dashboard');
        }
    }

    public function upsert(UpsertDashboardGoalRequest $request): JsonResponse
    {
        try {
            [, $tenantId] = $this->authTenantService->requireAuthenticatedTenant();

            return ApiResponseClass::sendResponse(
                $this->dashboardGoalService->upsertCurrentMonth($tenantId, $request->validated()),
                'Metas do mês salvas com sucesso'
            );
        } catch (\Exception $ex) {
            return ApiResponseClass::rollback($ex, 'Erro ao salvar metas do dashboard');
        }
    }
}
