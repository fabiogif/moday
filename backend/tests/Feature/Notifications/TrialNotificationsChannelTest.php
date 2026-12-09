<?php

namespace Tests\Feature\Notifications;

use App\Models\Tenant;
use App\Models\User;
use App\Notifications\TrialActivated;
use App\Notifications\TrialExpiredToday;
use App\Notifications\TrialExpiringIn3Days;
use App\Notifications\TrialExpiringTomorrow;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

/**
 * A tabela `notifications` é customizada (id bigint, sem formato do Laravel):
 * o canal `database` quebrava o envio e jogava o job em failed_jobs todo dia.
 */
class TrialNotificationsChannelTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function trial_notifications_are_sent_by_mail_without_touching_notifications_table(): void
    {
        $tenant = Tenant::factory()->create(['trial_expires_at' => now()]);
        $user = User::factory()->create(['tenant_id' => $tenant->id]);

        foreach ([TrialActivated::class, TrialExpiredToday::class, TrialExpiringIn3Days::class, TrialExpiringTomorrow::class] as $class) {
            $notification = new $class($tenant);
            $this->assertSame(['mail'], $notification->via($user), $class);
            $user->notifyNow($notification);
        }
    }

    #[Test]
    public function trial_mails_use_brand_layout_and_subscribe_link(): void
    {
        config(['app.frontend_url' => 'https://app.test']);
        $tenant = Tenant::factory()->create(['name' => 'Cantina <b>Teste</b>']);
        $user = User::factory()->create(['tenant_id' => $tenant->id]);

        foreach ([TrialExpiredToday::class, TrialExpiringIn3Days::class, TrialExpiringTomorrow::class] as $class) {
            $html = (string) (new $class($tenant))->toMail($user)->render();

            $this->assertStringContainsString('https://app.test/subscribe', $html, $class);
            $this->assertStringContainsString('Cantina &lt;b&gt;Teste&lt;/b&gt;', $html, $class);
            $this->assertStringContainsString('email-container', $html, $class);
        }
    }
}
