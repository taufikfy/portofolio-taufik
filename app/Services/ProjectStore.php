<?php

namespace App\Services;

use App\Data\PortfolioData;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ProjectStore
{
    private const COLLECTION = 'projects';

    private string $storagePath;
    private string $uploadDir;

    public function __construct(
        private readonly DocumentRepository $repository,
        private readonly CloudImageUploader $cloudUploader
    ) {
        $this->storagePath = storage_path('app/projects.json');
        $this->uploadDir = public_path('images/projects');
    }

    public function warmSpec(): array
    {
        return [
            'jsonPath' => $this->storagePath,
            'seedProvider' => fn () => $this->normalizedDefaults(),
            'normalizer' => fn (array $item) => $this->normalizeProject($item),
        ];
    }

    public function all(): array
    {
        return $this->repository->all(
            self::COLLECTION,
            $this->storagePath,
            fn () => $this->normalizedDefaults(),
            fn (array $item) => $this->normalizeProject($item)
        );
    }

    public function find(string $id): ?array
    {
        foreach ($this->all() as $project) {
            if ((string) $project['id'] === $id) {
                return $project;
            }
        }

        return null;
    }

    public function create(array $data, ?UploadedFile $thumbnail = null): array
    {
        $slug = Str::slug($data['title']) ?: 'project';
        $uniqueId = 'proj_' . Str::lower(Str::random(8));
        $imagePath = $thumbnail ? $this->storeThumbnail($thumbnail, $slug) : null;

        $project = $this->normalizeProject([
            'id' => $uniqueId,
            'slug' => 'custom-' . $slug,
            'filter' => $data['filter'],
            'title' => trim($data['title']),
            'subtitle' => trim($data['subtitle']),
            'category' => trim($data['category'] ?: $data['subtitle']),
            'summary' => trim($data['summary']),
            'deliverables' => trim($data['deliverables'] ?? ''),
            'metrics' => $this->normalizeMetrics($data['metrics'] ?? []),
            'image' => $imagePath,
            'project_url' => trim($data['project_url'] ?? ''),
        ]);

        $this->repository->insert(
            self::COLLECTION,
            $this->storagePath,
            $project,
            true,
            fn () => $this->normalizedDefaults(),
            fn (array $item) => $this->normalizeProject($item)
        );

        return $project;
    }

    public function update(
        string $id,
        array $data,
        ?UploadedFile $thumbnail = null,
        bool $removeImage = false
    ): ?array {
        $existing = $this->find($id);
        if (! $existing) {
            return null;
        }

        $imagePath = $existing['image'] ?? null;

        if ($removeImage && $imagePath) {
            $this->deleteThumbnail($imagePath);
            $imagePath = null;
        }

        if ($thumbnail) {
            if ($imagePath) {
                $this->deleteThumbnail($imagePath);
            }
            $slug = Str::slug($data['title']) ?: 'project';
            $imagePath = $this->storeThumbnail($thumbnail, $slug);
        }

        $updated = $this->normalizeProject([
            'id' => $existing['id'],
            'slug' => $existing['slug'],
            'filter' => $data['filter'],
            'title' => trim($data['title']),
            'subtitle' => trim($data['subtitle']),
            'category' => trim($data['category'] ?: $data['subtitle']),
            'summary' => trim($data['summary']),
            'deliverables' => trim($data['deliverables'] ?? ''),
            'metrics' => $this->normalizeMetrics($data['metrics'] ?? []),
            'image' => $imagePath,
            'project_url' => trim($data['project_url'] ?? ''),
        ]);

        $saved = $this->repository->replace(
            self::COLLECTION,
            $this->storagePath,
            $id,
            $updated,
            fn () => $this->normalizedDefaults(),
            fn (array $item) => $this->normalizeProject($item)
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
            fn (array $item) => $this->normalizeProject($item)
        );

        if ($deleted && ! empty($existing['image'])) {
            $this->deleteThumbnail($existing['image']);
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
            fn (array $item) => $this->normalizeProject($item)
        );
    }

    private function normalizedDefaults(): array
    {
        return array_values(array_map(function (array $item) {
            return $this->normalizeProject([
                'id' => (string) ($item['slug'] ?? $item['id']),
                'slug' => (string) ($item['slug'] ?? 'custom'),
                'filter' => (string) ($item['filter'] ?? 'ai'),
                'title' => (string) ($item['title'] ?? ''),
                'subtitle' => (string) ($item['subtitle'] ?? ''),
                'category' => (string) ($item['category'] ?? ''),
                'summary' => (string) ($item['summary'] ?? ''),
                'deliverables' => (string) ($item['deliverables'] ?? ''),
                'metrics' => $item['metrics'] ?? [],
                'image' => $item['image'] ?? null,
                'project_url' => $item['project_url'] ?? '',
            ]);
        }, PortfolioData::projects()));
    }

    private function normalizeProject(array $item): array
    {
        $filter = in_array($item['filter'] ?? 'ai', ['ai', 'web'], true)
            ? $item['filter']
            : 'ai';

        return [
            'id' => (string) ($item['id'] ?? 'proj_' . Str::lower(Str::random(8))),
            'slug' => (string) ($item['slug'] ?? 'custom'),
            'filter' => $filter,
            'title' => (string) ($item['title'] ?? ''),
            'subtitle' => (string) ($item['subtitle'] ?? ''),
            'category' => (string) ($item['category'] ?? ($item['subtitle'] ?? '')),
            'summary' => (string) ($item['summary'] ?? ''),
            'deliverables' => (string) ($item['deliverables'] ?? ''),
            'metrics' => $this->normalizeMetrics($item['metrics'] ?? []),
            'image' => ! empty($item['image']) ? (string) $item['image'] : null,
            'project_url' => (string) ($item['project_url'] ?? ''),
        ];
    }

    private function normalizeMetrics(array $metrics): array
    {
        $clean = [];

        foreach ($metrics as $metric) {
            $value = trim((string) ($metric['value'] ?? ''));
            $label = trim((string) ($metric['label'] ?? ''));
            if ($value !== '' || $label !== '') {
                $clean[] = [
                    'value' => $value !== '' ? $value : '—',
                    'label' => $label !== '' ? $label : 'Highlight',
                ];
            }
        }

        return array_slice($clean, 0, 3);
    }

    private function storeThumbnail(UploadedFile $file, string $slug): string
    {
        $cloudUrl = $this->cloudUploader->upload($file, 'projects', $slug);
        if ($cloudUrl !== null) {
            return $cloudUrl;
        }

        // On Vercel or any read-only public/ filesystem, store a compact compressed Data URI in PostgreSQL
        $isServerless = (bool) env('VERCEL', false);
        $canWriteLocal = ! $isServerless && (
            (is_dir($this->uploadDir) && is_writable($this->uploadDir))
            || (! is_dir($this->uploadDir) && is_writable(dirname($this->uploadDir)))
        );

        if (! $canWriteLocal) {
            return $this->cloudUploader->encodeAsDataUri($file, 1000, 80);
        }

        File::ensureDirectoryExists($this->uploadDir);

        $extension = strtolower($file->getClientOriginalExtension() ?: 'png');
        $safeSlug = Str::limit($slug, 40, '');
        $filename = $safeSlug . '-' . time() . '-' . Str::lower(Str::random(4)) . '.' . $extension;

        $file->move($this->uploadDir, $filename);

        return 'images/projects/' . $filename;
    }

    private function deleteThumbnail(string $relativePath): void
    {
        if (str_starts_with($relativePath, 'data:')) {
            return;
        }

        if (str_starts_with($relativePath, 'http://') || str_starts_with($relativePath, 'https://')) {
            $this->cloudUploader->deleteIfCloudUrl($relativePath);

            return;
        }

        if (! str_starts_with($relativePath, 'images/projects/')) {
            return;
        }

        $fullPath = public_path($relativePath);
        if (File::exists($fullPath) && is_writable(dirname($fullPath))) {
            File::delete($fullPath);
        }
    }
}
