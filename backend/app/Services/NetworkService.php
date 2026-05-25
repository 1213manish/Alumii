<?php

namespace App\Services;

use App\Models\AlumniProfile;
use App\Repositories\AlumniRepository;

class NetworkService
{
    public function __construct(private readonly AlumniRepository $alumniRepo) {}

    public function sendRequest(string $fromUserId, string $toUserId): void
    {
        $toProfile = $this->alumniRepo->findByUserId($toUserId);
        if ($toProfile) {
            $toProfile->push('pending_connections', $fromUserId);
        }
        $fromProfile = $this->alumniRepo->findByUserId($fromUserId);
        if ($fromProfile) {
            $fromProfile->push('sent_requests', $toUserId);
        }
    }

    public function acceptRequest(string $userId, string $fromUserId): void
    {
        $myProfile   = $this->alumniRepo->findByUserId($userId);
        $fromProfile = $this->alumniRepo->findByUserId($fromUserId);

        if ($myProfile) {
            $myProfile->pull('pending_connections', $fromUserId);
            $myProfile->push('connections', $fromUserId);
        }
        if ($fromProfile) {
            $fromProfile->pull('sent_requests', $userId);
            $fromProfile->push('connections', $userId);
        }
    }

    public function removeConnection(string $userId, string $otherUserId): void
    {
        $myProfile    = $this->alumniRepo->findByUserId($userId);
        $otherProfile = $this->alumniRepo->findByUserId($otherUserId);

        $myProfile?->pull('connections', $otherUserId);
        $otherProfile?->pull('connections', $userId);
    }
}
