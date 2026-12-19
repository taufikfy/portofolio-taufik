<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class GeminiTtsService
{
    private const MAX_CHARS = 560;
    private const DEFAULT_MODEL = 'gemini-2.5-flash-preview-tts';
    private const DEFAULT_VOICE = 'Puck';

    private ?string $lastVoice = null;
    private ?string $lastStatus = null;

    public function isConfigured(): bool
    {
        return trim((string) config('portfolio.gemini_api_key', '')) !== '';
    }

    public function lastVoice(): ?string
    {
        return $this->lastVoice;
    }

    public function lastStatus(): string
    {
        return $this->lastStatus ?? 'unconfigured';
    }

    /**
     * Synthesize natural young Indonesian/English male speech via Google Gemini 2.5 Flash TTS.
     * Returns raw WAV binary (audio/wav) or null to allow graceful fallback to ElevenLabs/browser.
     */
    public function synthesize(string $rawText): ?string
    {
        $this->lastVoice = null;
        $this->lastStatus = null;

        if (! $this->isConfigured()) {
            $this->lastStatus = 'unconfigured';

            return null;
        }

        $text = $this->sanitizeForSpeech($rawText);
        if ($text === '') {
            $this->lastStatus = 'empty';

            return null;
        }

        $apiKey = trim((string) config('portfolio.gemini_api_key', ''));
        $model = trim((string) config('portfolio.gemini_tts_model', self::DEFAULT_MODEL)) ?: self::DEFAULT_MODEL;
        $voice = trim((string) config('portfolio.gemini_tts_voice', self::DEFAULT_VOICE)) ?: self::DEFAULT_VOICE;

        $isEnglish = $this->looksEnglish($text);
        $cacheKey = 'gemini_tts_v1_' . md5("{$model}|{$voice}|" . ($isEnglish ? 'en' : 'id') . "|{$text}");

        $cached = Cache::get($cacheKey);
        if (is_string($cached) && $cached !== '') {
            $decoded = base64_decode($cached, true);
            if ($decoded !== false && strlen($decoded) > 512) {
                $this->lastVoice = $voice;
                $this->lastStatus = 'cache_hit';

                return $decoded;
            }
        }

        $prompt = $isEnglish
            ? "Read the following in a warm, chill, relaxed young adult male voice, friendly and conversational:\n\n{$text}"
            : "Bacakan teks berikut dengan logat Bahasa Indonesia asli yang santai, ramah, hangat, dan natural seperti cowok muda usia awal 20-an yang sedang mengobrol ringan:\n\n{$text}";

        $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent";

        try {
            $response = Http::timeout(15)
                ->withHeaders([
                    'x-goog-api-key' => $apiKey,
                    'Content-Type' => 'application/json',
                ])
                ->post($endpoint, [
                    'contents' => [
                        [
                            'parts' => [
                                ['text' => $prompt],
                            ],
                        ],
                    ],
                    'generationConfig' => [
                        'responseModalities' => ['AUDIO'],
                        'speechConfig' => [
                            'voiceConfig' => [
                                'prebuiltVoiceConfig' => [
                                    'voiceName' => $voice,
                                ],
                            ],
                        ],
                    ],
                ]);

            if (! $response->successful()) {
                $status = $response->status();
                $reason = (string) ($response->json('error.status') ?? 'error');
                $this->lastStatus = "{$status}_{$reason}";
                Log::warning('Gemini TTS request failed', [
                    'status' => $status,
                    'reason' => $reason,
                    'body' => mb_substr($response->body(), 0, 260),
                ]);

                return null;
            }

            $inline = $response->json('candidates.0.content.parts.0.inlineData');
            $base64Data = is_array($inline) ? ($inline['data'] ?? null) : null;
            $mimeType = is_array($inline) ? strtolower((string) ($inline['mimeType'] ?? '')) : '';

            if (! is_string($base64Data) || $base64Data === '') {
                $this->lastStatus = 'no_audio_part';

                return null;
            }

            $rawBytes = base64_decode($base64Data, true);
            if ($rawBytes === false || strlen($rawBytes) < 512) {
                $this->lastStatus = 'invalid_audio';

                return null;
            }

            // Gemini TTS returns raw 16-bit LE PCM (audio/L16;codec=pcm;rate=24000). Wrap with standard WAV header.
            $wavBytes = str_contains($mimeType, 'wav')
                ? $rawBytes
                : $this->pcmToWav($rawBytes, $this->extractSampleRate($mimeType));

            $this->lastVoice = $voice;
            $this->lastStatus = 'ok';
            Cache::put($cacheKey, base64_encode($wavBytes), now()->addHours(6));

            return $wavBytes;
        } catch (Throwable $e) {
            $this->lastStatus = 'exception';
            Log::warning('Gemini TTS exception', ['error' => $e->getMessage()]);

            return null;
        }
    }

    private function extractSampleRate(string $mimeType): int
    {
        if (preg_match('/rate=(\d+)/', $mimeType, $m)) {
            $rate = (int) $m[1];
            if ($rate >= 8000 && $rate <= 48000) {
                return $rate;
            }
        }

        return 24000;
    }

    private function pcmToWav(string $pcmData, int $sampleRate = 24000, int $channels = 1, int $bitsPerSample = 16): string
    {
        $dataSize = strlen($pcmData);
        $byteRate = $sampleRate * $channels * ($bitsPerSample / 8);
        $blockAlign = $channels * ($bitsPerSample / 8);
        $chunkSize = 36 + $dataSize;

        $header = pack(
            'A4VA4A4VvvVVvvA4V',
            'RIFF',
            $chunkSize,
            'WAVE',
            'fmt ',
            16,
            1, // PCM format
            $channels,
            $sampleRate,
            (int) $byteRate,
            (int) $blockAlign,
            $bitsPerSample,
            'data',
            $dataSize
        );

        return $header . $pcmData;
    }

    private function looksEnglish(string $text): bool
    {
        $lower = strtolower($text);
        preg_match_all('/\b(yang|dengan|untuk|adalah|saya|kamu|bisa|dari|dan|atau|di|ke|halo|pengalaman|lulusan|proyek|santai)\b/', $lower, $idMatches);
        preg_match_all('/\b(the|with|for|and|is|are|can|from|experience|skills|projects|hello|built|using|software|graduate)\b/', $lower, $enMatches);

        return count($enMatches[0]) > count($idMatches[0]) + 1;
    }

    private function sanitizeForSpeech(string $raw): string
    {
        $text = preg_replace('/```[\s\S]*?```/u', ' ', $raw) ?? $raw;
        $text = preg_replace('/`([^`]+)`/u', '$1', $text) ?? $text;
        $text = preg_replace('/\*\*(.+?)\*\*/u', '$1', $text) ?? $text;
        $text = preg_replace('/\*([^*\n]+?)\*/u', '$1', $text) ?? $text;
        $text = preg_replace('/https?:\/\/\S+/u', '', $text) ?? $text;
        $text = str_replace(['#', '•', '·', '→', '←', '↗', '👋', '🎙️', '✨', '📄', '🚀'], ' ', $text);
        $text = preg_replace('/\s+/u', ' ', $text) ?? $text;
        $text = trim($text);

        if (mb_strlen($text) > self::MAX_CHARS) {
            $cut = mb_substr($text, 0, self::MAX_CHARS);
            $lastPeriod = max(mb_strrpos($cut, '.'), mb_strrpos($cut, '!'), mb_strrpos($cut, '?'));
            $text = ($lastPeriod !== false && $lastPeriod > 200)
                ? mb_substr($cut, 0, $lastPeriod + 1)
                : rtrim($cut) . '.';
        }

        return $text;
    }
}
