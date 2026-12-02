<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;

class NotificationController extends Controller
{
    public function __construct(private readonly NotificationService $notificationService) {}

    public function index(): JsonResponse
    {
        $notifications = $this->notificationService->getUserNotifications(auth()->id());
        return response()->json(['success' => true, 'data' => $notifications]);
    }

    public function markRead(string $id): JsonResponse
    {
        $this->notificationService->markRead($id, auth()->id());
        return response()->json(['success' => true, 'message' => 'Marked as read']);
    }

    public function markAllRead(): JsonResponse
    {
        $this->notificationService->markAllRead(auth()->id());
        return response()->json(['success' => true, 'message' => 'All notifications marked as read']);
    }

    public function destroy(string $id): JsonResponse
    {
        \App\Models\Notification::where('_id', $id)->where('user_id', auth()->id())->delete();
        return response()->json(['success' => true, 'message' => 'Notification deleted']);
    }
}
