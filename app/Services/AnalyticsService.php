<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Throwable;

class AnalyticsService
{
    public function __construct(private readonly PostgresDatabase $pg)
    {
    }

    public function record(string $eventType, string $target = '', string $meta = '', ?Request $request = null): void
    {
        if ($request !== null && $this->isBot($request)) {
            return;
        }

        $conn = $this->pg->connection();
        if ($conn === null) {
            return;
        }

        try {
            $conn->table('portfolio_events')->insert([
                'event_type' => mb_substr(trim($eventType), 0, 40),
                'target' => mb_substr(trim($target), 0, 160),
                'meta' => mb_substr(trim($meta), 0, 255),
                'created_at' => now()->toDateTimeString(),
            ]);
        } catch (Throwable) {
            // Analytics must never interrupt user requests.
        }
    }

    public function summary(): array
    {
        $conn = $this->pg->connection();
        $emptyDays = $this->buildEmptySevenDays();

        if ($conn === null) {
            return [
                'connected' => false,
                'totals' => [
                    'page_views' => 0,
                    'page_views_7d' => 0,
                    'cv_views' => 0,
                    'project_clicks' => 0,
                    'ai_chats' => 0,
                ],
                'top_projects' => [],
                'recent_questions' => [],
                'daily_views' => $emptyDays,
            ];
        }

        try {
            $sevenDaysAgo = Carbon::now()->subDays(6)->startOfDay()->toDateTimeString();

            $pageViews = (int) $conn->table('portfolio_events')->where('event_type', 'page_view')->count();
            $pageViews7d = (int) $conn->table('portfolio_events')
                ->where('event_type', 'page_view')
                ->where('created_at', '>=', $sevenDaysAgo)
                ->count();
            $cvViews = (int) $conn->table('portfolio_events')->where('event_type', 'cv_view')->count();
            $projectClicks = (int) $conn->table('portfolio_events')->where('event_type', 'project_click')->count();
            $aiChats = (int) $conn->table('portfolio_events')->where('event_type', 'ask_taufik')->count();

            $topProjects = $conn->table('portfolio_events')
                ->selectRaw('target, COUNT(*) as total')
                ->where('event_type', 'project_click')
                ->where('target', '!=', '')
                ->groupBy('target')
                ->orderByDesc('total')
                ->limit(6)
                ->get()
                ->map(fn ($row) => [
                    'title' => (string) $row->target,
                    'clicks' => (int) $row->total,
                ])
                ->all();

            $recentQuestions = $conn->table('portfolio_events')
                ->select('target', 'meta', 'created_at')
                ->where('event_type', 'ask_taufik')
                ->where('meta', '!=', '')
                ->orderByDesc('id')
                ->limit(8)
                ->get()
                ->map(fn ($row) => [
                    'mode' => (string) ($row->target ?: 'ask'),
                    'prompt' => (string) $row->meta,
                    'created_at' => (string) $row->created_at,
                ])
                ->all();

            $dayCounts = $conn->table('portfolio_events')
                ->selectRaw("TO_CHAR(created_at, 'YYYY-MM-DD') as day_key, COUNT(*) as total")
                ->where('event_type', 'page_view')
                ->where('created_at', '>=', $sevenDaysAgo)
                ->groupBy('day_key')
                ->pluck('total', 'day_key')
                ->all();

            $dailyViews = array_map(function (array $day) use ($dayCounts) {
                $day['views'] = (int) ($dayCounts[$day['date']] ?? 0);

                return $day;
            }, $emptyDays);

            return [
                'connected' => true,
                'totals' => [
                    'page_views' => $pageViews,
                    'page_views_7d' => $pageViews7d,
                    'cv_views' => $cvViews,
                    'project_clicks' => $projectClicks,
                    'ai_chats' => $aiChats,
                ],
                'top_projects' => $topProjects,
                'recent_questions' => $recentQuestions,
                'daily_views' => $dailyViews,
            ];
        } catch (Throwable) {
            return [
                'connected' => false,
                'totals' => [
                    'page_views' => 0,
                    'page_views_7d' => 0,
                    'cv_views' => 0,
                    'project_clicks' => 0,
                    'ai_chats' => 0,
                ],
                'top_projects' => [],
                'recent_questions' => [],
                'daily_views' => $emptyDays,
            ];
        }
    }

    private function buildEmptySevenDays(): array
    {
        $days = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = Carbon::now()->subDays($i);
            $days[] = [
                'date' => $d->toDateString(),
                'label' => $d->format('d M'),
                'views' => 0,
            ];
        }

        return $days;
    }

    private function isBot(Request $request): bool
    {
        $ua = strtolower((string) $request->userAgent());
        if ($ua === '') {
            return true;
        }

        foreach (['bot', 'crawler', 'spider', 'curl', 'wget', 'uptime', 'pingdom', 'headless'] as $needle) {
            if (str_contains($ua, $needle)) {
                return true;
            }
        }

        return false;
    }
}
