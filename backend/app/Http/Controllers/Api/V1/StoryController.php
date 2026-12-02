<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\StoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoryController extends Controller
{
    public function __construct(private readonly StoryService $storyService) {}

    public function index(Request $request): JsonResponse
    {
        $stories = $this->storyService->list($request->all());
        return response()->json(['success' => true, 'data' => $stories]);
    }

    public function show(string $id): JsonResponse
    {
        $story = $this->storyService->getById($id);
        return response()->json(['success' => true, 'data' => $story]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'title'    => 'required|string|max:250',
            'content'  => 'required|string',
            'category' => 'required|in:achievement,news,blog',
            'excerpt'  => 'nullable|string|max:500',
            'tags'     => 'nullable|array',
        ]);
        $story = $this->storyService->create(auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $story], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $story = $this->storyService->update($id, auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $story]);
    }

    public function destroy(string $id): JsonResponse
    {
        $this->storyService->delete($id, auth()->id());
        return response()->json(['success' => true, 'message' => 'Story deleted']);
    }

    public function like(string $id): JsonResponse
    {
        $story = $this->storyService->toggleLike($id, auth()->id());
        return response()->json(['success' => true, 'data' => $story]);
    }
}
