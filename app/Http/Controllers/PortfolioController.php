<?php

namespace App\Http\Controllers;

use App\Data\PortfolioData;
use Illuminate\View\View;

class PortfolioController extends Controller
{
    public function index(): View
    {
        return view('pages.home', [
            'profile' => config('portfolio'),
            'skills' => PortfolioData::skills(),
            'projects' => PortfolioData::projects(),
            'experiences' => PortfolioData::experiences(),
            'faqs' => PortfolioData::faqs(),
        ]);
    }
}
