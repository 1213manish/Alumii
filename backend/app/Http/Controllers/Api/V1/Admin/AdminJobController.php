<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Repositories\JobRepository;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;

class AdminJobController extends Controller
{
    public function __construct(
        private readonly JobRepository      $jobRepo,
        private readonly NotificationService $notifier
    ) {}

    public function index(): JsonResponse
    {
        $jobs = $this->jobRepo->getPending();
        return response()->json(['success' => true, 'data' => $jobs]);
    }

    public function approve(string $id): JsonResponse
    {
        $job = $this->jobRepo->update($id, ['status' => 'approved']);
        $this->notifier->sendJobApproval($job->poster, $job->title);
        return response()->json(['success' => true, 'message' => 'Job approved', 'data' => $job]);
    }

    public function reject(string $id): JsonResponse
    {
        $job = $this->jobRepo->update($id, ['status' => 'rejected']);
        return response()->json(['success' => true, 'message' => 'Job rejected', 'data' => $job]);
    }
}
