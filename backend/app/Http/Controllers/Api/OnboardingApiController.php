<?php

namespace App\Http\Controllers\Api;

use App\Classes\ApiResponseClass;
use App\Services\AuthTenantService;
use App\Services\OnboardingService;
use Illuminate\Http\JsonResponse;

class OnboardingApiController extends Controller
{
    public function __construct(
        protected OnboardingService $onboardingService,
        protected AuthTenantService $authTenantService,
    ) {
    }

    public function status(): JsonResponse
    {
        try {
            [, $tenantId] = $this->authTenantService->requireAuthenticatedTenant();

            return ApiResponseClass::sendResponse(
                $this->onboardingService->getStatus($tenantId),
                'Progresso da configuração carregado'
            );
        } catch (\Exception $ex) {
            return ApiResponseClass::rollback($ex, 'Erro ao carregar progresso da configuração');
        }
    }
}
