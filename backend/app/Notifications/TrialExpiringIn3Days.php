<?php

namespace App\Notifications;

use App\Models\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TrialExpiringIn3Days extends Notification implements ShouldQueue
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
            ->subject("Seu período de teste termina em 3 dias — {$brand}")
            ->view('emails.trial', [
                'preheader' => 'Faltam 3 dias de teste. Escolha um plano e continue sem interrupções.',
                'heading' => 'Faltam 3 dias de teste',
                'subheading' => 'Garanta seu plano sem interromper as vendas',
                'userName' => $notifiable->name,
                'intro' => 'O teste gratuito do <strong>' . e($this->tenant->name) . '</strong> no ' . e($brand) . ' termina em <strong>3 dias</strong>. Escolha um plano agora e continue sem nenhuma interrupção.',
                'infoRows' => [
                    '<strong>Ao assinar, você mantém:</strong>',
                    'Cardápio, pedidos e clientes exatamente como estão, além de suporte e atualizações contínuas.',
                ],
                'ctaLabel' => 'Ver planos',
                'plansUrl' => $plansUrl,
            ]);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'trial_expiring_soon',
            'tenant_id' => $this->tenant->id,
            'tenant_name' => $this->tenant->name,
            'days_remaining' => 3,
            'expires_at' => $this->tenant->trial_expires_at?->format('Y-m-d H:i:s'),
            'message' => 'Seu período de teste expira em 3 dias',
            'action_url' => rtrim(config('app.frontend_url', config('app.url')), '/') . '/subscribe',
        ];
    }
}
