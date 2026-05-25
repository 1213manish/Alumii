<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminEventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $events = Event::with('organizer')
            ->latest()
            ->paginate($request->get('per_page', 20));

        return response()->json(['success' => true, 'data' => $events]);
    }

    public function approve(string $id): JsonResponse
    {
        $event = Event::findOrFail($id);
        $event->update(['is_approved' => true]);
        return response()->json(['success' => true, 'message' => 'Event approved successfully', 'data' => $event]);
    }

    public function feature(string $id): JsonResponse
    {
        $event = Event::findOrFail($id);
        $event->update(['is_featured' => !$event->is_featured]);

        $msg = $event->is_featured ? 'Event featured' : 'Event unfeatured';
        return response()->json(['success' => true, 'message' => $msg, 'data' => $event]);
    }
}
