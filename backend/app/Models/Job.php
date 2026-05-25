<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Job extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'jobs';

    protected $fillable = [
        'posted_by',
        'title',
        'company',
        'description',
        'type',
        'location',
        'salary_range',
        'skills_required',
        'deadline',
        'status',
        'applications',
        'saved_by',
        'experience_level',
        'job_url',
    ];

    protected $casts = [
        'salary_range'    => 'array',
        'skills_required' => 'array',
        'applications'    => 'array',
        'saved_by'        => 'array',
        'deadline'        => 'datetime',
    ];

    const TYPE_JOB        = 'job';
    const TYPE_INTERNSHIP = 'internship';

    const STATUS_PENDING  = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';
    const STATUS_CLOSED   = 'closed';

    public function poster()
    {
        return $this->belongsTo(User::class, 'posted_by');
    }
}
