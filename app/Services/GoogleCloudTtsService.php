<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class GoogleCloudTtsService
{
    private const ENDPOINT = 'https://texttospeech.googleapis.com/v1/text:synthesize';
    private const MAX_CHARS = 500;
    private const DEFAULT_ID_VOICE = 'id-ID-Chirp3-HD-Puck';
    private const FALLBACK_ID_VOICE = 'id-ID-Wavenet-B';
    private const DEFAULT_EN_VOICE = 'en-US-Chirp3-HD-Puck';
    private const FALLBACK_EN_VOICE = 'en-US-Wavenet-D';

    private ?string $lastVoice = null;
    private ?string $lastStatus = null;

    public function isConfigured(): bool
    {
        return trim((string) config('portfolio.google_cloud_tts_api_key', '')) !== '';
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
     * Synthesize fast, consistent native Indonesian/English male speech via Google Cloud TTS (MP3).
     * Free tier: 1M chars/mo for Chirp3-HD, 4M chars/mo for WaveNet.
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

        $apiKey = trim((string) config('portfolio.google_cloud_tts_api_key', ''));
        $isEnglish = $this->looksEnglish($text);

        $configuredVoice = trim((string) config('portfolio.google_cloud_tts_voice', self::DEFAULT_ID_VOICE)) ?: self::DEFAULT_ID_VOICE;

        if ($isEnglish) {
            // If user picked a Chirp3-HD voice like id-ID-Chirp3-HD-Puck, map to en-US equivalent for English replies
            $primaryVoice = str_starts_with($configuredVoice, 'id-ID-Chirp3-HD-')
                ? 'en-US-' . substr($configuredVoice, strlen('id-ID-'))
                : (str_starts_with($configuredVoice, 'en-') ? $configuredVoice : self::DEFAULT_EN_VOICE);
            $fallbackVoice = self::FALLBACK_EN_VOICE;
            $langCode = 'en-US';
        } else {
            $primaryVoice = str_starts_with($configuredVoice, 'id-ID-') ? $configuredVoice : self::DEFAULT_ID_VOICE;
            $fallbackVoice = self::FALLBACK_ID_VOICE;
            $langCode = 'id-ID';
        }

        $voicesToTry = array_values(array_unique([$primaryVoice, $fallbackVoice]));

        foreach ($voicesToTry as $idx => $voiceName) {
            $cacheKey = 'gcloud_tts_v1_' . md5("{$langCode}|{$voiceName}|{$text}");
            $cached = Cache::get($cacheKey);
            if (is_string($cached) && $cached !== '') {
                $decoded = base64_decode($cached, true);
                if ($decoded !== false && strlen($decoded) > 256) {
                    $this->lastVoice = $voiceName;
                    $this->lastStatus = 'cache_hit';

                    return $decoded;
                }
            }

            $isChirp = str_contains($voiceName, 'Chirp');
            $audioConfig = [
                'audioEncoding' => 'MP3',
            ];

            // WaveNet/Standard support pitch & speakingRate tuning; Chirp3-HD uses native ultra-natural prosody
            if (! $isChirp) {
                $audioConfig['speakingRate'] = 0.96;
                $audioConfig['pitch'] = 1.2;
            }

            try {
                $response = Http::timeout(10)
                    ->withHeaders([
                        'X-Goog-Api-Key' => $apiKey,
                        'Content-Type' => 'application/json',
                    ])
                    ->post(self::ENDPOINT, [
                        'input' => ['text' => $text],
                        'voice' => [
                            'languageCode' => $langCode,
                            'name' => $voiceName,
                        ],
                        'audioConfig' => $audioConfig,
                    ]);

                if (! $response->successful()) {
                    $status = $response->status();
                    $reason = (string) ($response->json('error.status') ?? 'error');
                    $this->lastStatus = "{$status}_{$reason}";
                    Log::warning('Google Cloud TTS request failed', [
                        'voice' => $voiceName,
                        'status' => $status,
                        'reason' => $reason,
                        'body' => mb_substr($response->body(), 0, 260),
                    ]);

                    // If Chirp3-HD fails (400/404/429), retry automatically with WaveNet-B
                    if ($idx === 0 && in_array($status, [400, 404, 429], true)) {
                        continue;
                    }

                    return null;
                }

                $audioBase64 = $response->json('audioContent');
                if (! is_string($audioBase64) || $audioBase64 === '') {
                    $this->lastStatus = 'no_audio';
                    continue;
                }

                $mp3 = base64_decode($audioBase64, true);
                if ($mp3 === false || strlen($mp3) < 256) {
                    $this->lastStatus = 'invalid_audio';
                    continue;
                }

                $this->lastVoice = $voiceName;
                $this->lastStatus = 'ok';
                Cache::put($cacheKey, $audioBase64, now()->addHours(12));

                return $mp3;
            } catch (Throwable $e) {
                $this->lastStatus = 'exception';
                Log::warning('Google Cloud TTS exception', [
                    'voice' => $voiceName,
                    'error' => $e->getMessage(),
                ]);

                return null;
            }
        }

        return null;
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
            $text = ($lastPeriod !== false && $lastPeriod > 180)
                ? mb_substr($cut, 0, $lastPeriod + 1)
                : rtrim($cut) . '.';
        }

        return $text;
    }
}
