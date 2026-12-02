<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Clear existing users
        User::truncate();

        // 1. Super Admin
        User::factory()->create([
            'name' => 'Super Admin',
            'email' => 'admin@example.com',
            'role' => 'super_admin',
            'status' => 'active',
        ]);

        // 2. Alumni
        User::factory()->create([
            'name' => 'John Doe (Alumni)',
            'email' => 'alumni@example.com',
            'role' => 'alumni',
            'status' => 'active',
        ]);

        // 3. Student
        User::factory()->create([
            'name' => 'Jane Smith (Student)',
            'email' => 'student@example.com',
            'role' => 'student',
            'status' => 'active',
        ]);

        // 4. Recruiter
        User::factory()->create([
            'name' => 'Robert Johnson (Recruiter)',
            'email' => 'recruiter@example.com',
            'role' => 'recruiter',
            'status' => 'active',
        ]);
    }
}
