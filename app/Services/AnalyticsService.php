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

        $payload = [
            'event_type' => mb_substr(trim($eventType), 0, 40),
            'target' => mb_substr(trim($target), 0, 160),
            'meta' => mb_substr(trim($meta), 0, 255),
            'created_at' => now()->toDateTimeString(),
        ];

        try {
            $conn->table('portfolio_events')->insert($payload);
        } catch (Throwable $e) {
            if ($this->pg->isMissingSchemaError($e)) {
                try {
                    $this->pg->ensureSchema($conn);
                    $conn->table('portfolio_events')->insert($payload);
                } catch (Throwable) {
                    // Analytics must never interrupt user requests.
                }
            }
        }
    }

    public function summary(): array
    {
        $conn = $this->pg->connection();
        $emptyDays = $this->buildEmptySevenDays();

        if ($conn === null) {
            return $this->emptySummary($emptyDays);
        }

        $sevenDaysAgo = Carbon::now()->subDays(6)->startOfDay()->toDateTimeString();

        $sql = "
            SELECT
                (SELECT json_build_object(
                    'page_views', COUNT(*) FILTER (WHERE event_type = 'page_view'),
                    'page_views_7d', COUNT(*) FILTER (WHERE event_type = 'page_view' AND created_at >= ?),
                    'cv_views', COUNT(*) FILTER (WHERE event_type = 'cv_view'),
                    'project_clicks', COUNT(*) FILTER (WHERE event_type = 'project_click'),
                    'ai_chats', COUNT(*) FILTER (WHERE event_type = 'ask_taufik')
                ) FROM portfolio_events) AS totals,
                (SELECT COALESCE(json_agg(t), '[]'::json) FROM (
                    SELECT target AS title, COUNT(*)::int AS clicks
                    FROM portfolio_events
                    WHERE event_type = 'project_click' AND target != ''
                    GROUP BY target
                    ORDER BY clicks DESC
                    LIMIT 6
                ) t) AS top_projects,
                (SELECT COALESCE(json_agg(q), '[]'::json) FROM (
                    SELECT COALESCE(NULLIF(target, ''), 'ask') AS mode, meta AS prompt, created_at
                    FROM portfolio_events
                    WHERE event_type = 'ask_taufik' AND meta != ''
                    ORDER BY id DESC
                    LIMIT 8
                ) q) AS recent_questions,
                (SELECT COALESCE(json_agg(d), '[]'::json) FROM (
                    SELECT TO_CHAR(created_at, 'YYYY-MM-DD') AS day_key, COUNT(*)::int AS total
                    FROM portfolio_events
                    WHERE event_type = 'page_view' AND created_at >= ?
                    GROUP BY day_key
                ) d) AS daily_views
        ";

        try {
            $row = $conn->selectOne($sql, [$sevenDaysAgo, $sevenDaysAgo]);
        } catch (Throwable $e) {
            if ($this->pg->isMissingSchemaError($e)) {
                try {
                    $this->pg->ensureSchema($conn);
                    $row = $conn->selectOne($sql, [$sevenDaysAgo, $sevenDaysAgo]);
                } catch (Throwable) {
                    return $this->emptySummary($emptyDays);
                }
            } else {
                return $this->emptySummary($emptyDays);
            }
        }

        if (! $row) {
            return $this->emptySummary($emptyDays);
        }

        $totals = is_string($row->totals) ? json_decode($row->totals, true) : (array) $row->totals;
        $topProjects = is_string($row->top_projects) ? json_decode($row->top_projects, true) : (array) $row->top_projects;
        $recentQuestions = is_string($row->recent_questions) ? json_decode($row->recent_questions, true) : (array) $row->recent_questions;
        $rawDaily = is_string($row->daily_views) ? json_decode($row->daily_views, true) : (array) $row->daily_views;

        $dayCounts = [];
        foreach (is_array($rawDaily) ? $rawDaily : [] as $d) {
            if (isset($d['day_key'])) {
                $dayCounts[(string) $d['day_key']] = (int) ($d['total'] ?? 0);
            }
        }

        $dailyViews = array_map(function (array $day) use ($dayCounts) {
            $day['views'] = (int) ($dayCounts[$day['date']] ?? 0);

            return $day;
        }, $emptyDays);

        return [
            'connected' => true,
            'totals' => [
                'page_views' => (int) ($totals['page_views'] ?? 0),
                'page_views_7d' => (int) ($totals['page_views_7d'] ?? 0),
                'cv_views' => (int) ($totals['cv_views'] ?? 0),
                'project_clicks' => (int) ($totals['project_clicks'] ?? 0),
                'ai_chats' => (int) ($totals['ai_chats'] ?? 0),
            ],
            'top_projects' => is_array($topProjects) ? $topProjects : [],
            'recent_questions' => is_array($recentQuestions) ? $recentQuestions : [],
            'daily_views' => $dailyViews,
        ];
    }

    private function emptySummary(array $emptyDays): array
    {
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
