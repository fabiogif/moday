<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Redis;
use Symfony\Component\Mailer\Transport\Smtp\SmtpTransport;

/**
 * Checagens de dependências de produção. Retorna apenas booleanos — nunca valores de config.
 */
class HealthCheckService
{
    /** @return array<string, bool> */
    public function check(): array
    {
        return [
            'database' => $this->attempt(fn () => DB::select('select 1')),
            'redis'    => $this->attempt(fn () => Redis::connection()->ping()),
            'config'   => $this->requiredConfigPresent(),
            'smtp'     => $this->attempt(fn () => $this->smtpHandshake()),
        ];
    }

    private function attempt(callable $probe): bool
    {
        try {
            $probe();
            return true;
        } catch (\Throwable) {
            return false;
        }
    }

    private function requiredConfigPresent(): bool
    {
        foreach (['app.key', 'jwt.secret'] as $key) {
            if (blank(config($key))) {
                return false;
            }
        }

        return true;
    }

    /** Conecta e autentica no SMTP sem enviar e-mail (não consome cota). */
    private function smtpHandshake(): void
    {
        $transport = Mail::mailer()->getSymfonyTransport();

        // Mailer não-SMTP (log/array em dev) não tem handshake a testar
        if (!$transport instanceof SmtpTransport) {
            return;
        }

        $transport->start();
        $transport->stop();
    }
}
