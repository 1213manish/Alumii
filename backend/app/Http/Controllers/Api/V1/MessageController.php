<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\MessageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function __construct(private readonly MessageService $messageService) {}

    public function conversations(): JsonResponse
    {
        $conversations = $this->messageService->getConversations(auth()->id());
        return response()->json(['success' => true, 'data' => $conversations]);
    }

    public function messages(string $conversationId): JsonResponse
    {
        $messages = $this->messageService->getMessages($conversationId, auth()->id());
        return response()->json(['success' => true, 'data' => $messages]);
    }

    public function send(Request $request): JsonResponse
    {
        $request->validate([
            'receiver_id' => 'required|string',
            'content'     => 'required_without:file_url|nullable|string',
            'type'        => 'in:text,file,image',
        ]);
        $message = $this->messageService->send(auth()->id(), $request->all());
        return response()->json(['success' => true, 'data' => $message], 201);
    }

    public function markRead(string $id): JsonResponse
    {
        $this->messageService->markRead($id, auth()->id());
        return response()->json(['success' => true]);
    }
}
