<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Throwable;

class DocumentRepository
{
    /** @var array<string, array<int, array<string, mixed>>> */
    private array $memoryCache = [];

    public function __construct(private readonly PostgresDatabase $pg)
    {
    }

    /**
     * Warm all three portfolio tables in a SINGLE PostgreSQL round-trip
     * (used on public home / CV pages to avoid 3 sequential network calls).
     *
     * @param array<string, array{jsonPath: string, seedProvider: callable, normalizer: callable}> $specs
     */
    public function warmCollections(array $specs): void
    {
        $missing = [];
        foreach (array_keys($specs) as $table) {
            if (isset($this->memoryCache[$table])) {
                continue;
            }
            $cached = Cache::get($this->cacheKey($table));
            if (is_array($cached) && count($cached) > 0) {
                $this->memoryCache[$table] = $cached;
                continue;
            }
            $missing[] = $table;
        }

        if (count($missing) <= 1) {
            return;
        }

        $conn = $this->pg->connection();
        if ($conn === null) {
            return;
        }

        $allowed = ['projects', 'experiences', 'skills'];
        $parts = [];
        foreach ($missing as $table) {
            if (! in_array($table, $allowed, true)) {
                continue;
            }
            $parts[] = "(SELECT COALESCE(json_agg(t ORDER BY sort_order), '[]'::json) FROM {$table} t) AS {$table}";
        }

        if (empty($parts)) {
            return;
        }

        $sql = 'SELECT ' . implode(', ', $parts);

        try {
            $row = (array) $conn->selectOne($sql);
        } catch (Throwable $e) {
            if ($this->pg->isMissingSchemaError($e)) {
                try {
                    $this->pg->ensureSchema($conn);
                    $row = (array) $conn->selectOne($sql);
                } catch (Throwable) {
                    return;
                }
            } else {
                return;
            }
        }

        foreach ($missing as $table) {
            if (! array_key_exists($table, $row)) {
                continue;
            }

            $raw = $row[$table];
            $decoded = is_string($raw) ? json_decode($raw, true) : $raw;
            if (! is_array($decoded) || count($decoded) === 0) {
                continue;
            }

            $normalizer = $specs[$table]['normalizer'];
            $items = [];
            foreach ($decoded as $itemRow) {
                if (is_array($itemRow)) {
                    $items[] = $normalizer($this->decodeRow($table, $itemRow));
                }
            }

            $items = array_values($items);
            $this->memoryCache[$table] = $items;
            Cache::put($this->cacheKey($table), $items, 60);
        }
    }

    /**
     * Load all ordered rows from PostgreSQL (auto-seeding from local JSON/defaults if empty),
     * falling back gracefully to local JSON when PostgreSQL is not yet connected.
     */
    public function all(string $tableName, string $jsonPath, callable $seedProvider, callable $normalizer, bool $bypassCache = false): array
    {
        if (! $bypassCache && isset($this->memoryCache[$tableName])) {
            return $this->memoryCache[$tableName];
        }

        if (! $bypassCache) {
            $cached = Cache::get($this->cacheKey($tableName));
            if (is_array($cached) && count($cached) > 0) {
                $this->memoryCache[$tableName] = $cached;

                return $cached;
            }
        }

        $conn = $this->pg->connection();

        if ($conn !== null) {
            try {
                $rows = $conn->table($tableName)
                    ->orderBy('sort_order')
                    ->get();
            } catch (Throwable $e) {
                if ($this->pg->isMissingSchemaError($e)) {
                    try {
                        $this->pg->ensureSchema($conn);
                        $rows = $conn->table($tableName)
                            ->orderBy('sort_order')
                            ->get();
                    } catch (Throwable) {
                        $rows = null;
                    }
                } else {
                    $rows = null;
                }
            }

            if ($rows !== null) {
                try {
                    if ($rows->isEmpty()) {
                        $seedItems = $this->readLocalJson($jsonPath) ?? $seedProvider();
                        $normalized = array_values(array_map($normalizer, $seedItems));
                        $this->seedTable($conn, $tableName, $normalized);
                        $this->storeCache($tableName, $normalized);

                        return $normalized;
                    }

                    $items = [];
                    foreach ($rows as $row) {
                        $items[] = $normalizer($this->decodeRow($tableName, (array) $row));
                    }

                    $items = array_values($items);
                    $this->storeCache($tableName, $items);

                    return $items;
                } catch (Throwable) {
                    // Fall back to local JSON below if PostgreSQL errors mid-request.
                }
            }
        }

        $local = $this->readLocalJson($jsonPath);
        if ($local === null) {
            $local = array_values(array_map($normalizer, $seedProvider()));
            $this->writeLocalJson($jsonPath, $local);

            return $local;
        }

        return array_values(array_map($normalizer, $local));
    }

