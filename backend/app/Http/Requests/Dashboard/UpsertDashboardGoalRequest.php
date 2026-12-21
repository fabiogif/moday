<?php

namespace App\Http\Requests\Dashboard;

use App\Classes\ApiResponseClass;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class UpsertDashboardGoalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    protected function prepareForValidation(): void
    {
        $normalized = [];

        foreach (['revenue_target', 'orders_target', 'clients_target'] as $field) {
            if (!$this->exists($field)) {
                continue;
            }

            $value = $this->input($field);
            $normalized[$field] = $value === '' ? null : $value;
        }

        if ($normalized !== []) {
            $this->merge($normalized);
        }
    }

    public function rules(): array
    {
        return [
            'revenue_target' => ['nullable', 'numeric', 'min:0.01'],
            'orders_target' => ['nullable', 'integer', 'min:1'],
            'clients_target' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'revenue_target.min' => 'A meta de receita deve ser maior que zero.',
            'orders_target.min' => 'A meta de pedidos deve ser pelo menos 1.',
            'orders_target.integer' => 'A meta de pedidos deve ser um número inteiro.',
            'clients_target.min' => 'A meta de clientes deve ser pelo menos 1.',
            'clients_target.integer' => 'A meta de clientes deve ser um número inteiro.',
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(
            ApiResponseClass::validationError($validator->errors(), 'Dados inválidos')
        );
    }
}
