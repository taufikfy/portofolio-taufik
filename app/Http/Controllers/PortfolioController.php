<?php

namespace App\Http\Controllers;

use App\Data\PortfolioData;
use App\Services\ExperienceStore;
use App\Services\GitHubContributionsService;
use App\Services\ProjectStore;
use App\Services\SkillStore;
use Illuminate\Support\Facades\File;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PortfolioController extends Controller
{
    public function __construct(
        private readonly ProjectStore $projectStore,
        private readonly ExperienceStore $experienceStore,
        private readonly SkillStore $skillStore,
        private readonly GitHubContributionsService $githubContributions
    ) {
    }

    public function index(): View
    {
        $profile = config('portfolio');

        return view('pages.home', [
            'profile' => $profile,
            'skills' => $this->skillStore->all(),
            'techStack' => PortfolioData::techStack(),
            'githubContributions' => $this->githubContributions->fetch((string) ($profile['github_username'] ?? 'taufikfy')),
            'projects' => $this->projectStore->all(),
            'experiences' => $this->experienceStore->all(),
            'faqs' => PortfolioData::faqs(),
        ]);
    }

    public function cv(): BinaryFileResponse|View
    {
        $cvDir = public_path('cv');
        if (File::isDirectory($cvDir)) {
            $pdfs = File::glob($cvDir . DIRECTORY_SEPARATOR . '*.pdf');
            if (! empty($pdfs)) {
                return response()->download($pdfs[0]);
            }
        }

        return view('pages.cv', [
            'profile' => config('portfolio'),
            'skills' => $this->skillStore->all(),
            'projects' => $this->projectStore->all(),
            'experiences' => $this->experienceStore->all(),
        ]);
    }
}
