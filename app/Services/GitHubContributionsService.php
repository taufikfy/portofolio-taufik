<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

class GitHubContributionsService
{
    public function cachedOrPlaceholder(string $username): array
    {
        $username = trim($username) ?: 'taufikfy';
        $cacheKey = 'github_contributions_v1_' . strtolower($username);
        $cached = Cache::get($cacheKey);

        if (is_array($cached) && ! empty($cached['cells'])) {
            return $cached;
        }

        $placeholder = $this->fallbackCalendar($username);
        $placeholder['source'] = 'loading';

        return $placeholder;
    }

    public function fetch(string $username): array
    {
        $username = trim($username) ?: 'taufikfy';
        $cacheKey = 'github_contributions_v1_' . strtolower($username);

        return Cache::remember($cacheKey, now()->addMinutes(15), function () use ($username) {
            $live = $this->fetchFromGitHub($username);
            if ($live !== null) {
                return $live;
            }

            return $this->fallbackCalendar($username);
        });
    }

    private function fetchFromGitHub(string $username): ?array
    {
        try {
            $response = Http::timeout(6)
                ->withHeaders([
                    'User-Agent' => 'TaufikPortfolio/1.0',
                    'Accept' => 'text/html',
                ])
                ->get("https://github.com/users/{$username}/contributions");

            if (! $response->successful()) {
                return null;
            }

            $html = $response->body();

            // Parse <td ... data-date="YYYY-MM-DD" ... id="contribution-day-component-ROW-COL" ... data-level="0-4">
            preg_match_all('/<td\b[^>]*class="ContributionCalendar-day"[^>]*>/i', $html, $matches);
            if (empty($matches[0])) {
                return null;
            }

            $cells = [];
            $maxCol = 0;

            foreach ($matches[0] as $tag) {
                if (
                    ! preg_match('/data-date="(\d{4}-\d{2}-\d{2})"/', $tag, $dateMatch) ||
                    ! preg_match('/data-level="([0-4])"/', $tag, $levelMatch) ||
                    ! preg_match('/id="contribution-day-component-(\d+)-(\d+)"/', $tag, $posMatch)
                ) {
                    continue;
                }

                $row = (int) $posMatch[1];
                $col = (int) $posMatch[2];
                $level = (int) $levelMatch[1];
                $maxCol = max($maxCol, $col);

                $cells[] = [
                    'col' => $col,
                    'row' => $row,
                    'date' => $dateMatch[1],
                    'level' => $level,
                ];
            }

            if (count($cells) < 70) {
                return null;
            }

            $totalCount = null;
            if (preg_match('/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i', $html, $totalMatch)) {
                $totalCount = (int) str_replace(',', '', $totalMatch[1]);
            }

            return [
                'username' => $username,
                'profile_url' => "https://github.com/{$username}",
                'cols' => $maxCol + 1,
                'rows' => 7,
                'total' => $totalCount,
                'source' => 'live',
                'cells' => $cells,
            ];
        } catch (Throwable) {
            return null;
        }
    }

    private function fallbackCalendar(string $username): array
    {
        $cols = 53;
        $rows = 7;
        $end = Carbon::today();
        $start = $end->copy()->subDays(($cols * $rows) - 1)->startOfWeek(Carbon::SUNDAY);

        $cells = [];
        $cursor = $start->copy();

        for ($col = 0; $col < $cols; $col++) {
            for ($row = 0; $row < $rows; $row++) {
                if ($cursor->gt($end)) {
                    $cursor->addDay();
                    continue;
                }

                $cells[] = [
                    'col' => $col,
                    'row' => $row,
                    'date' => $cursor->toDateString(),
                    'level' => 0,
                ];

                $cursor->addDay();
            }
        }

        return [
            'username' => $username,
            'profile_url' => "https://github.com/{$username}",
            'cols' => $cols,
            'rows' => $rows,
            'total' => null,
            'source' => 'fallback',
            'cells' => $cells,
        ];
    }
}
