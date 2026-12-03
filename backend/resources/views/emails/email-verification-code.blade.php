@extends('emails.layouts.brand', [
    'preheader' => 'Seu código de confirmação é '.$code.'. Ele expira em '.$expiresMinutes.' minutos.',
])

@section('title', 'Confirme seu e-mail')
@section('heading', 'Confirme seu e-mail')
@section('subheading', 'Falta só um passo para acessar sua conta')

@section('content')
    <p class="greeting">Olá, <strong>{{ $userName }}</strong>!</p>

    <p>Para proteger sua conta, digite o código abaixo na tela de confirmação:</p>

    <div class="code-box">
        <span class="code">{{ $code }}</span>
    </div>

    <p style="text-align:center;font-size:13px;">Este código expira em <strong>{{ $expiresMinutes }} minutos</strong>.</p>
@endsection

@section('footer_note', 'Se você não criou uma conta, ignore este e-mail — nenhuma ação é necessária.')
