<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class CloudImageUploader
{
    public function isConfigured(): bool
    {
        $creds = $this->credentials();

        return $creds['cloud_name'] !== ''
            && $creds['api_key'] !== ''
            && $creds['api_secret'] !== '';
    }

    /**
     * Convert an uploaded image into a compact compressed Data URI (WebP/JPEG via GD)
     * so uploads still work permanently on read-only serverless filesystems (e.g. Vercel)
     * even when Cloudinary is not configured.
     */
    public function encodeAsDataUri(UploadedFile $file, int $maxWidth = 1000, int $quality = 80): string
    {
        $realPath = $file->getRealPath();
        $raw = ($realPath && is_readable($realPath)) ? (string) file_get_contents($realPath) : '';
        $mime = strtolower((string) ($file->getMimeType() ?: 'image/jpeg'));

        if ($raw === '') {
            throw new \RuntimeException('File gambar tidak terbaca. Silakan coba upload ulang.');
        }

        if (function_exists('imagecreatefromstring') && function_exists('imagejpeg')) {
            $src = @imagecreatefromstring($raw);
            if ($src !== false) {
                $origW = imagesx($src);
                $origH = imagesy($src);
                $targetW = $origW;
                $targetH = $origH;

                if ($origW > $maxWidth && $origW > 0) {
                    $targetW = $maxWidth;
                    $targetH = max(1, (int) round($origH * ($maxWidth / $origW)));
                }

                $dst = imagecreatetruecolor($targetW, $targetH);
                if ($dst !== false) {
                    // Preserve transparency for PNG/WebP logos or fill white for JPEG
                    $useWebp = function_exists('imagewebp');
                    if ($useWebp) {
                        imagealphablending($dst, false);
                        imagesavealpha($dst, true);
                        $transparent = imagecolorallocatealpha($dst, 255, 255, 255, 127);
                        imagefilledrectangle($dst, 0, 0, $targetW, $targetH, $transparent);
                    } else {
                        $white = imagecolorallocate($dst, 255, 255, 255);
                        imagefilledrectangle($dst, 0, 0, $targetW, $targetH, $white);
                    }

                    imagecopyresampled($dst, $src, 0, 0, 0, 0, $targetW, $targetH, $origW, $origH);

                    ob_start();
                    if ($useWebp) {
                        imagewebp($dst, null, $quality);
                        $outMime = 'image/webp';
                    } else {
                        imagejpeg($dst, null, $quality);
                        $outMime = 'image/jpeg';
                    }
                    $encoded = (string) ob_get_clean();

                    imagedestroy($dst);
                    imagedestroy($src);

                    if ($encoded !== '') {
                        return 'data:' . $outMime . ';base64,' . base64_encode($encoded);
                    }
                } else {
                    imagedestroy($src);
                }
            }
        }

        // Fallback if GD is unavailable: keep original bytes if reasonably sized
        if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            $mime = 'image/jpeg';
        }

        return 'data:' . $mime . ';base64,' . base64_encode($raw);
    }

    public function status(): array
    {
        if ($this->isConfigured()) {
            $creds = $this->credentials();

            return [
                'enabled' => true,
                'provider' => 'cloudinary',
                'message' => "Cloudinary Ready ({$creds['cloud_name']})",
            ];
        }

        if ((bool) env('VERCEL', false)) {
            return [
                'enabled' => true,
                'provider' => 'database',
                'message' => 'Upload gambar permanen via PostgreSQL (kompres otomatis)',
            ];
        }

        return [
            'enabled' => false,
            'provider' => 'local',
            'message' => 'Upload gambar memakai disk lokal (isi CLOUDINARY_URL untuk CDN)',
        ];
    }

    /**
     * Upload an image to Cloudinary and return its permanent HTTPS secure_url,
     * or null if Cloudinary is not configured / fails.
     */
    public function upload(UploadedFile $file, string $folder, string $publicIdPrefix): ?string
    {
        if (! $this->isConfigured()) {
            return null;
        }

        $creds = $this->credentials();
        $timestamp = time();
        $cleanFolder = 'taufik-portfolio/' . trim($folder, '/');
        $publicId = preg_replace('/[^a-z0-9_-]+/i', '-', strtolower($publicIdPrefix))
            . '-' . $timestamp . '-' . substr(bin2hex(random_bytes(3)), 0, 5);

        // Cloudinary signature: parameters sorted alphabetically joined with '&' + api_secret
        $paramsToSign = [
            'folder' => $cleanFolder,
            'public_id' => $publicId,
            'timestamp' => (string) $timestamp,
        ];
        ksort($paramsToSign);
        $signString = collect($paramsToSign)
            ->map(fn ($v, $k) => "{$k}={$v}")
            ->implode('&') . $creds['api_secret'];
        $signature = sha1($signString);

        $endpoint = "https://api.cloudinary.com/v1_1/{$creds['cloud_name']}/image/upload";

        try {
            $response = Http::timeout(25)
                ->acceptJson()
                ->attach(
                    'file',
                    file_get_contents($file->getRealPath()),
                    $file->getClientOriginalName() ?: 'upload.png'
                )
                ->post($endpoint, [
                    'api_key' => $creds['api_key'],
                    'timestamp' => (string) $timestamp,
                    'folder' => $cleanFolder,
                    'public_id' => $publicId,
                    'signature' => $signature,
                ]);

            if (! $response->successful()) {
                Log::warning('Cloudinary upload failed', [
                    'status' => $response->status(),
                    'body' => mb_substr($response->body(), 0, 300),
                ]);

                return null;
            }

            $secureUrl = (string) $response->json('secure_url', '');
            if ($secureUrl === '') {
                return null;
            }

            // Inject automatic WebP/quality optimization into delivery URL
            return str_replace('/image/upload/', '/image/upload/f_auto,q_auto/', $secureUrl);
        } catch (Throwable $e) {
            Log::warning('Cloudinary upload exception', ['error' => $e->getMessage()]);

            return null;
        }
    }

    /**
     * Delete a previously uploaded Cloudinary asset when removed/replaced in Admin Studio.
     */
    public function deleteIfCloudUrl(string $url): void
    {
        if (! $this->isConfigured() || ! str_contains($url, 'res.cloudinary.com/')) {
            return;
        }

        // Extract public_id from .../image/upload/(optional transforms/)(v12345/)<public_id>.<ext>
        if (! preg_match('#/image/upload/(?:[^/]+/)*v\d+/(.+)\.[a-z0-9]+$#i', $url, $matches)) {
            return;
        }

        $publicId = $matches[1];
        $creds = $this->credentials();
        $timestamp = time();
        $signature = sha1("public_id={$publicId}&timestamp={$timestamp}{$creds['api_secret']}");

        try {
            Http::timeout(10)
                ->asForm()
                ->post("https://api.cloudinary.com/v1_1/{$creds['cloud_name']}/image/destroy", [
                    'public_id' => $publicId,
                    'api_key' => $creds['api_key'],
                    'timestamp' => (string) $timestamp,
                    'signature' => $signature,
                ]);
        } catch (Throwable $e) {
            Log::warning('Cloudinary destroy exception', ['error' => $e->getMessage()]);
        }
    }

    private function credentials(): array
    {
        $url = trim((string) config('portfolio.cloudinary_url', ''));
        if ($url !== '' && str_starts_with($url, 'cloudinary://')) {
            $parsed = parse_url($url);
            if (is_array($parsed) && ! empty($parsed['host']) && ! empty($parsed['user']) && ! empty($parsed['pass'])) {
                return [
                    'cloud_name' => (string) $parsed['host'],
                    'api_key' => urldecode((string) $parsed['user']),
                    'api_secret' => urldecode((string) $parsed['pass']),
                ];
            }
        }

        return [
            'cloud_name' => trim((string) config('portfolio.cloudinary_cloud_name', '')),
            'api_key' => trim((string) config('portfolio.cloudinary_api_key', '')),
            'api_secret' => trim((string) config('portfolio.cloudinary_api_secret', '')),
        ];
    }
}
