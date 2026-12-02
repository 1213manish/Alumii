<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\EventService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function __construct(private readonly EventService $eventService) {}

    public function index(Request $request): JsonResponse
    {
        $events = $this->eventService->list($request->all());
        return response()->json(['success' => true, 'data' => $events]);
    }

    public function show(string $id): JsonResponse
    {
        $event = $this->eventService->getById($id);
        return response()->json(['success' => true, 'data' => $event]);
    }

    public function store(Request $request): JsonResponse
    {
        $role = auth()->user()->role;
        if ($role !== 'super_admin' && $role !== 'university_admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized. Only admins can post events.'
            ], 403);
        }

        $request->validate([
            'title'       => 'required|string|max:250',
            'description' => 'required|string',
            'date'        => 'required|date|after:now',
            'venue'       => 'required|string',
            'type'        => 'required|in:online,offline,hybrid',
            'capacity'    => 'nullable|integer|min:1',
        ]);
        $event = $this->eventService->create(auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $event], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $event = $this->eventService->update($id, $request->all());
        return response()->json(['success' => true, 'data' => $event]);
    }

    public function destroy(string $id): JsonResponse
    {
        $this->eventService->delete($id);
        return response()->json(['success' => true, 'message' => 'Event deleted']);
    }

    public function rsvp(Request $request, string $id): JsonResponse
    {
        $request->validate(['status' => 'required|in:going,interested,not_going']);
        $this->eventService->rsvp($id, auth()->id(), $request->status);
        return response()->json(['success' => true, 'message' => 'RSVP updated']);
    }

    public function uploadGallery(Request $request, string $id): JsonResponse
    {
        $request->validate(['images' => 'required|array', 'images.*' => 'image|max:5120']);
        $urls = $this->eventService->uploadGallery($id, $request->file('images'));
        return response()->json(['success' => true, 'data' => ['gallery' => $urls]]);
    }
}
