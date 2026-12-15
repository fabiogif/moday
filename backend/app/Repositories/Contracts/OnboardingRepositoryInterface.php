<?php

namespace App\Repositories\Contracts;

use Carbon\CarbonInterface;

interface OnboardingRepositoryInterface
{
    /** Produtos criados ou editados pelo tenant depois de $since (exclui os de exemplo do cadastro). */
    public function hasProductsTouchedSince(int $tenantId, CarbonInterface $since): bool;

    /** Categorias criadas ou editadas pelo tenant depois de $since (exclui as de exemplo do cadastro). */
    public function hasCategoriesTouchedSince(int $tenantId, CarbonInterface $since): bool;

    public function hasOrders(int $tenantId): bool;

    /** @param array<int, string> $completedStatuses */
    public function hasOrderWithStatus(int $tenantId, array $completedStatuses): bool;
}
