<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\AlumniController;
use App\Http\Controllers\Api\V1\DirectoryController;
use App\Http\Controllers\Api\V1\JobController;
use App\Http\Controllers\Api\V1\EventController;
use App\Http\Controllers\Api\V1\MentorshipController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\DonationController;
use App\Http\Controllers\Api\V1\StoryController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\NetworkController;
use App\Http\Controllers\Api\V1\Admin\AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\AdminUserController;
use App\Http\Controllers\Api\V1\Admin\AdminJobController;
use App\Http\Controllers\Api\V1\Admin\AdminEventController;

/*
|--------------------------------------------------------------------------
| API Routes — v1
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    /*
    |------------------------------------------------------------------
    | Public Authentication Routes
    |------------------------------------------------------------------
    */
    Route::prefix('auth')->group(function () {
        Route::post('register',         [AuthController::class, 'register']);
        Route::post('login',            [AuthController::class, 'login']);
        Route::post('forgot-password',  [AuthController::class, 'forgotPassword']);
        Route::post('reset-password',   [AuthController::class, 'resetPassword']);
        Route::post('verify-email', [AuthController::class, 'verifyEmail']);
        Route::post('resend-verification', [AuthController::class, 'resendVerification']);
    });

    /*
    |------------------------------------------------------------------
    | Authenticated Routes (JWT)
    |------------------------------------------------------------------
    */
    Route::middleware('auth:api')->group(function () {

        // Auth
        Route::prefix('auth')->group(function () {
            Route::post('logout',   [AuthController::class, 'logout']);
            Route::post('refresh',  [AuthController::class, 'refresh']);
            Route::get('me',        [AuthController::class, 'me']);
            Route::put('profile',   [AuthController::class, 'updateProfile']);
        });

        // Alumni Profile
        Route::prefix('alumni')->group(function () {
            Route::get('/',                 [AlumniController::class, 'index']);
            Route::post('profile',          [AlumniController::class, 'createProfile']);
            Route::put('profile',           [AlumniController::class, 'updateProfile']);
            Route::get('{id}',              [AlumniController::class, 'show']);
            Route::post('{id}/connect',     [NetworkController::class, 'sendRequest']);
            Route::put('{id}/connect/accept', [NetworkController::class, 'acceptRequest']);
            Route::delete('{id}/connect',   [NetworkController::class, 'removeConnection']);
            Route::post('upload/avatar',    [AlumniController::class, 'uploadAvatar']);
            Route::post('upload/resume',    [AlumniController::class, 'uploadResume']);
        });

        // Directory
        Route::get('directory',             [DirectoryController::class, 'index']);

        // Jobs
        Route::prefix('jobs')->group(function () {
            Route::get('/',             [JobController::class, 'index']);
            Route::get('locations',     [JobController::class, 'locations']);
            Route::post('/',            [JobController::class, 'store']);
            Route::get('{id}',          [JobController::class, 'show']);
            Route::put('{id}',          [JobController::class, 'update']);
            Route::delete('{id}',       [JobController::class, 'destroy']);
            Route::post('{id}/apply',   [JobController::class, 'apply']);
            Route::post('{id}/save',    [JobController::class, 'save']);
            Route::get('my/applications', [JobController::class, 'myApplications']);
        });

        // Events
        Route::prefix('events')->group(function () {
            Route::get('/',             [EventController::class, 'index']);
            Route::post('/',            [EventController::class, 'store']);
            Route::get('{id}',          [EventController::class, 'show']);
            Route::put('{id}',          [EventController::class, 'update']);
            Route::delete('{id}',       [EventController::class, 'destroy']);
            Route::post('{id}/rsvp',    [EventController::class, 'rsvp']);
            Route::post('{id}/gallery', [EventController::class, 'uploadGallery']);
        });

        // Mentorships
        Route::prefix('mentorships')->group(function () {
            Route::get('/',                 [MentorshipController::class, 'index']);
            Route::get('mentors',           [MentorshipController::class, 'listMentors']);
            Route::post('request',          [MentorshipController::class, 'request']);
            Route::put('{id}/accept',       [MentorshipController::class, 'accept']);
            Route::put('{id}/reject',       [MentorshipController::class, 'reject']);
            Route::post('{id}/session',     [MentorshipController::class, 'addSession']);
            Route::post('{id}/feedback',    [MentorshipController::class, 'submitFeedback']);
        });

        // Messages
        Route::prefix('messages')->group(function () {
            Route::get('conversations',             [MessageController::class, 'conversations']);
            Route::get('conversations/{id}',        [MessageController::class, 'messages']);
            Route::post('/',                        [MessageController::class, 'send']);
            Route::put('{id}/read',                 [MessageController::class, 'markRead']);
        });

        // Donations
        Route::prefix('donations')->group(function () {
            Route::get('campaigns',         [DonationController::class, 'campaigns']);
            Route::get('campaigns/{id}',    [DonationController::class, 'campaign']);
            Route::post('/',                [DonationController::class, 'donate']);
            Route::get('my',                [DonationController::class, 'myDonations']);
            Route::get('{id}/receipt',      [DonationController::class, 'receipt']);
        });

        // Stories / News
        Route::prefix('stories')->group(function () {
            Route::get('/',             [StoryController::class, 'index']);
            Route::post('/',            [StoryController::class, 'store']);
            Route::get('{id}',          [StoryController::class, 'show']);
            Route::put('{id}',          [StoryController::class, 'update']);
            Route::delete('{id}',       [StoryController::class, 'destroy']);
            Route::post('{id}/like',    [StoryController::class, 'like']);
        });

        // Notifications
        Route::prefix('notifications')->group(function () {
            Route::get('/',             [NotificationController::class, 'index']);
            Route::put('{id}/read',     [NotificationController::class, 'markRead']);
            Route::put('read-all',      [NotificationController::class, 'markAllRead']);
            Route::delete('{id}',       [NotificationController::class, 'destroy']);
        });

        /*
        |--------------------------------------------------------------
        | Admin Routes
        |--------------------------------------------------------------
        */
        Route::prefix('admin')->middleware('role:super_admin,university_admin')->group(function () {
            Route::get('dashboard',             [AdminDashboardController::class, 'index']);
            Route::get('analytics',             [AdminDashboardController::class, 'analytics']);

            Route::prefix('users')->group(function () {
                Route::get('/',                 [AdminUserController::class, 'index']);
                Route::post('/',                [AdminUserController::class, 'store']);
                Route::get('{id}',              [AdminUserController::class, 'show']);
                Route::put('{id}',              [AdminUserController::class, 'update']);
                Route::put('{id}/verify',       [AdminUserController::class, 'verify']);
                Route::put('{id}/suspend',      [AdminUserController::class, 'suspend']);
                Route::put('{id}/role',         [AdminUserController::class, 'changeRole']);
                Route::delete('{id}',           [AdminUserController::class, 'destroy']);
            });

            Route::prefix('jobs')->group(function () {
                Route::get('/',                 [AdminJobController::class, 'index']);
                Route::put('{id}/approve',      [AdminJobController::class, 'approve']);
                Route::put('{id}/reject',       [AdminJobController::class, 'reject']);
            });

            Route::prefix('events')->group(function () {
                Route::get('/',                 [AdminEventController::class, 'index']);
                Route::put('{id}/approve',      [AdminEventController::class, 'approve']);
                Route::put('{id}/feature',      [AdminEventController::class, 'feature']);
            });
        });
    });
});
