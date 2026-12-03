<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTenantRequest extends FormRequest
{

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $rules = self::fieldRules();
        // tenants.name é único: renomear para um nome já usado deve dar 422, não erro de banco.
        $rules['name'] = [...explode('|', $rules['name']), Rule::unique('tenants', 'name')->ignore($this->route('uuid'), 'uuid')];

        return $rules;
    }

    /** Tipos de estabelecimento oferecidos na configuração inicial (tenants.segment; padrão legado 'geral'). */
    public const SEGMENTS = ['restaurante', 'lanchonete', 'pizzaria', 'hamburgueria', 'bar', 'cafeteria', 'delivery', 'outro'];

    /**
     * Regras por campo, reutilizáveis fora do ciclo de request (ex.: validação de etapa do wizard).
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public static function fieldRules(): array
    {
        return [
            'name' => 'sometimes|required|string|max:255',
            'segment' => 'sometimes|required|string|in:'.implode(',', self::SEGMENTS),
            'cnpj' => 'sometimes|nullable|string|max:18',
            'email' => 'sometimes|required|email|max:255',
            'phone' => 'sometimes|nullable|string|max:20',
            'address' => 'sometimes|nullable|string|max:255',
            'city' => 'sometimes|nullable|string|max:100',
            'state' => 'sometimes|nullable|string|max:2',
            'zipcode' => 'sometimes|nullable|string|max:10',
            'country' => 'sometimes|nullable|string|max:100',
            // Sem limite de dimensão — o FileUploadService redimensiona para 1024x1024. Sem SVG (pode conter script)
            'logo' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'remove_logo' => 'sometimes|boolean',
            // Capa do cardápio: sem limite de dimensão — o FileUploadService redimensiona para 1920x1080
            'cover' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'remove_cover' => 'sometimes|boolean',
            'settings' => 'sometimes|array',
            'settings.onboarding' => 'sometimes|array',
            'settings.onboarding.menu_published_at' => 'sometimes|date',
            'settings.require_email_verification' => 'sometimes|boolean',
            'settings.delivery_pickup' => 'sometimes|array',
            'settings.delivery_pickup.pickup_enabled' => 'sometimes|boolean',
            'settings.delivery_pickup.pickup_time_minutes' => 'sometimes|integer|min:0',
            'settings.delivery_pickup.pickup_discount_enabled' => 'sometimes|boolean',
            'settings.delivery_pickup.pickup_discount_percent' => 'sometimes|numeric|min:0|max:100',
            'settings.delivery_pickup.delivery_enabled' => 'sometimes|boolean',
            'settings.delivery_pickup.delivery_minimum_order_enabled' => 'sometimes|boolean',
            'settings.delivery_pickup.delivery_minimum_order_value' => 'sometimes|numeric|min:0',
            'settings.delivery_pickup.delivery_free_above_enabled' => 'sometimes|boolean',
            'settings.delivery_pickup.delivery_free_above_value' => 'sometimes|numeric|min:0',
        ];
    }
}
