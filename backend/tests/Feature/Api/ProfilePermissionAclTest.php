<?php

namespace Tests\Feature\Api;

use App\Models\Permission;
use App\Models\Profile;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

/**
 * Regressão de autorização (vertical e horizontal) das rotas de perfis, permissões
 * e da rota legada /api/user: sem acl.permission, qualquer usuário do tenant podia
 * se conceder permissões ou alterar outros usuários.
 */
class ProfilePermissionAclTest extends TestCase
{
    private Tenant $tenant;
    private Profile $profile;
    private User $user;
    private User $owner;

    protected function setUp(): void
    {
        parent::setUp();

        $this->tenant = Tenant::factory()->accessible()->create();
        $this->profile = Profile::factory()->create([
            'tenant_id' => $this->tenant->id,
            'name' => 'Garçom',
        ]);
        $this->user = User::factory()->create([
            'tenant_id' => $this->tenant->id,
            'profile_id' => $this->profile->id,
        ]);

        $this->owner = User::factory()->create([
            'tenant_id' => $this->tenant->id,
            'password' => Hash::make('senha-original'),
        ]);
        $this->grantFullAccess($this->owner, $this->tenant);
    }

    private function headersFor(User $user): array
    {
        return [
            'Authorization' => 'Bearer ' . JWTAuth::fromUser($user),
            'Accept' => 'application/json',
        ];
    }

    private function grantToProfile(string $slug): Permission
    {
        $permission = Permission::where('tenant_id', $this->tenant->id)
            ->where('slug', $slug)
            ->firstOrFail();
        $this->profile->permissions()->attach($permission->id);
        $this->user->clearPermissionsCache();

        return $permission;
    }

    public static function protectedRoutes(): array
    {
        return [
            'listar perfis' => ['get', '/api/profiles'],
            'criar perfil' => ['post', '/api/profiles'],
            'editar perfil' => ['put', '/api/profiles/{profile}'],
            'excluir perfil' => ['delete', '/api/profiles/{profile}'],
            'sincronizar permissões do perfil' => ['put', '/api/profiles/{profile}/permissions/sync'],
            'vincular permissão ao perfil' => ['post', '/api/profiles/{profile}/permissions'],
            'alias: sincronizar permissões do perfil' => ['put', '/api/profile/{profile}/permissions/sync'],
            'alias: criar perfil' => ['post', '/api/profile'],
            'listar permissões' => ['get', '/api/permissions'],
            'criar permissão' => ['post', '/api/permissions'],
            'legado: listar usuários' => ['get', '/api/user'],
            'legado: editar usuário' => ['put', '/api/user/{owner}'],
            'legado: excluir usuário' => ['delete', '/api/user/{owner}'],
        ];
    }

    #[Test]
    #[DataProvider('protectedRoutes')]
    public function usuario_sem_permissao_recebe_403(string $method, string $uri): void
    {
        $uri = str_replace(
            ['{profile}', '{owner}'],
            [(string) $this->profile->id, (string) $this->owner->id],
            $uri
        );

        $this->withHeaders($this->headersFor($this->user))
            ->json($method, $uri, [])
            ->assertForbidden();
    }

    #[Test]
    public function usuario_sem_permissao_nao_consegue_se_conceder_permissoes(): void
    {
        $permission = Permission::factory()->create(['tenant_id' => $this->tenant->id]);

        $this->withHeaders($this->headersFor($this->user))
            ->putJson("/api/profiles/{$this->profile->id}/permissions/sync", [
                'permission_ids' => [$permission->id],
            ])
            ->assertForbidden();

        $this->assertDatabaseMissing('permission_profiles', [
            'profile_id' => $this->profile->id,
            'permission_id' => $permission->id,
        ]);
    }

    #[Test]
    public function usuario_sem_permissao_nao_troca_senha_de_outro_usuario_pela_rota_legada(): void
    {
        $this->withHeaders($this->headersFor($this->user))
            ->putJson("/api/user/{$this->owner->id}", [
                'password' => 'senha-do-atacante',
                'password_confirmation' => 'senha-do-atacante',
            ])
            ->assertForbidden();

        $this->assertTrue(Hash::check('senha-original', $this->owner->fresh()->password));
    }

    #[Test]
    public function usuario_sem_permissao_nao_exclui_usuario_pela_rota_legada(): void
    {
        $this->withHeaders($this->headersFor($this->user))
            ->deleteJson("/api/user/{$this->owner->id}")
            ->assertForbidden();

        $this->assertNotSoftDeleted($this->owner);
    }

    #[Test]
    public function usuario_com_permissao_de_vincular_consegue_sincronizar_permissoes(): void
    {
        $this->grantToProfile('profiles.assign-permissions');
        $target = Profile::factory()->create(['tenant_id' => $this->tenant->id]);
        $permission = Permission::factory()->create(['tenant_id' => $this->tenant->id]);

        $this->withHeaders($this->headersFor($this->user))
            ->putJson("/api/profiles/{$target->id}/permissions/sync", [
                'permission_ids' => [$permission->id],
            ])
            ->assertOk();

        $this->assertDatabaseHas('permission_profiles', [
            'profile_id' => $target->id,
            'permission_id' => $permission->id,
        ]);
    }

    #[Test]
    public function usuario_com_permissao_de_listar_perfis_consegue_listar(): void
    {
        $this->grantToProfile('profiles.index');

        $this->withHeaders($this->headersFor($this->user))
            ->getJson('/api/profiles')
            ->assertOk();
    }

    #[Test]
    public function usuario_com_permissao_de_editar_usuarios_usa_rota_legada(): void
    {
        $this->grantToProfile('users.update');

        $this->withHeaders($this->headersFor($this->user))
            ->putJson("/api/user/{$this->owner->id}", ['name' => 'Nome Atualizado'])
            ->assertOk();

        $this->assertSame('Nome Atualizado', $this->owner->fresh()->name);
    }

    #[Test]
    public function administrador_nao_altera_perfil_de_outro_tenant(): void
    {
        $otherTenant = Tenant::factory()->accessible()->create();
        $otherProfile = Profile::factory()->create(['tenant_id' => $otherTenant->id]);
        $permission = Permission::factory()->create(['tenant_id' => $this->tenant->id]);

        $this->withHeaders($this->headersFor($this->owner))
            ->putJson("/api/profiles/{$otherProfile->id}/permissions/sync", [
                'permission_ids' => [$permission->id],
            ])
            ->assertNotFound();

        $this->assertDatabaseMissing('permission_profiles', [
            'profile_id' => $otherProfile->id,
        ]);
    }
}
