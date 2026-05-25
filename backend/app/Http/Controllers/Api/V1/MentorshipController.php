<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\MentorshipService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MentorshipController extends Controller
{
    public function __construct(private readonly MentorshipService $mentorshipService) {}

    public function index(): JsonResponse
    {
        $mentorships = $this->mentorshipService->list(auth()->id());
        return response()->json(['success' => true, 'data' => $mentorships]);
    }

    public function listMentors(Request $request): JsonResponse
    {
        $mentors = $this->mentorshipService->listMentors($request->all());
        return response()->json(['success' => true, 'data' => $mentors]);
    }

    public function request(Request $request): JsonResponse
    {
        $request->validate([
            'mentor_id' => 'required|string',
            'goals'     => 'required|string|max:1000',
            'subject'   => 'required|string|max:200',
        ]);
        $mentorship = $this->mentorshipService->request(auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $mentorship], 201);
    }

    public function accept(string $id): JsonResponse
    {
        $mentorship = $this->mentorshipService->accept($id, auth()->id());
        return response()->json(['success' => true, 'data' => $mentorship]);
    }

    public function reject(string $id): JsonResponse
    {
        $mentorship = $this->mentorshipService->reject($id, auth()->id());
        return response()->json(['success' => true, 'data' => $mentorship]);
    }

    public function addSession(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'date'     => 'required|date',
            'duration' => 'required|integer|min:15',
            'notes'    => 'nullable|string',
        ]);
        $mentorship = $this->mentorshipService->addSession($id, $request->all());
        return response()->json(['success' => true, 'data' => $mentorship]);
    }

    public function submitFeedback(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'rating'  => 'required|numeric|between:1,5',
            'comment' => 'nullable|string|max:500',
        ]);
        $mentorship = $this->mentorshipService->submitFeedback($id, auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $mentorship]);
    }
}
