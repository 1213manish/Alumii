<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Story extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'stories';

    protected $fillable = [
        'author_id',
        'title',
        'content',
        'excerpt',
        'cover_image',
        'media',
        'tags',
        'category',
        'status',
        'is_featured',
        'views',
        'slug',
        'liked_by',
    ];

    protected $casts = [
        'media'       => 'array',
        'tags'        => 'array',
        'is_featured' => 'boolean',
        'views'       => 'integer',
        'liked_by'    => 'array',
    ];

    const STATUS_DRAFT     = 'draft';
    const STATUS_PUBLISHED = 'published';
    const STATUS_ARCHIVED  = 'archived';

    const CATEGORY_ACHIEVEMENT = 'achievement';
    const CATEGORY_NEWS        = 'news';
    const CATEGORY_BLOG        = 'blog';

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
