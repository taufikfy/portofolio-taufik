<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Throwable;

class ContactMessageStore
{
    private const UNREAD_CACHE_KEY = 'admin_unread_messages_count_v1';
    private ?int $memoryUnreadCount = null;

    public function __construct(private readonly PostgresDatabase $pg)
    {
    }

    public function all(): array
    {
        $conn = $this->pg->connection();
        if ($conn === null) {
            return [];
        }

        try {
            $rows = $conn->table('contact_messages')
                ->orderByDesc('id')
                ->limit(100)
                ->get();
        } catch (Throwable $e) {
            if ($this->pg->isMissingSchemaError($e)) {
                try {
                    $this->pg->ensureSchema($conn);
                    $rows = $conn->table('contact_messages')
                        ->orderByDesc('id')
                        ->limit(100)
                        ->get();
                } catch (Throwable) {
                    return [];
                }
            } else {
                return [];
            }
        }

        $unread = 0;
        $messages = $rows->map(function ($row) use (&$unread) {
            $isRead = (bool) ($row->is_read ?? false);
            if (! $isRead) {
                $unread++;
            }

            return [
                'id' => (int) $row->id,
                'name' => (string) $row->name,
                'email' => (string) $row->email,
                'message' => (string) $row->message,
                'is_read' => $isRead,
                'created_at' => (string) ($row->created_at ?? ''),
            ];
        })->all();

        $this->memoryUnreadCount = $unread;
        Cache::put(self::UNREAD_CACHE_KEY, $unread, 30);

        return $messages;
    }

    public function unreadCount(): int
    {
        if ($this->memoryUnreadCount !== null) {
            return $this->memoryUnreadCount;
        }

        $cached = Cache::get(self::UNREAD_CACHE_KEY);
        if (is_int($cached)) {
            $this->memoryUnreadCount = $cached;

            return $cached;
        }

        $conn = $this->pg->connection();
        if ($conn === null) {
            return 0;
        }

        try {
            $count = (int) $conn->table('contact_messages')
                ->where('is_read', false)
                ->count();
        } catch (Throwable $e) {
            if ($this->pg->isMissingSchemaError($e)) {
                try {
                    $this->pg->ensureSchema($conn);
                    $count = (int) $conn->table('contact_messages')
                        ->where('is_read', false)
                        ->count();
                } catch (Throwable) {
                    return 0;
                }
            } else {
                return 0;
            }
        }

        $this->memoryUnreadCount = $count;
        Cache::put(self::UNREAD_CACHE_KEY, $count, 30);

        return $count;
    }

    public function invalidateUnreadCache(): void
    {
        $this->memoryUnreadCount = null;
        Cache::forget(self::UNREAD_CACHE_KEY);
    }

    public function toggleRead(int $id): bool
    {
        $conn = $this->pg->connection();
        if ($conn === null) {
            return false;
        }

        try {
            $affected = $conn->update(
                'UPDATE contact_messages SET is_read = NOT COALESCE(is_read, FALSE), updated_at = ? WHERE id = ?',
                [now()->toDateTimeString(), $id]
            );
            $this->invalidateUnreadCache();

            return $affected > 0;
        } catch (Throwable) {
            return false;
        }
    }

    public function delete(int $id): bool
    {
        $conn = $this->pg->connection();
        if ($conn === null) {
            return false;
        }

        try {
            $deleted = $conn->table('contact_messages')->where('id', $id)->delete() > 0;
            if ($deleted) {
                $this->invalidateUnreadCache();
            }

            return $deleted;
        } catch (Throwable) {
            return false;
        }
    }
}
