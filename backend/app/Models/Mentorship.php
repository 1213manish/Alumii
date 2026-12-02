<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Mentorship extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'mentorships';

    protected $fillable = [
        'mentor_id',
        'mentee_id',
        'status',
        'goals',
        'sessions',
        'feedback',
        'subject',
    ];

    protected $casts = [
        'sessions' => 'array',
        'feedback' => 'array',
    ];

    const STATUS_PENDING   = 'pending';
    const STATUS_ACTIVE    = 'active';
    const STATUS_COMPLETED = 'completed';
    const STATUS_CANCELLED = 'cancelled';

    public function mentor()
    {
        return $this->belongsTo(User::class, 'mentor_id');
    }

    public function mentee()
    {
        return $this->belongsTo(User::class, 'mentee_id');
    }
}
