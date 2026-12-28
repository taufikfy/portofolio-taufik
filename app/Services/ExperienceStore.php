<?php

namespace App\Services;

use App\Data\PortfolioData;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ExperienceStore
{
    private const COLLECTION = 'experiences';

    private string $storagePath;
    private string $uploadDir;

    public function __construct(
        private readonly DocumentRepository $repository,
        private readonly CloudImageUploader $cloudUploader
    ) {
        $this->storagePath = storage_path('app/experiences.json');
        $this->uploadDir = public_path('images/experiences');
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

    public function create(array $data, ?UploadedFile $logoFile = null): array
    {
        $slug = Str::slug($data['org']) ?: 'experience';
        $logoPath = $logoFile ? $this->storeLogo($logoFile, $slug) : null;

        $item = $this->normalizeItem([
            'id' => 'exp_' . Str::lower(Str::random(8)),
            'org' => trim($data['org']),
            'role' => trim($data['role']),
            'summary' => trim($data['summary']),
            'icon' => $data['icon'] ?? 'hex',
            'logo' => $logoPath,
            'logo_alt' => 'Logo ' . trim($data['org']),
        ]);

        $this->repository->insert(
            self::COLLECTION,
            $this->storagePath,
            $item,
            true,
            fn () => $this->normalizedDefaults(),
            fn (array $row) => $this->normalizeItem($row)
        );

        return $item;
    }

    public function update(
        string $id,
        array $data,
        ?UploadedFile $logoFile = null,
        bool $removeLogo = false
    ): ?array {
        $existing = $this->find($id);
        if (! $existing) {
            return null;
        }

        $logoPath = $existing['logo'] ?? null;

        if ($removeLogo && $logoPath) {
            $this->deleteLogo($logoPath);
            $logoPath = null;
        }

        if ($logoFile) {
            if ($logoPath) {
                $this->deleteLogo($logoPath);
            }
            $slug = Str::slug($data['org']) ?: 'experience';
            $logoPath = $this->storeLogo($logoFile, $slug);
        }

        $updated = $this->normalizeItem([
            'id' => $existing['id'],
            'org' => trim($data['org']),
            'role' => trim($data['role']),
            'summary' => trim($data['summary']),
            'icon' => $data['icon'] ?? 'hex',
            'logo' => $logoPath,
            'logo_alt' => 'Logo ' . trim($data['org']),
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
        $existing = $this->find($id);
        if (! $existing) {
            return false;
        }

        $deleted = $this->repository->remove(
            self::COLLECTION,
            $this->storagePath,
            $id,
            fn () => $this->normalizedDefaults(),
            fn (array $row) => $this->normalizeItem($row)
        );

        if ($deleted && ! empty($existing['logo'])) {
            $this->deleteLogo($existing['logo']);
        }

        return $deleted;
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
                'id' => 'exp_default_' . ($index + 1),
                'org' => (string) ($item['org'] ?? ''),
                'role' => (string) ($item['role'] ?? ''),
                'summary' => (string) ($item['summary'] ?? ''),
                'icon' => (string) ($item['icon'] ?? 'hex'),
                'logo' => $item['logo'] ?? null,
                'logo_alt' => (string) ($item['logo_alt'] ?? ('Logo ' . ($item['org'] ?? ''))),
            ]);
        }, PortfolioData::experiences(), array_keys(PortfolioData::experiences())));
    }

    private function normalizeItem(array $item): array
    {
        $allowedIcons = ['hex', 'grid', 'briefcase', 'star'];
        $icon = in_array($item['icon'] ?? 'hex', $allowedIcons, true)
            ? $item['icon']
            : 'hex';

        $org = (string) ($item['org'] ?? '');

        return [
            'id' => (string) ($item['id'] ?? 'exp_' . Str::lower(Str::random(8))),
            'org' => $org,
            'role' => (string) ($item['role'] ?? ''),
            'summary' => (string) ($item['summary'] ?? ''),
            'icon' => $icon,
            'logo' => ! empty($item['logo']) ? (string) $item['logo'] : null,
            'logo_alt' => (string) ($item['logo_alt'] ?? ('Logo ' . $org)),
        ];
    }

    private function storeLogo(UploadedFile $file, string $slug): string
    {
        $cloudUrl = $this->cloudUploader->upload($file, 'experiences', $slug);
        if ($cloudUrl !== null) {
            return $cloudUrl;
        }

        $isServerless = (bool) env('VERCEL', false);
        $canWriteLocal = ! $isServerless && (
            (is_dir($this->uploadDir) && is_writable($this->uploadDir))
            || (! is_dir($this->uploadDir) && is_writable(dirname($this->uploadDir)))
        );

        if (! $canWriteLocal) {
            return $this->cloudUploader->encodeAsDataUri($file, 400, 84);
        }

        File::ensureDirectoryExists($this->uploadDir);

        $extension = strtolower($file->getClientOriginalExtension() ?: 'png');
        $safeSlug = Str::limit($slug, 40, '');
        $filename = $safeSlug . '-' . time() . '-' . Str::lower(Str::random(4)) . '.' . $extension;

        $file->move($this->uploadDir, $filename);

        return 'images/experiences/' . $filename;
    }

    private function deleteLogo(string $relativePath): void
    {
        if (str_starts_with($relativePath, 'data:')) {
            return;
        }

        if (str_starts_with($relativePath, 'http://') || str_starts_with($relativePath, 'https://')) {
            $this->cloudUploader->deleteIfCloudUrl($relativePath);

            return;
        }

        if (! str_starts_with($relativePath, 'images/experiences/')) {
            return;
        }

        $fullPath = public_path($relativePath);
        if (File::exists($fullPath) && is_writable(dirname($fullPath))) {
            File::delete($fullPath);
        }
    }
}
