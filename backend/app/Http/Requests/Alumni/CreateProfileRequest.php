<?php

namespace App\Http\Requests\Alumni;

use Illuminate\Foundation\Http\FormRequest;

class CreateProfileRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'registration_number' => 'required|string|max:50',
            'graduation_year'     => 'required|integer|min:1980|max:' . (date('Y') + 1),
            'school'              => 'required|string|max:150',
            'department'          => 'required|string|max:100',
            'program'             => 'required|string|max:150',
            'current_company'     => 'nullable|string|max:150',
            'designation'         => 'nullable|string|max:150',
            'skills'              => 'nullable|array',
            'skills.*'            => 'string|max:50',
            'linkedin_url'        => 'nullable|url',
            'bio'                 => 'nullable|string|max:1000',
            'is_public'           => 'boolean',
            'is_mentor'           => 'boolean',
        ];
    }
}
