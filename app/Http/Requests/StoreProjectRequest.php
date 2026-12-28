<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $url = trim((string) $this->input('project_url', ''));
        if ($url !== '' && ! preg_match('#^https?://#i', $url)) {
            $this->merge(['project_url' => 'https://' . ltrim($url, '/')]);
        }
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'subtitle' => ['required', 'string', 'max:160'],
            'category' => ['nullable', 'string', 'max:180'],
            'filter' => ['required', 'in:ai,web'],
            'summary' => ['required', 'string', 'min:10', 'max:2000'],
            'deliverables' => ['nullable', 'string', 'max:300'],
            'project_url' => ['nullable', 'url', 'max:300'],
            'thumbnail' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:4096'],
            'remove_image' => ['nullable', 'boolean'],
            'metric_value_1' => ['nullable', 'string', 'max:60'],
            'metric_label_1' => ['nullable', 'string', 'max:60'],
            'metric_value_2' => ['nullable', 'string', 'max:60'],
            'metric_label_2' => ['nullable', 'string', 'max:60'],
            'metric_value_3' => ['nullable', 'string', 'max:60'],
            'metric_label_3' => ['nullable', 'string', 'max:60'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Nama project wajib diisi.',
            'subtitle.required' => 'Subtitle singkat wajib diisi.',
            'summary.required' => 'Deskripsi project wajib diisi.',
            'summary.min' => 'Deskripsi project minimal 10 karakter.',
            'project_url.url' => 'Format link GitHub / Live Demo tidak valid (contoh: https://github.com/username/repo).',
            'thumbnail.image' => 'File thumbnail harus berupa gambar (JPG, PNG, atau WebP).',
            'thumbnail.max' => 'Ukuran gambar terlalu besar (maksimal 4MB).',
        ];
    }

    public function projectPayload(): array
    {
        $validated = $this->validated();

        $metrics = [];
        for ($i = 1; $i <= 3; $i++) {
            $val = trim((string) ($validated["metric_value_{$i}"] ?? ''));
            $lbl = trim((string) ($validated["metric_label_{$i}"] ?? ''));
            if ($val !== '' || $lbl !== '') {
                $metrics[] = ['value' => $val, 'label' => $lbl];
            }
        }

        return [
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'],
            'category' => $validated['category'] ?? '',
            'filter' => $validated['filter'],
            'summary' => $validated['summary'],
            'deliverables' => $validated['deliverables'] ?? '',
            'project_url' => $validated['project_url'] ?? '',
            'metrics' => $metrics,
        ];
    }
}
