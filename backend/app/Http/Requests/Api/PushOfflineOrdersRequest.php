<?php

namespace App\Http\Requests\Api;

use App\Http\Requests\BaseRequest;

/**
 * Lote de pedidos do app offline (POST /api/offline/orders).
 * `total` e `items.*.unit_price` continuam aceitos por compatibilidade com o app,
 * mas são ignorados: preço e total são sempre calculados no servidor.
 */
class PushOfflineOrdersRequest extends BaseRequest
{
    public function rules(): array
    {
        return [
            'orders'                    => ['required', 'array', 'min:1', 'max:50'],
            'orders.*.local_id'         => ['required', 'string', 'max:100'],
            'orders.*.table_id'         => ['nullable', 'integer'],
            'orders.*.notes'            => ['nullable', 'string', 'max:500'],
            'orders.*.created_at'       => ['nullable', 'integer'],
            'orders.*.total'            => ['nullable', 'numeric'],
            'orders.*.items'            => ['required', 'array', 'min:1', 'max:100'],
            'orders.*.items.*.product_id' => ['required', 'integer'],
            'orders.*.items.*.quantity'   => ['required', 'integer', 'min:1', 'max:9999'],
            'orders.*.items.*.unit_price' => ['nullable', 'numeric'],
            'orders.*.items.*.notes'      => ['nullable', 'string', 'max:500'],
        ];
    }
}
