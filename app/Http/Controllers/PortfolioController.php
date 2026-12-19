<?php

namespace App\Http\Controllers;

use App\Data\PortfolioData;
use App\Services\AnalyticsService;
use App\Services\AskTaufikAiService;
use App\Services\DocumentRepository;
use App\Services\ExperienceStore;
use App\Services\GitHubContributionsService;
use App\Services\ProjectStore;
use App\Services\SkillStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PortfolioController extends Controller
{
    public function __construct(
        private readonly DocumentRepository $repository,
        private readonly ProjectStore $projectStore,
        private readonly ExperienceStore $experienceStore,
        private readonly SkillStore $skillStore,
        private readonly GitHubContributionsService $githubContributions,
        private readonly AskTaufikAiService $aiService,
        private readonly AnalyticsService $analytics
    ) {
    }

    public function index(Request $request): View
    {
        $profile = config('portfolio');

        $this->repository->warmCollections([
            'projects' => $this->projectStore->warmSpec(),
            'experiences' => $this->experienceStore->warmSpec(),
            'skills' => $this->skillStore->warmSpec(),
        ]);

        return view('pages.home', [
            'profile' => $profile,
            'skills' => $this->skillStore->all(),
            'techStack' => PortfolioData::techStack(),
            'githubContributions' => $this->githubContributions->cachedOrPlaceholder((string) ($profile['github_username'] ?? 'taufikfy')),
            'projects' => $this->projectStore->all(),
            'experiences' => $this->experienceStore->all(),
            'faqs' => PortfolioData::faqs(),
        ]);
    }

    public function githubContributions(): JsonResponse
    {
        $username = (string) (config('portfolio.github_username') ?: 'taufikfy');
        $data = $this->githubContributions->fetch($username);

        return response()
            ->json($data)
            ->header('Cache-Control', 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600');
    }

    public function cv(Request $request): BinaryFileResponse|View
    {
        $cvDir = public_path('cv');
        if (File::isDirectory($cvDir)) {
            $pdfs = File::glob($cvDir . DIRECTORY_SEPARATOR . '*.pdf');
            if (! empty($pdfs)) {
                return response()->download($pdfs[0]);
            }
        }

        $this->repository->warmCollections([
            'projects' => $this->projectStore->warmSpec(),
            'experiences' => $this->experienceStore->warmSpec(),
            'skills' => $this->skillStore->warmSpec(),
        ]);

        return view('pages.cv', [
            'profile' => config('portfolio'),
            'skills' => $this->skillStore->all(),
            'projects' => $this->projectStore->all(),
            'experiences' => $this->experienceStore->all(),
        ]);
    }

    public function tailorCv(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'target_role' => ['nullable', 'string', 'max:120'],
            'job_description' => ['nullable', 'string', 'max:3500'],
            'language' => ['nullable', 'in:en,id'],
        ]);

        $targetRole = trim((string) ($validated['target_role'] ?? ''));
        $jobDescription = trim((string) ($validated['job_description'] ?? ''));
        $language = (string) ($validated['language'] ?? 'en');

        if (mb_strlen($targetRole) < 2 && mb_strlen($jobDescription) < 10) {
            return response()->json([
                'message' => 'Masukkan Target Role atau Job Description terlebih dahulu.',
            ], 422);
        }

        $this->repository->warmCollections([
            'projects' => $this->projectStore->warmSpec(),
            'experiences' => $this->experienceStore->warmSpec(),
            'skills' => $this->skillStore->warmSpec(),
        ]);

        $result = $this->aiService->tailorCv($targetRole, $jobDescription, $language);
        $this->analytics->record('ask_taufik', 'cv_tailor', mb_substr($targetRole ?: $jobDescription, 0, 180), $request);

        return response()->json($result);
    }
}
