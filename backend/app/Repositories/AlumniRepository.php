<?php

namespace App\Repositories;

use App\Models\AlumniProfile;

class AlumniRepository
{
    public function create(array $data): AlumniProfile
    {
        return AlumniProfile::create($data);
    }

    public function findById(string $id): ?AlumniProfile
    {
        // First try to find by AlumniProfile primary key _id
        $profile = AlumniProfile::with('user')->find($id);
        if ($profile) {
            return $profile;
        }

        // If not found, try to find by user_id
        $profile = AlumniProfile::where('user_id', $id)->with('user')->first();
        if ($profile) {
            return $profile;
        }

        // If still not found, check if a User exists with that ID. If so, build a default profile dynamically!
        $user = \App\Models\User::find($id);
        if ($user) {
            $profile = new AlumniProfile([
                'user_id' => $user->id,
                'designation' => $user->role === 'super_admin' ? 'Super Admin' : ($user->role === 'university_admin' ? 'University Admin' : 'Alumnus'),
                'current_company' => '',
                'bio' => 'No bio added yet.',
                'skills' => [],
                'experience' => [],
                'is_public' => true,
            ]);
            $profile->setRelation('user', $user);
            return $profile;
        }

        return null;
    }

    public function findByUserId(string $userId): ?AlumniProfile
    {
        return AlumniProfile::where('user_id', $userId)->with('user')->first();
    }

    public function updateByUserId(string $userId, array $data): AlumniProfile
    {
        $profile = AlumniProfile::where('user_id', $userId)->firstOrFail();
        $profile->update($data);
        return $profile->fresh('user');
    }

    public function paginate(array $filters = [], int $perPage = 15)
    {
        $query = \App\Models\User::with('alumniProfile')->where('status', 'active');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhereHas('alumniProfile', function ($sub) use ($search) {
                      $sub->where('current_company', 'like', "%{$search}%")
                          ->orWhere('designation', 'like', "%{$search}%")
                          ->orWhere('skills', 'like', "%{$search}%");
                  });
            });
        }
        if (!empty($filters['graduation_year'])) {
            $year = (int) $filters['graduation_year'];
            $query->whereHas('alumniProfile', function ($sub) use ($year) {
                $sub->where('graduation_year', $year);
            });
        }
        if (!empty($filters['department'])) {
            $dept = $filters['department'];
            $query->whereHas('alumniProfile', function ($sub) use ($dept) {
                $sub->where('department', $dept);
            });
        }
        if (!empty($filters['company'])) {
            $company = $filters['company'];
            $query->whereHas('alumniProfile', function ($sub) use ($company) {
                $sub->where('current_company', 'like', "%{$company}%");
            });
        }
        if (!empty($filters['skills'])) {
            $skills = (array) $filters['skills'];
            $query->whereHas('alumniProfile', function ($sub) use ($skills) {
                $sub->where('skills', 'all', $skills);
            });
        }
        if (!empty($filters['is_mentor'])) {
            $query->whereHas('alumniProfile', function ($sub) {
                $sub->where('is_mentor', true);
            });
        }

        $paginator = $query->latest()->paginate($perPage);
        
        $paginator->through(function ($user) {
            return [
                '_id' => $user->id,
                'user' => $user,
                'designation' => $user->alumniProfile?->designation ?? ucfirst(str_replace('_', ' ', $user->role)),
                'is_mentor' => $user->alumniProfile?->is_mentor ?? false,
                'current_company' => $user->alumniProfile?->current_company ?? '',
                'department' => $user->alumniProfile?->department ?? '',
                'graduation_year' => $user->alumniProfile?->graduation_year ?? '',
                'skills' => $user->alumniProfile?->skills ?? [],
                'linkedin_url' => $user->alumniProfile?->linkedin_url ?? null,
            ];
        });

        return $paginator;
    }

    public function getStatsByYear(): array
    {
        return AlumniProfile::raw(function ($collection) {
            return $collection->aggregate([
                ['$group' => ['_id' => '$graduation_year', 'count' => ['$sum' => 1]]],
                ['$sort'  => ['_id' => 1]],
            ])->toArray();
        });
    }

    public function getStatsByDepartment(): array
    {
        return AlumniProfile::raw(function ($collection) {
            return $collection->aggregate([
                ['$group' => ['_id' => '$department', 'count' => ['$sum' => 1]]],
                ['$sort'  => ['count' => -1]],
            ])->toArray();
        });
    }
}
