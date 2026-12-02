<?php

namespace App\Services;

use App\Models\Mentorship;
use App\Repositories\AlumniRepository;

class MentorshipService
{
    public function __construct(
        private readonly AlumniRepository $alumniRepo,
        private readonly NotificationService $notifier
    ) {}

    public function list(string $userId)
    {
        return Mentorship::with(['mentor', 'mentee'])->where(function ($q) use ($userId) {
            $q->where('mentor_id', $userId)->orWhere('mentee_id', $userId);
        })->latest()->get();
    }

    public function listMentors(array $filters = [])
    {
        return $this->alumniRepo->paginate(array_merge($filters, ['is_mentor' => true]));
    }

    public function request(string $menteeId, array $data): Mentorship
    {
        return Mentorship::create([
            'mentor_id' => $data['mentor_id'],
            'mentee_id' => $menteeId,
            'status'    => Mentorship::STATUS_PENDING,
            'goals'     => $data['goals'],
            'subject'   => $data['subject'],
            'sessions'  => [],
        ]);
    }

    public function accept(string $id, string $mentorId): Mentorship
    {
        $m = Mentorship::where('_id', $id)->where('mentor_id', $mentorId)->firstOrFail();
        $m->update(['status' => Mentorship::STATUS_ACTIVE]);
        return $m;
    }

    public function reject(string $id, string $mentorId): Mentorship
    {
        $m = Mentorship::where('_id', $id)->where('mentor_id', $mentorId)->firstOrFail();
        $m->update(['status' => Mentorship::STATUS_CANCELLED]);
        return $m;
    }

    public function addSession(string $id, array $data): Mentorship
    {
        $session = array_merge($data, ['status' => 'scheduled', 'created_at' => now()->toDateTimeString()]);
        Mentorship::where('_id', $id)->push('sessions', $session);
        return Mentorship::findOrFail($id);
    }

    public function submitFeedback(string $id, string $menteeId, array $data): Mentorship
    {
        $m = Mentorship::where('_id', $id)->where('mentee_id', $menteeId)->firstOrFail();
        $m->update(['feedback' => $data, 'status' => Mentorship::STATUS_COMPLETED]);
        return $m;
    }
}
