<?php

namespace App\Services;

use App\Events\CompanyRegistered;
use App\Models\Plan;
use App\Models\Tenant;
use App\Models\User;
use App\Repositories\Contracts\PlanRepositoryInterface;
use App\Repositories\Contracts\TenantRepositoryInterface;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Tymon\JWTAuth\Facades\JWTAuth;

class TenantRegistrationService
{
    public function __construct(
        private readonly PlanRepositoryInterface $planRepository,
        private readonly TenantRepositoryInterface $tenantRepository,
        private readonly UserRepositoryInterface $userRepository,
        private readonly TenantAclProvisioner $tenantAclProvisioner,
        private readonly TenantFinancialCategoryProvisioner $financialCategoryProvisioner,
        private readonly TenantOrderStatusProvisioner $orderStatusProvisioner,
        private readonly EmailVerificationService $emailVerification,
    ) {}

    /**
     * @return array{tenant: Tenant, user: User, plan: Plan, token: string, trial_status: array, email_verified: bool, email_verification_sent: bool}
     * @throws \Throwable
     */
    public function register(array $data): array
    {
        DB::beginTransaction();

        try {
            $plan = $this->resolvePlan($data['plan_id'] ?? null);
            $data['company_name'] = ($data['company_name'] ?? null) ?: $this->provisionalCompanyName($data['name']);

            $tenant = $this->tenantRepository->createRegisteredTenant($data, $plan);

            $user = $this->userRepository->createUser([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'phone' => $data['phone'] ?? null,
                'tenant_id' => $tenant->id,
                'is_active' => true,
                'email_verified_at' => null,
            ]);

            $this->tenantAclProvisioner->provisionAndAssignOwner($tenant, $user);
            $this->financialCategoryProvisioner->provision($tenant);
            $this->orderStatusProvisioner->provision($tenant);

            $token = JWTAuth::fromUser($user);
            $user = $this->userRepository->loadRelations($user, ['tenant', 'profiles.permissions']);

            DB::commit();

            Log::info('Novo tenant registrado com sucesso', [
                'tenant_id' => $tenant->id,
                'user_id' => $user->id,
                'plan_id' => $plan->id,
            ]);

            event(new CompanyRegistered($tenant, $user, $plan));

            $emailVerificationSent = false;

            try {
                $sent = $this->emailVerification->send($user);
                $emailVerificationSent = $sent['success'];
                if (!$sent['success']) {
                    Log::error('Falha ao enviar verificação de e-mail no registro', [
                        'user_id' => $user->id,
                        'error' => $sent['error'] ?? $sent['message'],
                    ]);
                }
            } catch (\Throwable $e) {
                Log::error('Falha ao enviar verificação de e-mail no registro', [
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]);
            }

            return [
                'tenant' => $tenant,
                'user' => $user,
                'plan' => $plan,
                'token' => $token,
                'trial_status' => $tenant->toTrialStatusArray(),
                'email_verified' => false,
                'email_verification_sent' => $emailVerificationSent,
            ];
        } catch (\Throwable $e) {
            DB::rollBack();

            Log::error('Erro no registro de tenant', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            throw $e;
        }
    }

    /**
     * Plano escolhido (ex.: ?plan= da landing) ou, sem escolha, o pago mais barato ativo — a conta
     * começa no trial sem exigir decisão de plano. Sem plano pago ativo, cai no gratuito.
     */
    private function resolvePlan(int|string|null $planId): Plan
    {
        if ($planId) {
            /** @var Plan|null $plan */
            $plan = $this->planRepository->getById((int) $planId);
            if (!$plan) {
                throw new \RuntimeException("Plano {$planId} não encontrado");
            }

            return $plan;
        }

        $active = $this->planRepository->getActivePlans()->sortBy(fn (Plan $p) => (float) $p->price);
        $plan = $active->first(fn (Plan $p) => !$p->isFree()) ?? $active->first();
        if (!$plan) {
            throw new \RuntimeException('Nenhum plano ativo para iniciar a conta');
        }

        return $plan;
    }

    /**
     * Nome provisório (tenants.name é único) até o dono configurar o restaurante na etapa 2,
     * que renomeia e regenera o slug.
     */
    private function provisionalCompanyName(string $ownerName): string
    {
        $base = 'Restaurante de '.Str::limit(trim($ownerName), 200, '');
        $name = $base;
        for ($i = 2; $this->tenantRepository->nameExists($name); $i++) {
            $name = "{$base} {$i}";
        }

        return $name;
    }
}
