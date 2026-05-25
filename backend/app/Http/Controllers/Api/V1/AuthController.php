<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\AuthService;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(name="Authentication", description="User authentication endpoints")
 */
class AuthController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    /**
     * @OA\Post(
     *   path="/api/v1/auth/register",
     *   tags={"Authentication"},
     *   summary="Register a new user",
     *   @OA\RequestBody(required=true, @OA\JsonContent(ref="#/components/schemas/RegisterRequest")),
     *   @OA\Response(response=201, description="Registration successful"),
     *   @OA\Response(response=422, description="Validation error")
     * )
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $result = $this->authService->register($request->validated());
        return response()->json([
            'success' => true,
            'message' => 'Registration successful. Please verify your email.',
            'data'    => $result,
        ], 201);
    }

    /**
     * @OA\Post(path="/api/v1/auth/login", tags={"Authentication"}, summary="Login user")
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $result = $this->authService->login($request->validated());
        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data'    => $result,
        ]);
    }

    public function logout(): JsonResponse
    {
        $this->authService->logout();
        return response()->json(['success' => true, 'message' => 'Logged out successfully']);
    }

    public function refresh(): JsonResponse
    {
        $token = $this->authService->refresh();
        return response()->json(['success' => true, 'data' => ['token' => $token]]);
    }

    public function me(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => auth()->user()->load('alumniProfile'),
        ]);
    }

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $this->authService->forgotPassword($request->email);
        return response()->json(['success' => true, 'message' => 'Password reset email sent']);
    }

    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $this->authService->resetPassword($request->validated());
        return response()->json(['success' => true, 'message' => 'Password reset successful']);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = auth()->user();

        $request->validate([
            'name'             => 'sometimes|required|string|max:100',
            'email'            => 'sometimes|required|email|unique:users,email,' . $user->id . ',_id',
            'phone'            => 'nullable|string|max:20',
            'password'         => 'nullable|string|min:6|confirmed',
            'current_password' => 'required_with:password|string',
        ]);

        $data = $request->only(['name', 'email', 'phone']);

        if ($request->filled('password')) {
            if (!\Illuminate\Support\Facades\Hash::check($request->current_password, $user->password)) {
                return response()->json(['success' => false, 'message' => 'Current password does not match'], 422);
            }
            $data['password'] = \Illuminate\Support\Facades\Hash::make($request->password);
        }

        $user->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Account details updated successfully',
            'data'    => $user->fresh()->load('alumniProfile'),
        ]);
    }

    public function verifyEmail(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
            'otp'   => 'required|string|size:6',
        ]);

        $this->authService->verifyEmail($request->only(['email', 'otp']));
        return response()->json(['success' => true, 'message' => 'Email verified successfully!']);
    }

    public function resendVerification(Request $request): JsonResponse
    {
        $request->validate(['email' => 'required|email']);
        $this->authService->resendVerification($request->email);
        return response()->json(['success' => true, 'message' => 'Verification email resent successfully!']);
    }
}
