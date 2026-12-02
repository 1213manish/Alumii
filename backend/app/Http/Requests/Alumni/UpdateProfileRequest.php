<?php

namespace App\Http\Requests\Alumni;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'current_company' => 'nullable|string|max:150',
            'designation'     => 'nullable|string|max:150',
            'department'      => 'nullable|string|max:100',
            'school'          => 'nullable|string|max:150',
            'program'         => 'nullable|string|max:150',
            'graduation_year' => 'nullable|integer|min:1980|max:' . (date('Y') + 1),
            'skills'          => 'nullable|array',
            'skills.*'        => 'string|max:50',
            'linkedin_url'    => 'nullable|url',
            'bio'             => 'nullable|string|max:1000',
            'is_public'       => 'boolean',
            'is_mentor'       => 'boolean',
            'mentor_domains'  => 'nullable|array',
            'experience'      => 'nullable|array',
        ];
    }
}
