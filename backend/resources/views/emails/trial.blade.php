{{-- Avisos de trial (3 dias, amanhã, expirado): cada notificação passa o texto. --}}
@extends('emails.layouts.brand', ['preheader' => $preheader])

@section('title', $heading)
@section('heading', $heading)
@section('subheading', $subheading)

@section('content')
    <p class="greeting">Olá, <strong>{{ $userName }}</strong>!</p>

    <p>{!! $intro !!}</p>

    <div class="info-box">
        @foreach ($infoRows as $row)
            <p class="info-row">{!! $row !!}</p>
        @endforeach
    </div>

    <div class="cta-wrap">
        <a href="{{ $plansUrl }}" class="cta-button">{{ $ctaLabel }}</a>
    </div>

    <p style="text-align:center;font-size:13px;margin-top:16px;">
        O botão não funcionou? Copie e cole este endereço no navegador:<br>
        <a href="{{ $plansUrl }}">{{ $plansUrl }}</a>
    </p>
@endsection

@section('footer_note', 'Dúvidas sobre os planos? Responda este e-mail que a gente ajuda.')
