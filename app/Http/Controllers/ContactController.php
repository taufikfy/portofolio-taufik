<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactRequest;
use App\Services\PostgresDatabase;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Throwable;

class ContactController extends Controller
{
    public function __construct(private readonly PostgresDatabase $pg)
    {
    }

    public function store(StoreContactRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $conn = $this->pg->connection();
        if ($conn !== null) {
            try {
                $now = now()->toDateTimeString();
                $conn->table('contact_messages')->insert([
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'message' => $validated['message'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            } catch (Throwable $e) {
                Log::warning('Failed to persist contact inquiry to PostgreSQL', ['error' => $e->getMessage()]);
            }
        }

        Log::info('Portfolio contact inquiry received', [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'message' => $validated['message'],
        ]);

        return response()->json([
            'status' => 'ok',
            'message' => "Thanks {$validated['name']}! Your inquiry has been received—I'll reply within 24h.",
        ]);
    }
}
