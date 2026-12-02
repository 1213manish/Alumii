<?php

namespace App\Repositories;

use App\Models\Job;

class JobRepository
{
    public function create(array $data): Job
    {
        return Job::create($data);
    }

    public function findById(string $id): Job
    {
        return Job::with('poster')->findOrFail($id);
    }

    public function update(string $id, array $data): Job
    {
        $job = Job::findOrFail($id);
        $job->update($data);
        return $job->fresh('poster');
    }

    public function delete(string $id): void
    {
        Job::destroy($id);
    }

    public function paginate(array $filters = [], int $perPage = 12)
    {
        $query = Job::with('poster')->where('status', Job::STATUS_APPROVED);

        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }
        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('title', 'like', "%{$filters['search']}%")
                  ->orWhere('company', 'like', "%{$filters['search']}%");
            });
        }
        if (!empty($filters['location'])) {
            $query->where('location', 'like', "%{$filters['location']}%");
        }
        if (!empty($filters['skills'])) {
            $query->where('skills_required', 'all', (array) $filters['skills']);
        }

        return $query->latest()->paginate($perPage);
    }

    public function addApplication(string $jobId, array $application): void
    {
        Job::where('_id', $jobId)->push('applications', $application);
    }

    public function toggleSave(string $jobId, string $userId): void
    {
        $job = Job::findOrFail($jobId);
        $savedBy = $job->saved_by ?? [];
        if (in_array($userId, $savedBy)) {
            $job->pull('saved_by', $userId);
        } else {
            $job->push('saved_by', $userId);
        }
    }

    public function getApplicationsByUser(string $userId)
    {
        return Job::where('applications.user_id', $userId)->latest()->get();
    }

    public function getPending()
    {
        return Job::where('status', Job::STATUS_PENDING)->with('poster')->latest()->get();
    }
}
