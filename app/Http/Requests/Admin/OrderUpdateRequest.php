<?php

namespace App\Http\Requests\Admin;

use App\Enums\OrderStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class OrderUpdateRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(OrderStatus::class)],
            'agreed_price' => ['nullable', 'integer', 'min:0', 'required_with:down_payment,final_payment', 'required_if:status,deal,dikerjakan,selesai'],
            'down_payment' => ['nullable', 'integer', 'min:0'],
            'down_payment_paid_at' => ['nullable', 'date'],
            'final_payment' => ['nullable', 'integer', 'min:0'],
            'final_payment_paid_at' => ['nullable', 'date'],
            'internal_notes' => ['nullable', 'string', 'max:5000'],
        ];
    }

    /** @return array<int, callable> */
    public function after(): array
    {
        return [function (Validator $validator) {
            $paid = $this->integer('down_payment') + $this->integer('final_payment');

            if ($this->filled('agreed_price') && $paid > $this->integer('agreed_price')) {
                $validator->errors()->add('final_payment', 'Total pembayaran melebihi harga yang disepakati.');
            }
        }];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'agreed_price.required_with' => 'Isi harga disepakati sebelum mencatat pembayaran.',
            'agreed_price.required_if' => 'Isi harga disepakati sebelum status diubah ke deal, dikerjakan, atau selesai.',
        ];
    }
}
