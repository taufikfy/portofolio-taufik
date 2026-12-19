<?php

namespace App\Http\Controllers;

use App\Services\AnalyticsService;
use App\Services\ContactMessageStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminInsightsController extends Controller
{
    public function __construct(
        private readonly AnalyticsService $analytics,
        private readonly ContactMessageStore $messages
    ) {
    }

    public function index(): View
    {
        $messages = $this->messages->all();
        $unreadCount = 0;
        foreach ($messages as $m) {
            if (empty($m['is_read'])) {
                $unreadCount++;
            }
        }

        return view('admin.insights', [
            'profile' => config('portfolio'),
            'analytics' => $this->analytics->summary(),
            'messages' => $messages,
            'unreadMessagesCount' => $unreadCount,
        ]);
    }

    public function toggleRead(int $id): RedirectResponse
    {
        $this->messages->toggleRead($id);

        return redirect()
            ->route('admin.insights.index')
            ->with('status', 'Status baca pesan diperbarui.');
    }

    public function destroyMessage(int $id): RedirectResponse
    {
        $this->messages->delete($id);

        return redirect()
            ->route('admin.insights.index')
            ->with('status', 'Pesan berhasil dihapus.');
    }

    public function trackEvent(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'event_type' => ['required', 'in:page_view,cv_view,project_click,neurovision_live'],
            'target' => ['nullable', 'string', 'max:160'],
        ]);

        $this->analytics->record(
            $validated['event_type'],
            (string) ($validated['target'] ?? ''),
            '',
            $request
        );

        return response()->json(['ok' => true]);
    }
}
