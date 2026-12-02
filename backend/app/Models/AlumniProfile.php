<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class AlumniProfile extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'alumni_profiles';

    protected $fillable = [
        'user_id',
        'registration_number',
        'graduation_year',
        'school',
        'department',
        'program',
        'current_company',
        'designation',
        'skills',
        'linkedin_url',
        'resume_url',
        'bio',
        'is_public',
        'is_mentor',
        'mentor_domains',
        'connections',
        'pending_connections',
        'sent_requests',
        'experience',
    ];

    protected $casts = [
        'skills'              => 'array',
        'mentor_domains'      => 'array',
        'connections'         => 'array',
        'pending_connections' => 'array',
        'sent_requests'       => 'array',
        'experience'          => 'array',
        'is_public'           => 'boolean',
        'is_mentor'           => 'boolean',
        'graduation_year'     => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
