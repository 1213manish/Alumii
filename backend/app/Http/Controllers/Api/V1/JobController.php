<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\JobService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobController extends Controller
{
    public function __construct(private readonly JobService $jobService) {}

    public function index(Request $request): JsonResponse
    {
        $jobs = $this->jobService->list($request->all());
        return response()->json(['success' => true, 'data' => $jobs]);
    }

    public function locations(): JsonResponse
    {
        $locations = \App\Models\Job::where('status', \App\Models\Job::STATUS_APPROVED)
            ->pluck('location')
            ->unique()
            ->filter()
            ->values();
        return response()->json(['success' => true, 'data' => $locations]);
    }

    public function show(string $id): JsonResponse
    {
        $job = $this->jobService->getById($id);
        return response()->json(['success' => true, 'data' => $job]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'title'          => 'required|string|max:200',
            'company'        => 'required|string|max:150',
            'description'    => 'required|string',
            'type'           => 'required|in:job,internship',
            'location'       => 'required|string',
            'skills_required' => 'array',
            'deadline'       => 'required|date|after:today',
        ]);

        $job = $this->jobService->create(auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $job, 'message' => 'Job posted, pending approval'], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $job = $this->jobService->update($id, auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $job]);
    }

    public function destroy(string $id): JsonResponse
    {
        $this->jobService->delete($id, auth()->id());
        return response()->json(['success' => true, 'message' => 'Job deleted']);
    }

    public function apply(Request $request, string $id): JsonResponse
    {
        $request->validate(['cover_letter' => 'nullable|string', 'resume_url' => 'nullable|url']);
        $this->jobService->apply($id, auth()->id(), $request->all());
        return response()->json(['success' => true, 'message' => 'Application submitted']);
    }

    public function save(string $id): JsonResponse
    {
        $this->jobService->save($id, auth()->id());
        return response()->json(['success' => true, 'message' => 'Job saved']);
    }

    public function myApplications(): JsonResponse
    {
        $apps = $this->jobService->myApplications(auth()->id());
        return response()->json(['success' => true, 'data' => $apps]);
    }
}
