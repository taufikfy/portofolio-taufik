<?php

namespace App\Services;

use Throwable;

class ContactMessageStore
{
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
            return $conn->table('contact_messages')
                ->orderByDesc('id')
                ->limit(100)
                ->get()
                ->map(fn ($row) => [
                    'id' => (int) $row->id,
                    'name' => (string) $row->name,
                    'email' => (string) $row->email,
                    'message' => (string) $row->message,
                    'is_read' => (bool) ($row->is_read ?? false),
                    'created_at' => (string) ($row->created_at ?? ''),
                ])
                ->all();
        } catch (Throwable) {
            return [];
        }
    }

    public function unreadCount(): int
    {
        $conn = $this->pg->connection();
        if ($conn === null) {
            return 0;
        }

        try {
            return (int) $conn->table('contact_messages')
                ->where('is_read', false)
                ->count();
        } catch (Throwable) {
            return 0;
        }
    }

    public function toggleRead(int $id): bool
    {
        $conn = $this->pg->connection();
        if ($conn === null) {
            return false;
        }

        try {
            $row = $conn->table('contact_messages')->where('id', $id)->first();
            if (! $row) {
                return false;
            }

            $conn->table('contact_messages')
                ->where('id', $id)
                ->update([
                    'is_read' => ! (bool) ($row->is_read ?? false),
                    'updated_at' => now()->toDateTimeString(),
                ]);

            return true;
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
            return $conn->table('contact_messages')->where('id', $id)->delete() > 0;
        } catch (Throwable) {
            return false;
        }
    }
}
