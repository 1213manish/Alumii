<?php

namespace App\Services;

use App\Models\Event;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class EventService
{
    public function list(array $filters = [])
    {
        $query = Event::query();
        if (empty($filters['all'])) {
            $query->where('is_approved', true);
        }
        if (!empty($filters['type'])) $query->where('type', $filters['type']);
        if (!empty($filters['status'])) $query->where('status', $filters['status']);
        if (!empty($filters['organizer_id'])) $query->where('organizer_id', $filters['organizer_id']);
        if (!empty($filters['search'])) $query->where('title', 'like', "%{$filters['search']}%");
        return $query->latest()->paginate(12);
    }

    public function getById(string $id): Event
    {
        return Event::with('organizer')->findOrFail($id);
    }

    public function create(string $userId, array $data): Event
    {
        $user = \App\Models\User::find($userId);
        $data['organizer_id'] = $userId;
        $data['status']       = Event::STATUS_UPCOMING;
        $data['rsvp_list']    = [];
        $data['gallery']      = [];
        $data['is_approved']  = ($user && $user->role === 'super_admin');
        return Event::create($data);
    }

    public function update(string $id, array $data): Event
    {
        $event = Event::findOrFail($id);
        $event->update($data);
        return $event->fresh();
    }

    public function delete(string $id): void
    {
        Event::destroy($id);
    }

    public function rsvp(string $eventId, string $userId, string $status): void
    {
        $event   = Event::findOrFail($eventId);
        $rsvpList = collect($event->rsvp_list ?? []);
        $existing = $rsvpList->firstWhere('user_id', $userId);
        if ($existing) {
            $rsvpList = $rsvpList->map(function ($item) use ($userId, $status) {
                if ($item['user_id'] === $userId) $item['status'] = $status;
                return $item;
            });
        } else {
            $rsvpList->push(['user_id' => $userId, 'status' => $status]);
        }
        $event->update(['rsvp_list' => $rsvpList->values()->toArray()]);
    }

    public function uploadGallery(string $eventId, array $files): array
    {
        $urls = [];
        foreach ($files as $file) {
            $path   = $file->store("events/{$eventId}/gallery", 's3');
            $urls[] = Storage::disk('s3')->url($path);
        }
        Event::where('_id', $eventId)->push('gallery', ...$urls);
        return $urls;
    }
}
