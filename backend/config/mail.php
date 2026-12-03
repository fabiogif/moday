<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default Mailer
    |--------------------------------------------------------------------------
    |
    | This option controls the default mailer that is used to send all email
    | messages unless another mailer is explicitly specified when sending
    | the message. All additional mailers can be configured within the
    | "mailers" array. Examples of each type of mailer are provided.
    |
    */

    'default' => env('MAIL_MAILER', 'log'),

    /*
    |--------------------------------------------------------------------------
    | Mailer Configurations
    |--------------------------------------------------------------------------
    |
    | Here you may configure all of the mailers used by your application plus
    | their respective settings. Several examples have been configured for
    | you and you are free to add your own as your application requires.
    |
    | Laravel supports a variety of mail "transport" drivers that can be used
    | when delivering an email. You may specify which one you're using for
    | your mailers below. You may also add additional mailers if needed.
    |
    | Supported: "smtp", "sendmail", "mailgun", "ses", "ses-v2",
    |            "postmark", "log", "array", "failover", "roundrobin"
    |
    */

    'mailers' => [

        'smtp' => [
            'transport' => 'smtp',
            // Laravel 11 usa `scheme` (smtp/smtps). `encryption` sozinho é ignorado
            // pelo MailManager e o envio para a porta 587 falha sem STARTTLS.
            'scheme' => env('MAIL_SCHEME', ((int) env('MAIL_PORT', 2525) === 465) ? 'smtps' : 'smtp'),
            'url' => env('MAIL_URL'),
            'host' => env('MAIL_HOST') ?: '127.0.0.1',
            'port' => env('MAIL_PORT') ?: 2525,
            'encryption' => in_array(env('MAIL_ENCRYPTION'), [null, '', 'null'], true)
                ? (((int) env('MAIL_PORT', 2525) === 587) ? 'tls' : null)
                : env('MAIL_ENCRYPTION', 'tls'),
            'username' => in_array(env('MAIL_USERNAME'), [null, '', 'null'], true) ? null : env('MAIL_USERNAME'),
            'password' => in_array(env('MAIL_PASSWORD'), [null, '', 'null'], true) ? null : env('MAIL_PASSWORD'),
            'timeout' => 15,
            'local_domain' => env('MAIL_EHLO_DOMAIN', parse_url((string) env('APP_URL', 'http://localhost'), PHP_URL_HOST)),
            'require_tls' => (int) env('MAIL_PORT', 0) === 587,
        ],

        'ses' => [
            'transport' => 'ses',
        ],

        'postmark' => [
            'transport' => 'postmark',
            // 'message_stream_id' => env('POSTMARK_MESSAGE_STREAM_ID'),
            // 'client' => [
            //     'timeout' => 5,
            // ],
        ],

        'sendmail' => [
            'transport' => 'sendmail',
            'path' => env('MAIL_SENDMAIL_PATH', '/usr/sbin/sendmail -bs -i'),
        ],

        'log' => [
            'transport' => 'log',
            'channel' => env('MAIL_LOG_CHANNEL'),
        ],

        'array' => [
            'transport' => 'array',
        ],

        'failover' => [
            'transport' => 'failover',
            'mailers' => [
                'smtp',
                'log',
            ],
        ],

        'roundrobin' => [
            'transport' => 'roundrobin',
            'mailers' => [
                'ses',
                'postmark',
            ],
        ],

    ],

    /*
    |--------------------------------------------------------------------------
    | Global "From" Address
    |--------------------------------------------------------------------------
    |
    | You may wish for all emails sent by your application to be sent from
    | the same address. Here you may specify a name and address that is
    | used globally for all emails that are sent by your application.
    |
    */

    'from' => [
        'address' => env('MAIL_FROM_ADDRESS', 'hello@example.com'),
        'name' => env('MAIL_FROM_NAME', 'Alba Tec'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Brand (templates de e-mail)
    |--------------------------------------------------------------------------
    |
    | Paleta alinhada ao Design System do frontend (globals.css → :root).
    | Hex estáveis para clientes de e-mail (sem oklch/CSS variables).
    |
    */
    'brand' => [
        'name' => env('MAIL_BRAND_NAME', 'Alba Tec'),
        'tagline' => env('MAIL_BRAND_TAGLINE', 'Sistema de Gestão para Restaurantes'),
        // Paleta 60-30-10 do app (frontend/src/app/globals.css: snow / navy / amethyst)
        'logo_path' => '/brand/logo-alba-tec-sem-fundo.png',
        'primary' => '#7C3AED',          // amethyst — só CTA/destaque (10%)
        'primary_dark' => '#6D28D9',     // amethyst-hover
        'secondary' => '#EEECE6',        // snow-deep — caixas de informação
        'muted' => '#F8F7F4',            // snow — fundo dominante (60%)
        'muted_foreground' => '#5B6478', // navy-muted — texto secundário
        'foreground' => '#1F2A44',       // navy — títulos e texto (30%)
        'border' => '#E5E3E0',           // hairline
        'surface' => '#FFFFFF',
        'radius' => '8px',
    ],

    /*
    |--------------------------------------------------------------------------
    | Email Provider
    |--------------------------------------------------------------------------
    |
    | Define qual provedor de e-mail será usado pelo sistema de adaptadores.
    | Opções: 'smtp', 'ses', 'postmark', 'mailchimp'
    |
    */

    'provider' => env('MAIL_PROVIDER', 'smtp'),

    /*
    |--------------------------------------------------------------------------
    | Contact Form Recipient
    |--------------------------------------------------------------------------
    */

    'contact_to' => env('MAIL_CONTACT_TO', 'contato@albatec.com.br'),

    /*
    |--------------------------------------------------------------------------
    | Support & Financial Recipients
    |--------------------------------------------------------------------------
    */

    'support_to' => env('MAIL_SUPPORT_TO', 'atendimento@albatec.com.br'),

    'pix_to' => env('MAIL_PIX_TO', 'pix@albatec.com.br'),

];
