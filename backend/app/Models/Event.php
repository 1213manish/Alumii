<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Event extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'events';

    protected $fillable = [
        'title',
        'description',
        'organizer_id',
        'date',
        'end_date',
        'venue',
        'type',
        'banner_url',
        'gallery',
        'rsvp_list',
        'capacity',
        'status',
        'is_featured',
        'registration_link',
        'tags',
        'is_approved',
    ];

    protected $casts = [
        'gallery'     => 'array',
        'rsvp_list'   => 'array',
        'tags'        => 'array',
        'is_featured' => 'boolean',
        'is_approved' => 'boolean',
        'date'        => 'datetime',
        'end_date'    => 'datetime',
        'capacity'    => 'integer',
    ];

    const TYPE_ONLINE  = 'online';
    const TYPE_OFFLINE = 'offline';
    const TYPE_HYBRID  = 'hybrid';

    const STATUS_UPCOMING  = 'upcoming';
    const STATUS_ONGOING   = 'ongoing';
    const STATUS_COMPLETED = 'completed';

    public function organizer()
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }
}
