<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class NeuroVisionController extends Controller
{
    public function predict(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $baseUrl = rtrim((string) config('portfolio.neurovision_api_url', ''), '/');
        if ($baseUrl === '') {
            return response()->json([
                'message' => 'Live inference server belum terhubung. Gunakan 4 sampel MRI asli di atas atau set NEUROVISION_API_URL di environment.',
            ], 503);
        }

        $file = $request->file('image');

        try {
            $response = Http::timeout(45)
                ->acceptJson()
                ->attach(
                    'file',
                    file_get_contents($file->getRealPath()),
                    $file->getClientOriginalName() ?: 'mri.png'
                )
                ->post("{$baseUrl}/predict");

            if (! $response->successful()) {
                Log::warning('NeuroVision inference API error', [
                    'status' => $response->status(),
                    'body' => mb_substr($response->body(), 0, 300),
                ]);

                $detail = $response->json('detail');

                return response()->json([
                    'message' => is_string($detail) && $detail !== ''
                        ? $detail
                        : 'Server inferensi sedang warming up atau sibuk. Coba ulangi beberapa detik lagi.',
                ], 502);
            }

            $data = $response->json();
            if (! is_array($data) || empty($data['prediction']) || empty($data['mri_base64'])) {
                return response()->json([
                    'message' => 'Respons model tidak valid. Silakan coba lagi.',
                ], 502);
            }

            return response()->json($data);
        } catch (Throwable $e) {
            Log::warning('NeuroVision inference API exception', ['error' => $e->getMessage()]);

            return response()->json([
                'message' => 'Tidak dapat menghubungi server model (mungkin sedang cold start di Hugging Face Spaces). Tunggu 15–30 detik lalu coba lagi.',
            ], 504);
        }
    }
}
