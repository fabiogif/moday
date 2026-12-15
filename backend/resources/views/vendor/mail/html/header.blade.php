@props(['url'])
<tr>
<td class="header">
<a href="{{ $url }}" style="display: inline-block;">
@php
    $brandName = config('mail.brand.name', config('app.name', 'Alba Tec'));
    $logoPath = config('mail.brand.logo_path', '/brand/logo-alba-tec-sem-fundo.png');
    $logoUrl = rtrim(config('app.frontend_url', config('app.url')), '/') . $logoPath;
@endphp
<img src="{{ $logoUrl }}" class="logo" alt="{{ $brandName }}" width="96" height="96" style="width:96px;height:96px;">
</a>
</td>
</tr>
