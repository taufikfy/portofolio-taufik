<?php

namespace App\Services;

use App\Data\PortfolioData;
use Illuminate\Support\Str;

class SkillStore
{
    private const COLLECTION = 'skills';

    private string $storagePath;

    public function __construct(private readonly DocumentRepository $repository)
    {
        $this->storagePath = storage_path('app/skills.json');
    }

    public function warmSpec(): array
    {
        return [
            'jsonPath' => $this->storagePath,
            'seedProvider' => fn () => $this->normalizedDefaults(),
            'normalizer' => fn (array $item) => $this->normalizeItem($item),
        ];
    }

    public function all(): array
    {
        return $this->repository->all(
            self::COLLECTION,
            $this->storagePath,
            fn () => $this->normalizedDefaults(),
            fn (array $item) => $this->normalizeItem($item)
        );
    }

    public function find(string $id): ?array
    {
        foreach ($this->all() as $item) {
            if ((string) $item['id'] === $id) {
                return $item;
            }
        }

        return null;
    }

    public function create(array $data): array
    {
        $item = $this->normalizeItem([
            'id' => 'skill_' . Str::lower(Str::random(8)),
            'title' => trim($data['title']),
            'description' => trim($data['description']),
            'icon' => $data['icon'] ?? 'dev',
        ]);

        $this->repository->insert(
            self::COLLECTION,
            $this->storagePath,
            $item,
            false,
            fn () => $this->normalizedDefaults(),
            fn (array $row) => $this->normalizeItem($row)
        );

        return $item;
    }

    public function update(string $id, array $data): ?array
    {
        $existing = $this->find($id);
        if (! $existing) {
            return null;
        }

        $updated = $this->normalizeItem([
            'id' => $existing['id'],
            'title' => trim($data['title']),
            'description' => trim($data['description']),
            'icon' => $data['icon'] ?? 'dev',
        ]);

        $saved = $this->repository->replace(
            self::COLLECTION,
            $this->storagePath,
            $id,
            $updated,
            fn () => $this->normalizedDefaults(),
            fn (array $row) => $this->normalizeItem($row)
        );

        return $saved ? $updated : null;
    }

    public function delete(string $id): bool
    {
        return $this->repository->remove(
            self::COLLECTION,
            $this->storagePath,
            $id,
            fn () => $this->normalizedDefaults(),
            fn (array $row) => $this->normalizeItem($row)
        );
    }

    public function move(string $id, string $direction): bool
    {
        return $this->repository->move(
            self::COLLECTION,
            $this->storagePath,
            $id,
            $direction,
            fn () => $this->normalizedDefaults(),
            fn (array $row) => $this->normalizeItem($row)
        );
    }

    private function normalizedDefaults(): array
    {
        return array_values(array_map(function (array $item, int $index) {
            return $this->normalizeItem([
                'id' => 'skill_default_' . ($index + 1),
                'title' => (string) ($item['title'] ?? ''),
                'description' => (string) ($item['description'] ?? ''),
                'icon' => (string) ($item['icon'] ?? 'dev'),
            ]);
        }, PortfolioData::skills(), array_keys(PortfolioData::skills())));
    }

    private function normalizeItem(array $item): array
    {
        $allowedIcons = ['ml', 'cv', 'nlp', 'dev', 'cloud', 'data'];
        $icon = in_array($item['icon'] ?? 'dev', $allowedIcons, true)
            ? $item['icon']
            : 'dev';

        return [
            'id' => (string) ($item['id'] ?? 'skill_' . Str::lower(Str::random(8))),
            'title' => (string) ($item['title'] ?? ''),
            'description' => (string) ($item['description'] ?? ''),
            'icon' => $icon,
        ];
    }
}
