@extends('emails.layouts.brand', [
    'preheader' => 'Escolha um plano para continuar usando o '.$brandName.'. Seus dados ficam guardados por 30 dias.',
])

@section('title', 'Seu período de teste terminou')
@section('heading', 'Seu período de teste terminou')
@section('subheading', 'Escolha um plano e continue de onde parou')

@section('content')
    <p class="greeting">Olá, <strong>{{ $userName }}</strong>!</p>

    <p>O teste gratuito do <strong>{{ $tenantName }}</strong> no {{ $brandName }} chegou ao fim. Para seguir recebendo pedidos e acessando o painel, basta escolher um plano.</p>

    <div class="info-box">
        <p class="info-row"><strong>Seus dados estão seguros.</strong></p>
        <p class="info-row">Cardápio, pedidos e clientes ficam guardados por 30 dias. Ao assinar, tudo volta exatamente como estava.</p>
    </div>

    <div class="cta-wrap">
        <a href="{{ $plansUrl }}" class="cta-button">Escolher plano e reativar</a>
    </div>

    <p style="text-align:center;font-size:13px;margin-top:16px;">
        O botão não funcionou? Copie e cole este endereço no navegador:<br>
        <a href="{{ $plansUrl }}">{{ $plansUrl }}</a>
    </p>
@endsection

@section('footer_note', 'Dúvidas sobre os planos? Responda este e-mail que a gente ajuda.')