    public function insert(
        string $tableName,
        string $jsonPath,
        array $item,
        bool $prepend,
        callable $seedProvider,
        callable $normalizer
    ): void {
        $conn = $this->pg->connection();

        if ($conn !== null) {
            $performInsert = function () use ($conn, $tableName, $jsonPath, $item, $prepend, $seedProvider, $normalizer): void {
                $agg = $prepend
                    ? $conn->table($tableName)->min('sort_order')
                    : $conn->table($tableName)->max('sort_order');

                if ($agg === null) {
                    // Ensure table has initial seed before inserting first custom item
                    $this->all($tableName, $jsonPath, $seedProvider, $normalizer, true);
                    $agg = $prepend
                        ? $conn->table($tableName)->min('sort_order')
                        : $conn->table($tableName)->max('sort_order');
                }

                $sortOrder = $prepend
                    ? ((int) ($agg ?? 1) - 1)
                    : ((int) ($agg ?? -1) + 1);

                $now = now()->toDateTimeString();
                $payload = $this->encodeRow($tableName, $item);
                $payload['sort_order'] = $sortOrder;
                $payload['created_at'] = $now;
                $payload['updated_at'] = $now;

                $conn->table($tableName)->insert($payload);
                $this->invalidateCache($tableName);
            };

            try {
                $performInsert();

                return;
            } catch (Throwable $e) {
                if ($this->pg->isMissingSchemaError($e)) {
                    try {
                        $this->pg->ensureSchema($conn, true);
                        $performInsert();

                        return;
                    } catch (Throwable $retryError) {
                        throw new \RuntimeException('Gagal menyimpan ke PostgreSQL: ' . $retryError->getMessage(), 0, $retryError);
                    }
                }

                throw new \RuntimeException('Gagal menyimpan ke PostgreSQL: ' . $e->getMessage(), 0, $e);
            }
        }

        $existing = $this->all($tableName, $jsonPath, $seedProvider, $normalizer, true);
        if ($prepend) {
            array_unshift($existing, $item);
        } else {
            $existing[] = $item;
        }
        $this->writeLocalJson($jsonPath, $existing);
        $this->invalidateCache($tableName);
    }

    public function replace(
        string $tableName,
        string $jsonPath,
        string $id,
        array $item,
        callable $seedProvider,
        callable $normalizer
    ): bool {
        $conn = $this->pg->connection();

        if ($conn !== null) {
            $performUpdate = function () use ($conn, $tableName, $id, $item): bool {
                $payload = $this->encodeRow($tableName, $item);
                unset($payload['id']);
                $payload['updated_at'] = now()->toDateTimeString();

                $affected = $conn->table($tableName)->where('id', $id)->update($payload);
                if ($affected > 0) {
                    $this->invalidateCache($tableName);

                    return true;
                }

                return false;
            };

            try {
                return $performUpdate();
            } catch (Throwable $e) {
                if ($this->pg->isMissingSchemaError($e)) {
                    try {
                        $this->pg->ensureSchema($conn, true);

                        return $performUpdate();
                    } catch (Throwable $retryError) {
                        throw new \RuntimeException('Gagal memperbarui di PostgreSQL: ' . $retryError->getMessage(), 0, $retryError);
                    }
                }

                throw new \RuntimeException('Gagal memperbarui di PostgreSQL: ' . $e->getMessage(), 0, $e);
            }
        }

        $items = $this->all($tableName, $jsonPath, $seedProvider, $normalizer, true);
        foreach ($items as $index => $existing) {
            if ((string) $existing['id'] === $id) {
                $items[$index] = $item;
                $this->writeLocalJson($jsonPath, $items);
                $this->invalidateCache($tableName);

                return true;
            }
        }

        return false;
    }

