<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Repositories\UserRepository;
use App\Repositories\AlumniRepository;
use App\Repositories\JobRepository;
use App\Repositories\EventRepository;
use App\Repositories\DonationRepository;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function __construct(
        private readonly UserRepository    $userRepo,
        private readonly AlumniRepository  $alumniRepo,
        private readonly JobRepository     $jobRepo,
        private readonly EventRepository   $eventRepo,
        private readonly DonationRepository $donationRepo
    ) {}

    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'total_users'     => \App\Models\User::count(),
                    'total_alumni'    => \App\Models\User::where('role', 'alumni')->count(),
                    'pending_approvals' => \App\Models\User::where('status', 'pending')->count(),
                    'total_jobs'      => \App\Models\Job::count(),
                    'pending_jobs'    => \App\Models\Job::where('status', 'pending')->count(),
                    'total_events'    => \App\Models\Event::count(),
                    'total_donations' => \App\Models\Donation::where('status', 'completed')->sum('amount'),
                ],
                'alumni_by_year'       => $this->alumniRepo->getStatsByYear(),
                'alumni_by_department' => $this->alumniRepo->getStatsByDepartment(),
                'users_by_role'        => $this->userRepo->countByRole(),
            ],
        ]);
    }

    public function analytics(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'monthly_registrations' => $this->getMonthlyRegistrations(),
                'job_applications'      => $this->getMonthlyJobApplications(),
                'event_rsvps'           => $this->getEventRsvpStats(),
                'donation_trends'       => $this->getDonationTrends(),
            ],
        ]);
    }

    private function getMonthlyRegistrations(): array
    {
        return \App\Models\User::raw(function ($collection) {
            return $collection->aggregate([
                ['$group' => [
                    '_id' => [
                        'year'  => ['$year'  => '$created_at'],
                        'month' => ['$month' => '$created_at'],
                    ],
                    'count' => ['$sum' => 1],
                ]],
                ['$sort' => ['_id.year' => 1, '_id.month' => 1]],
                ['$limit' => 12],
            ])->toArray();
        });
    }

    private function getMonthlyJobApplications(): int
    {
        return \App\Models\Job::where('status', 'approved')->count();
    }

    private function getEventRsvpStats(): int
    {
        return \App\Models\Event::count();
    }

    private function getDonationTrends(): array
    {
        return \App\Models\Donation::raw(function ($collection) {
            return $collection->aggregate([
                ['$match' => ['status' => 'completed']],
                ['$group' => [
                    '_id'    => ['$month' => '$created_at'],
                    'total'  => ['$sum'   => '$amount'],
                    'count'  => ['$sum'   => 1],
                ]],
                ['$sort' => ['_id' => 1]],
            ])->toArray();
        });
    }
}
