<?php

namespace App\Services;

use App\Models\Story;
use Illuminate\Support\Str;

class StoryService
{
    public function list(array $filters = [])
    {
        $query = Story::where('status', Story::STATUS_PUBLISHED);
        if (!empty($filters['category'])) $query->where('category', $filters['category']);
        if (!empty($filters['featured'])) $query->where('is_featured', true);
        if (!empty($filters['search'])) $query->where('title', 'like', "%{$filters['search']}%");
        return $query->latest()->paginate(12);
    }

    public function getById(string $id): Story
    {
        $story = Story::with('author')->findOrFail($id);
        $story->increment('views');
        return $story;
    }

    public function create(string $userId, array $data): Story
    {
        $data['author_id']  = $userId;
        $data['status']     = Story::STATUS_PUBLISHED;
        $data['is_featured'] = false;
        $data['views']      = 0;
        $data['slug']       = Str::slug($data['title']) . '-' . Str::random(6);
        return Story::create($data);
    }

    public function update(string $id, string $userId, array $data): Story
    {
        $story = Story::where('_id', $id)->where('author_id', $userId)->firstOrFail();
        $story->update($data);
        return $story->fresh('author');
    }

    public function delete(string $id, string $userId): void
    {
        Story::where('_id', $id)->where('author_id', $userId)->delete();
    }

    public function toggleLike(string $id, string $userId): Story
    {
        $story = Story::findOrFail($id);
        $likedBy = $story->liked_by ?? [];
        if (in_array($userId, $likedBy)) {
            $likedBy = array_values(array_filter($likedBy, fn($uid) => $uid !== $userId));
        } else {
            $likedBy[] = $userId;
        }
        $story->update(['liked_by' => $likedBy]);
        return $story->fresh('author');
    }
}
