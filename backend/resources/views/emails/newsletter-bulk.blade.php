@extends('emails.layouts.brand', [
    'preheader' => 'Novidades e atualizações do '.config('mail.brand.name').'.',
])

@section('title', config('mail.brand.name'))
@section('heading', config('mail.brand.name'))
@section('subheading', 'Informativo')

@section('content')
    <div style="font-size:15px;color:#424F56;line-height:1.7;white-space:pre-wrap;">{!! nl2br(e($message)) !!}</div>
@endsection

@section('footer_note', 'Você recebeu este e-mail porque se inscreveu no informativo '.config('mail.brand.name').'.')
