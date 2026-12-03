<?php

namespace App\Services;

use App\Repositories\Contracts\OnboardingRepositoryInterface;
use App\Repositories\Contracts\TenantRepositoryInterface;

/**
 * Checklist de ativação do restaurante, calculado a partir dos dados reais (sem flags manuais,
 * exceto "cardápio publicado", que não tem estado próprio: a loja é pública pelo slug desde o cadastro).
 */
class OnboardingService
{
    /**
     * O cadastro cria categorias/produtos de exemplo (TenantObserver::created) no mesmo instante do tenant;
     * só conta o que foi criado/editado depois dessa janela.
     * ponytail: janela fixa de 60s, trocar por marcação explícita dos exemplos se a criação passar a ser assíncrona.
     */
    private const SAMPLE_DATA_WINDOW_SECONDS = 60;

    /** Mesmo critério de "pedido concluído" usado em OrderService. */
    private const COMPLETED_ORDER_STATUSES = ['Concluído', 'Entregue'];

    public function __construct(
        private readonly OnboardingRepositoryInterface $onboardingRepository,
        private readonly TenantRepositoryInterface $tenantRepository,
    ) {
    }

    /**
     * @return array{steps: array<string, bool>, completed: int, total: int}
     */
    public function getStatus(int $tenantId): array
    {
        $tenant = $this->tenantRepository->findById($tenantId)
            ?? throw new \DomainException('Empresa não encontrada');
        $since = $tenant->created_at->copy()->addSeconds(self::SAMPLE_DATA_WINDOW_SECONDS);
        $settings = $tenant->settings ?? [];

        $steps = [
            'restaurant_info' => !empty($tenant->segment) && $tenant->segment !== 'geral',
            'first_product' => $this->onboardingRepository->hasProductsTouchedSince($tenant->id, $since),
            'categories' => $this->onboardingRepository->hasCategoriesTouchedSince($tenant->id, $since),
            'menu_published' => !empty($settings['onboarding']['menu_published_at']),
            'sales_channels' => !empty($settings['delivery_pickup']) || !empty($tenant->evolution_instance),
            'first_order_received' => $this->onboardingRepository->hasOrders($tenant->id),
            'first_order_completed' => $this->onboardingRepository->hasOrderWithStatus($tenant->id, self::COMPLETED_ORDER_STATUSES),
        ];

        return [
            'steps' => $steps,
            'completed' => count(array_filter($steps)),
            'total' => count($steps),
        ];
    }
}
