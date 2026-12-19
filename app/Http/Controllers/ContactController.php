<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactRequest;
use App\Mail\ContactInquiryMail;
use App\Services\AnalyticsService;
use App\Services\ContactMessageStore;
use App\Services\PostgresDatabase;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class ContactController extends Controller
{
    public function __construct(
        private readonly PostgresDatabase $pg,
        private readonly AnalyticsService $analytics,
        private readonly ContactMessageStore $messageStore
    ) {
    }

    public function store(StoreContactRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $sentAt = now()->timezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB';

        $conn = $this->pg->connection();
        if ($conn !== null) {
            $now = now()->toDateTimeString();
            $payload = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'message' => $validated['message'],
                'is_read' => false,
                'created_at' => $now,
                'updated_at' => $now,
            ];
            try {
                $conn->table('contact_messages')->insert($payload);
                $this->messageStore->invalidateUnreadCache();
            } catch (Throwable $e) {
                if ($this->pg->isMissingSchemaError($e)) {
                    try {
                        $this->pg->ensureSchema($conn);
                        $conn->table('contact_messages')->insert($payload);
                        $this->messageStore->invalidateUnreadCache();
                    } catch (Throwable $retryError) {
                        Log::warning('Failed to persist contact inquiry to PostgreSQL', ['error' => $retryError->getMessage()]);
                    }
                } else {
                    Log::warning('Failed to persist contact inquiry to PostgreSQL', ['error' => $e->getMessage()]);
                }
            }
        }

        $this->analytics->record('contact_submit', $validated['name'], '', $request);

        $emailSent = $this->sendNotificationEmail($validated, $sentAt);

        Log::info('Portfolio contact inquiry received', [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'message' => $validated['message'],
            'email_sent' => $emailSent,
        ]);

        return response()->json([
            'status' => 'ok',
            'email_sent' => $emailSent,
            'message' => "Thanks {$validated['name']}! Your inquiry has been received—I'll reply within 24h.",
        ]);
    }

    private function sendNotificationEmail(array $validated, string $sentAt): bool
    {
        $recipient = (string) config('portfolio.email', '');
        if ($recipient === '') {
            return false;
        }

        $mailer = (string) config('mail.default', 'log');
        if ($mailer === 'smtp' && blank(config('mail.mailers.smtp.password'))) {
            Log::warning('Contact email skipped: MAIL_PASSWORD is empty in .env');

            return false;
        }

        try {
            Mail::to($recipient)->send(new ContactInquiryMail(
                senderName: $validated['name'],
                senderEmail: $validated['email'],
                inquiryMessage: $validated['message'],
                sentAt: $sentAt,
            ));

            return true;
        } catch (Throwable $e) {
            Log::error('Failed to send contact inquiry email', [
                'recipient' => $recipient,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }
}
