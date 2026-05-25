<?php

namespace App\Repositories;

use App\Models\User;

class UserRepository
{
    public function create(array $data): User
    {
        return User::create($data);
    }

    public function findById(string $id): ?User
    {
        return User::find($id);
    }

    public function findByEmail(string $email): ?User
    {
        return User::where('email', $email)->first();
    }

    public function findByVerificationToken(string $token): ?User
    {
        return User::where('email_verification_token', $token)->first();
    }

    public function findByResetToken(string $token): ?User
    {
        return User::where('password_reset_token', $token)->first();
    }

    public function paginate(array $filters = [], int $perPage = 20)
    {
        $query = User::query();

        if (isset($filters['role'])) {
            $query->where('role', $filters['role']);
        }
        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (isset($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('name', 'like', "%{$filters['search']}%")
                  ->orWhere('email', 'like', "%{$filters['search']}%");
            });
        }

        return $query->latest()->paginate($perPage);
    }

    public function update(string $id, array $data): ?User
    {
        $user = $this->findById($id);
        $user?->update($data);
        return $user;
    }

    public function delete(string $id): bool
    {
        return (bool) User::destroy($id);
    }

    public function countByRole(): array
    {
        return User::raw(function ($collection) {
            return $collection->aggregate([
                ['$group' => ['_id' => '$role', 'count' => ['$sum' => 1]]],
            ])->toArray();
        });
    }
}