    public function remove(
        string $tableName,
        string $jsonPath,
        string $id,
        callable $seedProvider,
        callable $normalizer
    ): bool {
        $conn = $this->pg->connection();

        if ($conn !== null) {
            try {
                $deleted = $conn->table($tableName)->where('id', $id)->delete() > 0;
                if ($deleted) {
                    $this->invalidateCache($tableName);
                }

                return $deleted;
            } catch (Throwable) {
                // Fall through to local JSON.
            }
        }

        $items = $this->all($tableName, $jsonPath, $seedProvider, $normalizer, true);
        $remaining = [];
        $deleted = false;

        foreach ($items as $existing) {
            if ((string) $existing['id'] === $id) {
                $deleted = true;
                continue;
            }
            $remaining[] = $existing;
        }

        if ($deleted) {
            $this->writeLocalJson($jsonPath, $remaining);
            $this->invalidateCache($tableName);
        }

        return $deleted;
    }

    public function move(
        string $tableName,
        string $jsonPath,
        string $id,
        string $direction,
        callable $seedProvider,
        callable $normalizer
    ): bool {
        $items = $this->all($tableName, $jsonPath, $seedProvider, $normalizer, true);
        $count = count($items);
        $currentIndex = null;

        foreach ($items as $index => $item) {
            if ((string) $item['id'] === $id) {
                $currentIndex = $index;
                break;
            }
        }

        if ($currentIndex === null) {
            return false;
        }

        $targetIndex = $direction === 'up' ? $currentIndex - 1 : $currentIndex + 1;
        if ($targetIndex < 0 || $targetIndex >= $count) {
            return false;
        }

        [$items[$currentIndex], $items[$targetIndex]] = [$items[$targetIndex], $items[$currentIndex]];

        $conn = $this->pg->connection();
        if ($conn !== null) {
            try {
                $now = now()->toDateTimeString();
                $cases = [];
                $bindings = [];
                $ids = [];

                foreach ($items as $order => $item) {
                    $itemId = (string) $item['id'];
                    $cases[] = 'WHEN ? THEN ?::integer';
                    $bindings[] = $itemId;
                    $bindings[] = $order;
                    $ids[] = $itemId;
                }

                $bindings[] = $now;
                $placeholders = implode(', ', array_fill(0, count($ids), '?'));
                $bindings = array_merge($bindings, $ids);

                $sql = "UPDATE {$tableName} SET sort_order = CASE id " . implode(' ', $cases) . " END, updated_at = ? WHERE id IN ({$placeholders})";
                $conn->update($sql, $bindings);
                $this->invalidateCache($tableName);

                return true;
            } catch (Throwable) {
                // Fall through to local JSON.
            }
        }

        $this->writeLocalJson($jsonPath, $items);
        $this->invalidateCache($tableName);

        return true;
    }

    private function cacheKey(string $tableName): string
    {
        return 'portfolio_doc_v2_' . $tableName;
    }

    private function storeCache(string $tableName, array $items): void
    {
        $this->memoryCache[$tableName] = $items;
        Cache::put($this->cacheKey($tableName), $items, 60);
    }

    private function invalidateCache(string $tableName): void
    {
        unset($this->memoryCache[$tableName]);
        Cache::forget($this->cacheKey($tableName));
    }

    private function seedTable($conn, string $tableName, array $items): void
    {
        if (count($items) === 0) {
            return;
        }

        $now = now()->toDateTimeString();
        $rows = [];

        foreach (array_values($items) as $order => $item) {
            $row = $this->encodeRow($tableName, $item);
            $row['sort_order'] = $order;
            $row['created_at'] = $now;
            $row['updated_at'] = $now;
            $rows[] = $row;
        }

        $conn->table($tableName)->insert($rows);
    }

    private function encodeRow(string $tableName, array $item): array
    {
        if ($tableName === 'projects') {
            $item['metrics'] = json_encode($item['metrics'] ?? [], JSON_UNESCAPED_UNICODE);
        }

        return $item;
    }

    private function decodeRow(string $tableName, array $row): array
    {
        unset($row['sort_order'], $row['created_at'], $row['updated_at']);

        if ($tableName === 'projects' && isset($row['metrics']) && is_string($row['metrics'])) {
            $decoded = json_decode($row['metrics'], true);
            $row['metrics'] = is_array($decoded) ? $decoded : [];
        }

        return $row;
    }

    private function readLocalJson(string $jsonPath): ?array
    {
        if (! File::exists($jsonPath)) {
            return null;
        }

        $decoded = json_decode((string) File::get($jsonPath), true);

        return is_array($decoded) ? $decoded : null;
    }

    private function writeLocalJson(string $jsonPath, array $items): void
    {
        File::ensureDirectoryExists(dirname($jsonPath));
        $json = json_encode(array_values($items), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        file_put_contents($jsonPath, $json . PHP_EOL, LOCK_EX);
    }
}
