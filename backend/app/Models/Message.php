<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Message extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'messages';

    protected $fillable = [
        'conversation_id',
        'sender_id',
        'receiver_id',
        'content',
        'type',
        'file_url',
        'is_read',
    ];

    protected $casts = [
        'is_read' => 'boolean',
    ];

    const TYPE_TEXT  = 'text';
    const TYPE_FILE  = 'file';
    const TYPE_IMAGE = 'image';

    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }
}
