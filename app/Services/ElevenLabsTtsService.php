<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class ElevenLabsTtsService
{
    private const MAX_CHARS = 320;
    private const DEFAULT_VOICE_ID = 'IKne3meq5aSn9XLyUdCD'; // Charlie (Young Casual Male — matches Puck's youth/tone)
    private const FALLBACK_VOICE_ID = 'TX3LPaxmHKxFdv7VOQHJ'; // Liam (Premade Male Fallback)

    private ?string $lastUsedVoice = null;
    private ?string $lastError = null;
    private ?string $primaryStatus = null;

    public function isConfigured(): bool
    {
        return trim((string) config('portfolio.elevenlabs_api_key', '')) !== '';
    }

    public function lastUsedVoice(): ?string
    {
        return $this->lastUsedVoice;
    }

    public function lastError(): ?string
    {
        return $this->lastError;
    }

    public function primaryStatus(): string
    {
        return $this->primaryStatus ?? 'ok';
    }

    /**
     * Synthesize natural speech via ElevenLabs (returns raw MP3 binary or null to trigger browser fallback).
     */
    public function synthesize(string $rawText): ?string
    {
        $this->lastUsedVoice = null;
        $this->lastError = null;
        $this->primaryStatus = null;

        if (! $this->isConfigured()) {
            return null;
        }

        $text = $this->sanitizeForSpeech($rawText);
        if ($text === '') {
            return null;
        }

        $apiKey = trim((string) config('portfolio.elevenlabs_api_key', ''));
        $primaryVoiceId = trim((string) config('portfolio.elevenlabs_voice_id', self::DEFAULT_VOICE_ID)) ?: self::DEFAULT_VOICE_ID;
        $modelId = trim((string) config('portfolio.elevenlabs_model', 'eleven_flash_v2_5')) ?: 'eleven_flash_v2_5';

        $voicesToTry = array_values(array_unique([$primaryVoiceId, self::FALLBACK_VOICE_ID]));

        foreach ($voicesToTry as $idx => $voiceId) {
            // Cache generated audio by voice + model + text to save monthly credits on repeated questions
            $cacheKey = 'elevenlabs_tts_v4_' . md5("{$voiceId}|{$modelId}|{$text}");
            $cachedBase64 = Cache::get($cacheKey);
            if (is_string($cachedBase64) && $cachedBase64 !== '') {
                $decoded = base64_decode($cachedBase64, true);
                if ($decoded !== false && strlen($decoded) > 256) {
                    $this->lastUsedVoice = $voiceId;

                    return $decoded;
                }
            }

            $endpoint = "https://api.elevenlabs.io/v1/text-to-speech/{$voiceId}?output_format=mp3_44100_64";

            try {
                $response = Http::timeout(8)
                    ->withHeaders([
                        'xi-api-key' => $apiKey,
                        'Accept' => 'audio/mpeg',
                        'Content-Type' => 'application/json',
                    ])
                    ->post($endpoint, [
                        'text' => $text,
                        'model_id' => $modelId,
                        'voice_settings' => [
                            'stability' => 0.45,
                            'similarity_boost' => 0.80,
                            'style' => 0.20,
                            'speed' => 0.94,
                            'use_speaker_boost' => true,
                        ],
                    ]);

                if (! $response->successful()) {
                    $status = $response->status();
                    $body = mb_substr($response->body(), 0, 260);
                    $errCode = (string) ($response->json('detail.status') ?? 'error');
                    $this->lastError = "HTTP {$status}: {$body}";
                    if ($idx === 0) {
                        $this->primaryStatus = "{$status}_{$errCode}";
                    }
                    Log::warning('ElevenLabs TTS request failed', [
                        'voice_id' => $voiceId,
                        'status' => $status,
                        'code' => $errCode,
                        'body' => $body,
                    ]);

                    // Retry with premade fallback voice if voice is restricted/missing (400/402/403/404)
                    if ($idx === 0 && in_array($status, [400, 402, 403, 404], true)) {
                        continue;
                    }

                    return null;
                }

                $audio = $response->body();
                if (strlen($audio) < 256) {
                    continue;
                }

                $this->lastUsedVoice = $voiceId;
                Cache::put($cacheKey, base64_encode($audio), now()->addHours(6));

                return $audio;
            } catch (Throwable $e) {
                $this->lastError = $e->getMessage();
                Log::warning('ElevenLabs TTS exception; falling back', [
                    'voice_id' => $voiceId,
                    'error' => $e->getMessage(),
                ]);

                return null;
            }
        }

        return null;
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
            $text = ($lastPeriod !== false && $lastPeriod > 220)
                ? mb_substr($cut, 0, $lastPeriod + 1)
                : rtrim($cut) . '.';
        }

        return $text;
    }
}
