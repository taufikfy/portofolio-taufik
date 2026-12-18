<?php

namespace App\Providers;

use App\Services\PostgresDatabase;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(PostgresDatabase::class, fn () => new PostgresDatabase());
    }

    public function boot(): void
    {
        View::composer('admin.*', function ($view) {
            $view->with('dbStatus', app(PostgresDatabase::class)->status());
        });
    }
}
