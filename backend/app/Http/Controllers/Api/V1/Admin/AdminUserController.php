<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Repositories\UserRepository;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminUserController extends Controller
{
    public function __construct(
        private readonly UserRepository     $userRepo,
        private readonly NotificationService $notificationService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $users = $this->userRepo->paginate($request->all(), 25);
        return response()->json(['success' => true, 'data' => $users]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name'     => 'required|string|max:100',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role'     => 'required|in:super_admin,university_admin,alumni,student,recruiter',
            'status'   => 'required|in:active,pending,suspended',
        ]);

        $data = $request->all();
        $data['password'] = \Illuminate\Support\Facades\Hash::make($data['password']);
        if ($data['status'] === 'active') {
            $data['email_verified_at'] = now()->toDateTimeString();
        }

        $user = $this->userRepo->create($data);

        return response()->json([
            'success' => true,
            'message' => 'User created successfully',
            'data'    => $user,
        ], 201);
    }

    public function show(string $id): JsonResponse
    {
        $user = $this->userRepo->findById($id);
        return response()->json(['success' => true, 'data' => $user?->load('alumniProfile')]);
    }

    public function verify(string $id): JsonResponse
    {
        $user = $this->userRepo->update($id, [
            'status' => 'active',
            'email_verified_at' => now(),
            'email_verification_token' => null,
        ]);
        $this->notificationService->sendAlumniApproval($user);
        return response()->json(['success' => true, 'message' => 'User approved', 'data' => $user]);
    }

    public function suspend(string $id): JsonResponse
    {
        $user = $this->userRepo->update($id, ['status' => 'suspended']);
        return response()->json(['success' => true, 'message' => 'User suspended', 'data' => $user]);
    }

    public function changeRole(Request $request, string $id): JsonResponse
    {
        $request->validate(['role' => 'required|in:super_admin,university_admin,alumni,student,recruiter']);
        $user = $this->userRepo->update($id, ['role' => $request->role]);
        return response()->json(['success' => true, 'message' => 'Role updated', 'data' => $user]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $targetUser = $this->userRepo->findById($id);
        if (!$targetUser) {
            return response()->json(['success' => false, 'message' => 'User not found'], 404);
        }

        $authUser = auth()->user();

        // 1. Super admins cannot change other super admins' details
        if ($targetUser->role === 'super_admin' && $targetUser->id !== $authUser->id) {
            return response()->json(['success' => false, 'message' => 'Super admins cannot change other super admins\' details'], 403);
        }

        // 2. Admins (university_admin) cannot change other admins' or super admins' details
        if ($targetUser->role === 'university_admin' || $targetUser->role === 'super_admin') {
            if ($authUser->role !== 'super_admin' && $targetUser->id !== $authUser->id) {
                return response()->json(['success' => false, 'message' => 'Admins cannot change other admins\' or super admins\' details'], 403);
            }
        }

        $request->validate([
            'name'     => 'sometimes|required|string|max:100',
            'email'    => 'sometimes|required|email|unique:users,email,' . $id . ',_id',
            'password' => 'nullable|string|min:6',
            'role'     => 'sometimes|required|in:super_admin,university_admin,alumni,student,recruiter',
            'status'   => 'sometimes|required|in:active,pending,suspended',
        ]);

        $data = $request->only(['name', 'email', 'role', 'status']);
        
        if ($request->filled('password')) {
            $data['password'] = \Illuminate\Support\Facades\Hash::make($request->password);
        }

        // Prevent role escalation if editing user role to super_admin and auth user is not super_admin
        if ($request->has('role') && $request->role === 'super_admin' && $authUser->role !== 'super_admin') {
            return response()->json(['success' => false, 'message' => 'Only super admins can assign the super admin role'], 403);
        }

        $user = $this->userRepo->update($id, $data);

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully',
            'data'    => $user,
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $this->userRepo->delete($id);
        return response()->json(['success' => true, 'message' => 'User deleted']);
    }
}
