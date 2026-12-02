<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthService
{
    public function __construct(
        private readonly UserRepository $userRepository,
        private readonly NotificationService $notificationService
    ) {}

    public function register(array $data): array
    {
        $data['password']                  = Hash::make($data['password']);
        $data['role']                      = $data['role'] ?? User::ROLE_ALUMNI;
        $data['status']                    = User::STATUS_PENDING;
        $data['email_verification_token']  = str_pad((string)random_int(100000, 999999), 6, '0', STR_PAD_LEFT);

        $user = $this->userRepository->create($data);

        // Send verification email
        $this->notificationService->sendEmailVerification($user);

        return ['user' => $user->makeHidden(['password'])];
    }

    public function login(array $credentials): array
    {
        $token = JWTAuth::attempt([
            'email'    => $credentials['email'],
            'password' => $credentials['password'],
        ]);

        if (!$token) {
            throw ValidationException::withMessages(['email' => 'Invalid credentials']);
        }

        $user = auth()->user();

        if (!$user->email_verified_at) {
            throw ValidationException::withMessages(['email_unverified' => 'Please verify your email before logging in.']);
        }

        if ($user->status === User::STATUS_SUSPENDED) {
            throw ValidationException::withMessages(['email' => 'Your account has been suspended.']);
        }

        return [
            'access_token' => $token,
            'token_type'   => 'bearer',
            'expires_in'   => config('jwt.ttl') * 60,
            'user'         => $user->load('alumniProfile'),
        ];
    }

    public function logout(): void
    {
        JWTAuth::invalidate(JWTAuth::getToken());
    }

    public function refresh(): string
    {
        return JWTAuth::refresh(JWTAuth::getToken());
    }

    public function forgotPassword(string $email): void
    {
        $user = $this->userRepository->findByEmail($email);
        if ($user) {
            $otp = str_pad((string)random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
            $user->update(['password_reset_token' => $otp, 'password_reset_at' => now()]);
            $this->notificationService->sendPasswordReset($user, $otp);
        }
    }

    public function resetPassword(array $data): void
    {
        $user = $this->userRepository->findByResetToken($data['otp']);
        if (!$user || $user->password_reset_at < now()->subMinutes(15)) {
            throw ValidationException::withMessages(['otp' => 'Invalid or expired OTP']);
        }
        $user->update([
            'password'            => Hash::make($data['password']),
            'password_reset_token' => null,
            'password_reset_at'   => null,
        ]);
    }

    public function verifyEmail(array $data): void
    {
        $user = $this->userRepository->findByEmail($data['email']);
        if (!$user) {
            throw ValidationException::withMessages(['email' => 'User not found.']);
        }

        if ($user->email_verified_at) {
            throw ValidationException::withMessages(['email' => 'Email is already verified.']);
        }

        if ($user->email_verification_token !== $data['otp']) {
            throw ValidationException::withMessages(['otp' => 'Invalid or expired OTP.']);
        }

        $status = $user->role === User::ROLE_ALUMNI ? User::STATUS_PENDING : User::STATUS_ACTIVE;
        $user->update([
            'email_verified_at'        => now(),
            'email_verification_token' => null,
            'status'                   => $status,
        ]);
    }

    public function resendVerification(string $email): void
    {
        $user = $this->userRepository->findByEmail($email);
        if (!$user) {
            throw ValidationException::withMessages(['email' => 'User not found.']);
        }
        if ($user->email_verified_at) {
            throw ValidationException::withMessages(['email' => 'Email is already verified.']);
        }

        $otp = str_pad((string)random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
        $user->update(['email_verification_token' => $otp]);
        $this->notificationService->sendEmailVerification($user);
    }
}
