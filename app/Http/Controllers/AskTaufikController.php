<?php

namespace App\Http\Controllers;

use App\Services\AnalyticsService;
use App\Services\AskTaufikAiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AskTaufikController extends Controller
{
    public function __construct(
        private readonly AskTaufikAiService $aiService,
        private readonly AnalyticsService $analytics
    ) {
    }

    public function chat(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'min:1', 'max:3000'],
            'mode' => ['nullable', 'in:ask,recruiter'],
            'history' => ['nullable', 'array', 'max:12'],
            'history.*.role' => ['required_with:history', 'in:user,assistant'],
            'history.*.content' => ['required_with:history', 'string', 'max:1500'],
        ]);

        $mode = $validated['mode'] ?? 'ask';
        $message = trim($validated['message']);
        $history = $validated['history'] ?? [];

        $this->analytics->record('ask_taufik', $mode, mb_substr($message, 0, 180), $request);

        $result = $mode === 'recruiter'
            ? $this->aiService->analyzeRecruiterJd($message)
            : $this->aiService->ask($message, $history);

        if ($result === null) {
            return response()->json([
                'fallback' => true,
                'powered_by' => 'local',
            ]);
        }

        return response()->json($result);
    }
}
