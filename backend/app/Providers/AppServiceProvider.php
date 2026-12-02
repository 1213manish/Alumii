<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Repositories\UserRepository;
use App\Repositories\AlumniRepository;
use App\Repositories\JobRepository;
use App\Repositories\EventRepository;
use App\Repositories\DonationRepository;
use App\Services\AuthService;
use App\Services\AlumniService;
use App\Services\JobService;
use App\Services\EventService;
use App\Services\MentorshipService;
use App\Services\MessageService;
use App\Services\NetworkService;
use App\Services\StoryService;
use App\Services\DonationService;
use App\Services\NotificationService;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Repositories
        $this->app->singleton(UserRepository::class);
        $this->app->singleton(AlumniRepository::class);
        $this->app->singleton(JobRepository::class);
        $this->app->singleton(EventRepository::class);
        $this->app->singleton(DonationRepository::class);

        // Services
        $this->app->singleton(NotificationService::class);
        $this->app->singleton(AuthService::class);
        $this->app->singleton(AlumniService::class);
        $this->app->singleton(JobService::class);
        $this->app->singleton(EventService::class);
        $this->app->singleton(MentorshipService::class);
        $this->app->singleton(MessageService::class);
        $this->app->singleton(NetworkService::class);
        $this->app->singleton(StoryService::class);
        $this->app->singleton(DonationService::class);
    }

    public function boot(): void
    {
        //
    }
}
