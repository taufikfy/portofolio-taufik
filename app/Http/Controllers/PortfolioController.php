<?php

namespace App\Http\Controllers;

use App\Data\PortfolioData;
use App\Services\ExperienceStore;
use App\Services\ProjectStore;
use App\Services\SkillStore;
use Illuminate\View\View;

class PortfolioController extends Controller
{
    public function __construct(
        private readonly ProjectStore $projectStore,
        private readonly ExperienceStore $experienceStore,
        private readonly SkillStore $skillStore
    ) {
    }

    public function index(): View
    {
        return view('pages.home', [
            'profile' => config('portfolio'),
            'skills' => $this->skillStore->all(),
            'techStack' => PortfolioData::techStack(),
            'projects' => $this->projectStore->all(),
            'experiences' => $this->experienceStore->all(),
            'faqs' => PortfolioData::faqs(),
        ]);
    }
}
