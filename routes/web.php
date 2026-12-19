<?php

use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\AdminExperienceController;
use App\Http\Controllers\AdminInsightsController;
use App\Http\Controllers\AdminProjectController;
use App\Http\Controllers\AdminSkillController;
use App\Http\Controllers\AskTaufikController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\NeuroVisionController;
use App\Http\Controllers\PortfolioController;
use App\Http\Middleware\EnsurePortfolioAdmin;
use Illuminate\Support\Facades\Route;

Route::get('/', [PortfolioController::class, 'index'])->name('home');
Route::get('/cv', [PortfolioController::class, 'cv'])->name('cv.download');
Route::post('/cv/tailor', [PortfolioController::class, 'tailorCv'])
    ->middleware('throttle:10,5')
    ->name('cv.tailor');
Route::get('/github-contributions', [PortfolioController::class, 'githubContributions'])
    ->middleware('throttle:60,1')
    ->name('github.contributions');
Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:5,10')
    ->name('contact.store');
Route::post('/ask-taufik', [AskTaufikController::class, 'chat'])
    ->middleware('throttle:20,1')
    ->name('ask.taufik');
Route::post('/ask-taufik/speak', [AskTaufikController::class, 'speak'])
    ->middleware('throttle:15,1')
    ->name('ask.taufik.speak');
Route::post('/neurovision/predict', [NeuroVisionController::class, 'predict'])
    ->middleware('throttle:10,1')
    ->name('neurovision.predict');
Route::post('/analytics/event', [AdminInsightsController::class, 'trackEvent'])
    ->middleware('throttle:40,1')
    ->name('analytics.event');

Route::prefix('admin')->name('admin.')->group(function () {
    Route::redirect('/', '/admin/projects')->name('index');
    Route::get('/login', [AdminAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AdminAuthController::class, 'login'])
        ->middleware('throttle:5,1')
        ->name('login.submit');

    Route::middleware(EnsurePortfolioAdmin::class)->group(function () {
        Route::post('/logout', [AdminAuthController::class, 'logout'])->name('logout');

        Route::get('/projects', [AdminProjectController::class, 'index'])->name('projects.index');
        Route::post('/projects', [AdminProjectController::class, 'store'])->name('projects.store');
        Route::put('/projects/{id}', [AdminProjectController::class, 'update'])->name('projects.update');
        Route::delete('/projects/{id}', [AdminProjectController::class, 'destroy'])->name('projects.destroy');
        Route::post('/projects/{id}/move', [AdminProjectController::class, 'move'])->name('projects.move');

        Route::get('/experiences', [AdminExperienceController::class, 'index'])->name('experiences.index');
        Route::post('/experiences', [AdminExperienceController::class, 'store'])->name('experiences.store');
        Route::put('/experiences/{id}', [AdminExperienceController::class, 'update'])->name('experiences.update');
        Route::delete('/experiences/{id}', [AdminExperienceController::class, 'destroy'])->name('experiences.destroy');
        Route::post('/experiences/{id}/move', [AdminExperienceController::class, 'move'])->name('experiences.move');

        Route::get('/skills', [AdminSkillController::class, 'index'])->name('skills.index');
        Route::post('/skills', [AdminSkillController::class, 'store'])->name('skills.store');
        Route::put('/skills/{id}', [AdminSkillController::class, 'update'])->name('skills.update');
        Route::delete('/skills/{id}', [AdminSkillController::class, 'destroy'])->name('skills.destroy');
        Route::post('/skills/{id}/move', [AdminSkillController::class, 'move'])->name('skills.move');

        Route::get('/insights', [AdminInsightsController::class, 'index'])->name('insights.index');
        Route::post('/insights/messages/{id}/toggle-read', [AdminInsightsController::class, 'toggleRead'])->name('insights.messages.toggle');
        Route::delete('/insights/messages/{id}', [AdminInsightsController::class, 'destroyMessage'])->name('insights.messages.destroy');
    });
});
