<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreExperienceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'org' => ['required', 'string', 'max:100'],
            'role' => ['required', 'string', 'max:140'],
            'summary' => ['required', 'string', 'min:10', 'max:800'],
            'icon' => ['required', 'in:hex,grid,briefcase,star'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
        ];
    }
}
