<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\NetworkService;
use Illuminate\Http\JsonResponse;

class NetworkController extends Controller
{
    public function __construct(private readonly NetworkService $networkService) {}

    public function sendRequest(string $targetId): JsonResponse
    {
        $this->networkService->sendRequest(auth()->id(), $targetId);
        return response()->json(['success' => true, 'message' => 'Connection request sent']);
    }

    public function acceptRequest(string $targetId): JsonResponse
    {
        $this->networkService->acceptRequest(auth()->id(), $targetId);
        return response()->json(['success' => true, 'message' => 'Connection accepted']);
    }

    public function removeConnection(string $targetId): JsonResponse
    {
        $this->networkService->removeConnection(auth()->id(), $targetId);
        return response()->json(['success' => true, 'message' => 'Connection removed']);
    }
}
