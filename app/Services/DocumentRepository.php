<?php

namespace App\Services;

use Illuminate\Support\Facades\File;
use Throwable;

class DocumentRepository
{
    public function __construct(private readonly PostgresDatabase $pg)
    {
    }

    /**
     * Load all ordered rows from PostgreSQL (auto-seeding from local JSON/defaults if empty),
     * falling back gracefully to local JSON when PostgreSQL is not yet connected.
     */
    public function all(string $tableName, string $jsonPath, callable $seedProvider, callable $normalizer): array
    {
        $conn = $this->pg->connection();

        if ($conn !== null) {
            try {
                $count = $conn->table($tableName)->count();

                if ($count === 0) {
                    $seedItems = $this->readLocalJson($jsonPath) ?? $seedProvider();
                    $normalized = array_values(array_map($normalizer, $seedItems));
                    $this->seedTable($conn, $tableName, $normalized);

                    return $normalized;
                }

                $rows = $conn->table($tableName)
                    ->orderBy('sort_order')
                    ->get();

                $items = [];
                foreach ($rows as $row) {
                    $items[] = $normalizer($this->decodeRow($tableName, (array) $row));
                }

                return array_values($items);
            } catch (Throwable) {
                // Fall back to local JSON below if PostgreSQL errors mid-request.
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
        $existing = $this->all($tableName, $jsonPath, $seedProvider, $normalizer);
        $conn = $this->pg->connection();

        if ($conn !== null) {
            try {
                $sortOrder = $prepend
                    ? ((int) ($conn->table($tableName)->min('sort_order') ?? 1) - 1)
                    : ((int) ($conn->table($tableName)->max('sort_order') ?? -1) + 1);

                $now = now()->toDateTimeString();
                $payload = $this->encodeRow($tableName, $item);
                $payload['sort_order'] = $sortOrder;
                $payload['created_at'] = $now;
                $payload['updated_at'] = $now;

                $conn->table($tableName)->insert($payload);

                return;
            } catch (Throwable) {
                // Fall through to local JSON write.
            }
        }

        if ($prepend) {
            array_unshift($existing, $item);
        } else {
            $existing[] = $item;
        }
        $this->writeLocalJson($jsonPath, $existing);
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
            try {
                $exists = $conn->table($tableName)->where('id', $id)->exists();
                if (! $exists) {
                    return false;
                }

                $payload = $this->encodeRow($tableName, $item);
                unset($payload['id']);
                $payload['updated_at'] = now()->toDateTimeString();

                $conn->table($tableName)->where('id', $id)->update($payload);

                return true;
            } catch (Throwable) {
                // Fall through to local JSON.
            }
        }

        $items = $this->all($tableName, $jsonPath, $seedProvider, $normalizer);
        foreach ($items as $index => $existing) {
            if ((string) $existing['id'] === $id) {
                $items[$index] = $item;
                $this->writeLocalJson($jsonPath, $items);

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
                return $conn->table($tableName)->where('id', $id)->delete() > 0;
            } catch (Throwable) {
                // Fall through to local JSON.
            }
        }

        $items = $this->all($tableName, $jsonPath, $seedProvider, $normalizer);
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
        $items = $this->all($tableName, $jsonPath, $seedProvider, $normalizer);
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
                foreach ($items as $order => $item) {
                    $conn->table($tableName)
                        ->where('id', (string) $item['id'])
                        ->update([
                            'sort_order' => $order,
                            'updated_at' => $now,
                        ]);
                }

                return true;
            } catch (Throwable) {
                // Fall through to local JSON.
            }
        }

        $this->writeLocalJson($jsonPath, $items);

        return true;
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
