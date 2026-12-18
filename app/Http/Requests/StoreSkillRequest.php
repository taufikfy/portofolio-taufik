<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSkillRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:80'],
            'description' => ['required', 'string', 'min:10', 'max:500'],
            'icon' => ['required', 'in:ml,cv,nlp,dev,cloud,data'],
        ];
    }
}
