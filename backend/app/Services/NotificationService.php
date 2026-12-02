<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

class NotificationService
{
    public function create(string $userId, string $type, string $title, string $body, array $data = []): Notification
    {
        return Notification::create([
            'user_id' => $userId,
            'type'    => $type,
            'title'   => $title,
            'body'    => $body,
            'data'    => $data,
            'is_read' => false,
        ]);
    }

    public function sendEmailVerification(User $user): void
    {
        Mail::send('emails.verify', ['user' => $user], function ($m) use ($user) {
            $m->to($user->email, $user->name)->subject('Verify Your Email — LPU Alumni Portal');
        });
    }

    public function sendPasswordReset(User $user, string $otp): void
    {
        Mail::send('emails.reset-password', ['user' => $user, 'otp' => $otp], function ($m) use ($user) {
            $m->to($user->email, $user->name)->subject('Reset Your Password — LPU Alumni Portal');
        });
    }

    public function sendConnectionRequest(User $from, User $to): void
    {
        $this->create($to->id, 'connection_request', 'New Connection Request',
            "{$from->name} sent you a connection request.", ['from_user_id' => $from->id]);
    }

    public function sendJobApproval(User $user, string $jobTitle): void
    {
        $this->create($user->id, 'job_approved', 'Job Posting Approved',
            "Your job posting '{$jobTitle}' has been approved.", []);
        Mail::send('emails.job-approved', ['user' => $user, 'job' => $jobTitle], function ($m) use ($user) {
            $m->to($user->email)->subject("Job Posting Approved: {$jobTitle}");
        });
    }

    public function sendAlumniApproval(User $user): void
    {
        $this->create($user->id, 'account_approved', 'Account Approved',
            'Your alumni account has been approved. Welcome to LPU Alumni Portal!', []);
        Mail::send('emails.account-approved', ['user' => $user], function ($m) use ($user) {
            $m->to($user->email)->subject('Welcome to LPU Alumni Portal!');
        });
    }

    public function markRead(string $id, string $userId): void
    {
        Notification::where('_id', $id)->where('user_id', $userId)->update(['is_read' => true]);
    }

    public function markAllRead(string $userId): void
    {
        Notification::where('user_id', $userId)->update(['is_read' => true]);
    }

    public function getUserNotifications(string $userId, int $perPage = 20)
    {
        return Notification::where('user_id', $userId)->latest()->paginate($perPage);
    }
}
