<?php

namespace App\Notifications;

use App\Models\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TrialExpiringTomorrow extends Notification implements ShouldQueue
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
            ->subject("Seu período de teste termina amanhã — {$brand}")
            ->view('emails.trial', [
                'preheader' => 'Seu teste termina amanhã. Escolha um plano para não perder o acesso.',
                'heading' => 'Seu teste termina amanhã',
                'subheading' => 'Escolha um plano para não perder o acesso',
                'userName' => $notifiable->name,
                'intro' => 'O teste gratuito do <strong>' . e($this->tenant->name) . '</strong> no ' . e($brand) . ' termina <strong>amanhã</strong>. Para manter o acesso ao painel e seguir recebendo pedidos, escolha um plano agora.',
                'infoRows' => [
                    '<strong>Depois que o teste terminar:</strong>',
                    'O acesso ao sistema fica bloqueado até você assinar.',
                    'Seus dados ficam guardados por 30 dias e você pode reativar a qualquer momento.',
                ],
                'ctaLabel' => 'Escolher plano',
                'plansUrl' => $plansUrl,
            ]);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'trial_expiring_tomorrow',
            'tenant_id' => $this->tenant->id,
            'tenant_name' => $this->tenant->name,
            'days_remaining' => 1,
            'expires_at' => $this->tenant->trial_expires_at?->format('Y-m-d H:i:s'),
            'message' => 'Seu período de teste expira amanhã!',
            'action_url' => rtrim(config('app.frontend_url', config('app.url')), '/') . '/subscribe',
            'urgent' => true,
        ];
    }
}
