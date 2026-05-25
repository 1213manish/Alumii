<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\AlumniService;
use App\Http\Requests\Alumni\CreateProfileRequest;
use App\Http\Requests\Alumni\UpdateProfileRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AlumniController extends Controller
{
    public function __construct(private readonly AlumniService $alumniService) {}

    public function index(Request $request): JsonResponse
    {
        $alumni = $this->alumniService->list($request->all());
        return response()->json(['success' => true, 'data' => $alumni]);
    }

    public function show(string $id): JsonResponse
    {
        $alumni = $this->alumniService->getById($id);
        return response()->json(['success' => true, 'data' => $alumni]);
    }

    public function createProfile(CreateProfileRequest $request): JsonResponse
    {
        $profile = $this->alumniService->createProfile(auth()->id(), $request->validated());
        return response()->json(['success' => true, 'data' => $profile, 'message' => 'Profile created'], 201);
    }

    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        $profile = $this->alumniService->updateProfile(auth()->id(), $request->validated());
        return response()->json(['success' => true, 'data' => $profile, 'message' => 'Profile updated']);
    }

    public function uploadAvatar(Request $request): JsonResponse
    {
        $request->validate(['avatar' => 'required|image|max:5120']);
        $url = $this->alumniService->uploadAvatar(auth()->id(), $request->file('avatar'));
        return response()->json(['success' => true, 'data' => ['avatar_url' => $url]]);
    }

    public function uploadResume(Request $request): JsonResponse
    {
        $request->validate(['resume' => 'required|mimes:pdf,doc,docx|max:10240']);
        $url = $this->alumniService->uploadResume(auth()->id(), $request->file('resume'));
        return response()->json(['success' => true, 'data' => ['resume_url' => $url]]);
    }
}
