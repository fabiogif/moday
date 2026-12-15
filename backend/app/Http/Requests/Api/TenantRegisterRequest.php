<?php

namespace App\Http\Requests\Api;

use App\Classes\ApiResponseClass;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

/**
 * Cadastro progressivo: só nome, e-mail e senha são obrigatórios. Restaurante, CNPJ e plano
 * podem vir depois (etapa de configuração / assinatura). O payload completo antigo continua válido.
 */
class TenantRegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('company_cnpj')) {
            $cnpj = \App\Support\BrazilianDocuments::onlyAlphanumeric((string) $this->input('company_cnpj'));
            $this->merge(['company_cnpj' => $cnpj !== '' ? $cnpj : null]);
        }
    }

    public function rules(): array
    {
        return [
            // Dados da empresa (opcionais; sem nome, o service gera um provisório)
            'company_name' => 'nullable|string|min:3|max:255|unique:tenants,name',
            'company_email' => 'nullable|email|max:255',
            'company_phone' => 'nullable|string|max:20',
            'company_cnpj' => ['nullable', 'string', 'size:14', 'regex:/^[0-9A-Z]{12}[0-9]{2}$/', 'not_regex:/^(.)\1{13}$/', 'unique:tenants,cnpj', new \App\Rules\Cnpj],

            // Dados do usuário administrador
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            // Confirmação só é exigida de clientes que a enviam (formulário antigo)
            'password' => 'required|string|min:6'.($this->has('password_confirmation') ? '|confirmed' : ''),
            'phone' => 'nullable|string|max:20',

            // Sem plano: TenantRegistrationService inicia o trial do plano pago mais barato
            'plan_id' => 'nullable|exists:plans,id',
        ];
    }

    public function messages(): array
    {
        return [
            'company_name.min' => 'O nome do restaurante deve ter pelo menos 3 caracteres.',
            'company_name.unique' => 'Já existe um restaurante com este nome.',
            'name.required' => 'O nome do usuário é obrigatório.',
            'email.required' => 'O email é obrigatório.',
            'email.email' => 'O email deve ser válido.',
            'email.unique' => 'Este email já está sendo usado.',
            'password.required' => 'A senha é obrigatória.',
            'password.min' => 'A senha deve ter pelo menos 6 caracteres.',
            'password.confirmed' => 'A confirmação da senha não confere.',
            'plan_id.exists' => 'Plano selecionado é inválido.',
            'company_cnpj.size' => 'O CNPJ deve ter 14 caracteres.',
            'company_cnpj.regex' => 'O CNPJ deve conter letras (A-Z) e números, com os 2 últimos dígitos numéricos.',
            'company_cnpj.not_regex' => 'CNPJ inválido.',
            'company_cnpj.unique' => 'Este CNPJ já está cadastrado.',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        throw new HttpResponseException(
            ApiResponseClass::validationError($validator->errors(), 'Dados inválidos')
        );
    }
}
