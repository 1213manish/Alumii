<?php

namespace App\Services;

use App\Models\Message;
use Illuminate\Validation\ValidationException;

class MessageService
{
    public function getConversations(string $userId)
    {
        return Message::where(function ($q) use ($userId) {
            $q->where('sender_id', $userId)->orWhere('receiver_id', $userId);
        })
        ->raw(function ($collection) use ($userId) {
            return $collection->aggregate([
                ['$match' => ['$or' => [['sender_id' => $userId], ['receiver_id' => $userId]]]],
                ['$sort'  => ['created_at' => -1]],
                ['$group' => [
                    '_id'          => '$conversation_id',
                    'last_message' => ['$first' => '$$ROOT'],
                ]],
            ])->toArray();
        });
    }

    public function getMessages(string $conversationId, string $userId)
    {
        $isParticipant = Message::where('conversation_id', $conversationId)
            ->where(function ($q) use ($userId) {
                $q->where('sender_id', $userId)->orWhere('receiver_id', $userId);
            })
            ->exists();

        if (!$isParticipant) {
            throw ValidationException::withMessages(['conversation' => 'Unauthorized conversation access']);
        }

        return Message::where('conversation_id', $conversationId)
            ->where(function ($q) use ($userId) {
                $q->where('sender_id', $userId)->orWhere('receiver_id', $userId);
            })
            ->oldest()
            ->get();
    }

    public function send(string $senderId, array $data): Message
    {
        $receiverId     = $data['receiver_id'];
        $conversationId = $this->getOrCreateConversationId($senderId, $receiverId);

        return Message::create([
            'conversation_id' => $conversationId,
            'sender_id'       => $senderId,
            'receiver_id'     => $receiverId,
            'content'         => $data['content'] ?? null,
            'type'            => $data['type'] ?? 'text',
            'file_url'        => $data['file_url'] ?? null,
            'is_read'         => false,
        ]);
    }

    public function markRead(string $id, string $userId): void
    {
        Message::where('_id', $id)->where('receiver_id', $userId)->update(['is_read' => true]);
    }

    private function getOrCreateConversationId(string $a, string $b): string
    {
        $ids = [$a, $b];
        sort($ids);
        return md5(implode('-', $ids));
    }
}
