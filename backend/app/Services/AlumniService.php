<?php

namespace App\Services;

use App\Models\AlumniProfile;
use App\Repositories\AlumniRepository;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\UploadedFile;

class AlumniService
{
    public function __construct(
        private readonly AlumniRepository $alumniRepository,
        private readonly NotificationService $notificationService
    ) {}

    public function list(array $filters = [])
    {
        return $this->alumniRepository->paginate($filters);
    }

    public function getById(string $id): AlumniProfile
    {
        return $this->alumniRepository->findById($id);
    }

    public function createProfile(string $userId, array $data): AlumniProfile
    {
        $data['user_id']     = $userId;
        $data['is_public']   = $data['is_public'] ?? true;
        $data['is_mentor']   = $data['is_mentor'] ?? false;
        $data['connections'] = [];
        return $this->alumniRepository->create($data);
    }

    public function updateProfile(string $userId, array $data): AlumniProfile
    {
        $profile = AlumniProfile::where('user_id', $userId)->first();
        if (!$profile) {
            $data['user_id']     = $userId;
            $data['is_public']   = $data['is_public'] ?? true;
            $data['is_mentor']   = $data['is_mentor'] ?? false;
            $data['connections'] = [];
            return $this->alumniRepository->create($data);
        }
        return $this->alumniRepository->updateByUserId($userId, $data);
    }

    public function uploadAvatar(string $userId, UploadedFile $file): string
    {
        $path = $file->store("avatars/{$userId}", 'public');
        $url  = Storage::disk('public')->url($path);
        \App\Models\User::where('_id', $userId)->update(['avatar' => $url]);
        return $url;
    }

    public function uploadResume(string $userId, UploadedFile $file): string
    {
        $path = $file->store("resumes/{$userId}", 'public');
        $url  = Storage::disk('public')->url($path);
        $this->updateProfile($userId, ['resume_url' => $url]);
        return $url;
    }
}
