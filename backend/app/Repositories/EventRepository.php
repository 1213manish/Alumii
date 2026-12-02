<?php

namespace App\Repositories;

use App\Models\Event;

class EventRepository
{
    public function findById(string $id): Event
    {
        return Event::with('organizer')->findOrFail($id);
    }
}
