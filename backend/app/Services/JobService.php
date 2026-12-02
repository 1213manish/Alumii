<?php

namespace App\Services;

use App\Models\Job;
use App\Repositories\JobRepository;
use App\Repositories\AlumniRepository;
use Illuminate\Validation\ValidationException;

class JobService
{
    public function __construct(
        private readonly JobRepository $jobRepository,
        private readonly NotificationService $notificationService
    ) {}

    public function list(array $filters = [])
    {
        return $this->jobRepository->paginate($filters);
    }

    public function getById(string $id): Job
    {
        return $this->jobRepository->findById($id);
    }

    public function create(string $userId, array $data): Job
    {
        $data['posted_by'] = $userId;
        $data['status']    = Job::STATUS_PENDING;
        $data['applications'] = [];
        $data['saved_by'] = [];
        return $this->jobRepository->create($data);
    }

    public function update(string $id, string $userId, array $data): Job
    {
        $job = $this->jobRepository->findById($id);
        if ((string) $job->posted_by !== $userId) {
            throw ValidationException::withMessages(['job' => 'Unauthorized']);
        }
        return $this->jobRepository->update($id, $data);
    }

    public function delete(string $id, string $userId): void
    {
        $job = $this->jobRepository->findById($id);
        if ((string) $job->posted_by !== $userId) {
            throw ValidationException::withMessages(['job' => 'Unauthorized']);
        }
        $this->jobRepository->delete($id);
    }

    public function apply(string $jobId, string $userId, array $data): void
    {
        $job = $this->jobRepository->findById($jobId);
        if ($job->status !== Job::STATUS_APPROVED) {
            throw ValidationException::withMessages(['job' => 'This job is not open for applications']);
        }
        $application = array_merge($data, [
            'user_id'    => $userId,
            'applied_at' => now()->toDateTimeString(),
            'status'     => 'pending',
        ]);
        $this->jobRepository->addApplication($jobId, $application);
    }

    public function save(string $jobId, string $userId): void
    {
        $this->jobRepository->toggleSave($jobId, $userId);
    }

    public function myApplications(string $userId)
    {
        return $this->jobRepository->getApplicationsByUser($userId);
    }

    public function approve(string $id, NotificationService $notifier): Job
    {
        $job = $this->jobRepository->update($id, ['status' => Job::STATUS_APPROVED]);
        $notifier->sendJobApproval($job->poster, $job->title);
        return $job;
    }
}
