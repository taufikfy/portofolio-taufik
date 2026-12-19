<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class ElevenLabsTtsService
{
    private const MAX_CHARS = 600;

    public function isConfigured(): bool
    {
        return trim((string) config('portfolio.elevenlabs_api_key', '')) !== '';
    }

    /**
     * Synthesize natural speech via ElevenLabs (returns raw MP3 binary or null to trigger browser fallback).
     */
    public function synthesize(string $rawText): ?string
    {
        if (! $this->isConfigured()) {
            return null;
        }

        $text = $this->sanitizeForSpeech($rawText);
        if ($text === '') {
            return null;
        }

        $apiKey = trim((string) config('portfolio.elevenlabs_api_key', ''));
        $voiceId = trim((string) config('portfolio.elevenlabs_voice_id', 'iP95p4xoKVk53GoZ742B')) ?: 'iP95p4xoKVk53GoZ742B';
        $modelId = trim((string) config('portfolio.elevenlabs_model', 'eleven_flash_v2_5')) ?: 'eleven_flash_v2_5';

        // Cache generated audio by voice + model + text to save monthly credits on repeated questions
        $cacheKey = 'elevenlabs_tts_v1_' . md5("{$voiceId}|{$modelId}|{$text}");
        $cachedBase64 = Cache::get($cacheKey);
        if (is_string($cachedBase64) && $cachedBase64 !== '') {
            $decoded = base64_decode($cachedBase64, true);
            if ($decoded !== false && strlen($decoded) > 256) {
                return $decoded;
            }
        }

        $endpoint = "https://api.elevenlabs.io/v1/text-to-speech/{$voiceId}?output_format=mp3_44100_64";

        try {
            $response = Http::timeout(12)
                ->withHeaders([
                    'xi-api-key' => $apiKey,
                    'Accept' => 'audio/mpeg',
                    'Content-Type' => 'application/json',
                ])
                ->post($endpoint, [
                    'text' => $text,
                    'model_id' => $modelId,
                    'voice_settings' => [
                        'stability' => 0.48,
                        'similarity_boost' => 0.78,
                        'style' => 0.12,
                        'use_speaker_boost' => true,
                    ],
                ]);

            if (! $response->successful()) {
                Log::warning('ElevenLabs TTS failed; falling back to browser speech', [
                    'status' => $response->status(),
                    'body' => mb_substr($response->body(), 0, 260),
                ]);

                return null;
            }

            $audio = $response->body();
            if (strlen($audio) < 256) {
                return null;
            }

            // Cache for 6 hours in container /tmp storage
            Cache::put($cacheKey, base64_encode($audio), now()->addHours(6));

            return $audio;
        } catch (Throwable $e) {
            Log::warning('ElevenLabs TTS exception; falling back to browser speech', [
                'error' => $e->getMessage(),
            ]);

            return null;
        }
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
