<?php

namespace App\Providers;

use App\Services\CloudImageUploader;
use App\Services\ContactMessageStore;
use App\Services\DocumentRepository;
use App\Services\PostgresDatabase;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(PostgresDatabase::class, fn () => new PostgresDatabase());
        $this->app->singleton(DocumentRepository::class);
        $this->app->singleton(ContactMessageStore::class);
    }

    public function boot(): void
    {
        if (
            (bool) env('FORCE_HTTPS', false) ||
            (bool) env('VERCEL', false) ||
            ($this->app->isProduction() && str_starts_with((string) config('app.url'), 'https://'))
        ) {
            URL::forceScheme('https');
        }

        View::composer('admin.partials.topbar', function ($view) {
            $view->with('dbStatus', app(PostgresDatabase::class)->status());
            $view->with('cloudStatus', app(CloudImageUploader::class)->status());
            $view->with('unreadMessagesCount', app(ContactMessageStore::class)->unreadCount());
        });
    }
}
