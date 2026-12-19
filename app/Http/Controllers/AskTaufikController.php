<?php

namespace App\Http\Controllers;

use App\Services\AnalyticsService;
use App\Services\AskTaufikAiService;
use App\Services\ElevenLabsTtsService;
use App\Services\GeminiTtsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AskTaufikController extends Controller
{
    public function __construct(
        private readonly AskTaufikAiService $aiService,
        private readonly GeminiTtsService $geminiTts,
        private readonly ElevenLabsTtsService $elevenLabsTts,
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

    public function speak(Request $request): Response|JsonResponse
    {
        $validated = $request->validate([
            'text' => ['required', 'string', 'min:1', 'max:1500'],
        ]);

        $text = (string) $validated['text'];

        // 1. Primary: Google Gemini 2.5 Flash TTS (native young Indonesian male accent, free tier)
        $geminiWav = $this->geminiTts->synthesize($text);
        if ($geminiWav !== null) {
            return response($geminiWav, 200, [
                'Content-Type' => 'audio/wav',
                'Cache-Control' => 'private, max-age=1800',
                'X-TTS-Provider' => 'gemini',
                'X-TTS-Voice' => (string) ($this->geminiTts->lastVoice() ?? 'Puck'),
            ]);
        }

        // 2. Secondary fallback: ElevenLabs Neural TTS
        $audio = $this->elevenLabsTts->synthesize($text);
        if ($audio !== null) {
            return response($audio, 200, [
                'Content-Type' => 'audio/mpeg',
                'Cache-Control' => 'private, max-age=1800',
                'X-TTS-Provider' => 'elevenlabs',
                'X-TTS-Voice' => (string) ($this->elevenLabsTts->lastUsedVoice() ?? 'default'),
                'X-TTS-Gemini' => $this->geminiTts->lastStatus(),
            ]);
        }

        return response()->json([
            'fallback' => true,
            'gemini_status' => $this->geminiTts->lastStatus(),
        ], 200);
    }
}
