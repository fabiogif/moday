<?php

namespace App\Notifications;

use App\Models\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TrialExpiredToday extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Tenant $tenant
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $brand = config('mail.brand.name');
        $plansUrl = rtrim(config('app.frontend_url', config('app.url')), '/') . '/subscribe';

        return (new MailMessage)
            ->subject("Seu período de teste terminou — {$brand}")
            ->view('emails.trial-expired', [
                'brandName' => $brand,
                'userName' => $notifiable->name,
                'tenantName' => $this->tenant->name,
                'plansUrl' => $plansUrl,
            ]);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'trial_expired',
            'tenant_id' => $this->tenant->id,
            'tenant_name' => $this->tenant->name,
            'days_remaining' => 0,
            'expired_at' => $this->tenant->trial_expires_at?->format('Y-m-d H:i:s'),
            'message' => 'Seu período de teste expirou',
            'action_url' => rtrim(config('app.frontend_url', config('app.url')), '/') . '/subscribe',
            'critical' => true,
        ];
    }
}
