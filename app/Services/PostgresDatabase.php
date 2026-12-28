<?php

namespace App\Services;

use Illuminate\Database\ConnectionInterface;
use Illuminate\Support\Facades\DB;
use Throwable;

class PostgresDatabase
{
    private ?bool $available = null;
    private ?string $lastError = null;
    private bool $schemaEnsured = false;

    public function databaseName(): string
    {
        return (string) config('database.connections.pgsql.database', 'taufik_portfolio');
    }

    public function isAvailable(): bool
    {
        if ($this->available !== null) {
            return $this->available;
        }

        if (config('database.default') !== 'pgsql') {
            $this->lastError = 'DB_CONNECTION bukan pgsql';
            $this->available = false;

            return false;
        }

        if (! extension_loaded('pdo_pgsql')) {
            $this->lastError = 'Ekstensi PHP pdo_pgsql belum aktif';
            $this->available = false;

            return false;
        }

        try {
            $conn = DB::connection('pgsql');
            $conn->getPdo();
            $this->available = true;
            $this->lastError = null;
        } catch (Throwable $e) {
            $this->available = false;
            $this->lastError = $this->friendlyError($e->getMessage());
        }

        return $this->available;
    }

    public function connection(): ?ConnectionInterface
    {
        if (! $this->isAvailable()) {
            return null;
        }

        return DB::connection('pgsql');
    }

    public function ensureSchema(?ConnectionInterface $conn = null, bool $force = false): void
    {
        if ($this->schemaEnsured && ! $force) {
            return;
        }

        $marker = sys_get_temp_dir() . '/taufik_pg_schema_v3_' . md5($this->databaseName()) . '.ok';
        if (! $force && is_file($marker)) {
            $this->schemaEnsured = true;

            return;
        }

        $conn ??= $this->connection();
        if ($conn === null) {
            return;
        }

        $this->ensureTables($conn, $force);
        @file_put_contents($marker, (string) time());
    }

    public function isMissingSchemaError(Throwable $e): bool
    {
        $msg = $e->getMessage();

        return str_contains($msg, '42P01')
            || str_contains($msg, '42703')
            || str_contains($msg, '22001')
            || str_contains($msg, 'Undefined table')
            || str_contains($msg, 'does not exist')
            || str_contains($msg, 'value too long');
    }

    public function status(): array
    {
        if ($this->isAvailable()) {
            return [
                'mode' => 'pgsql',
                'connected' => true,
                'database' => $this->databaseName(),
                'message' => 'PostgreSQL Connected (' . $this->databaseName() . ')',
            ];
        }

        return [
            'mode' => 'json',
            'connected' => false,
            'database' => $this->databaseName(),
            'message' => 'PostgreSQL belum terhubung (fallback ke JSON) — ' . ($this->lastError ?? 'cek DB_DATABASE & DB_PASSWORD di .env'),
        ];
    }

    public function reset(): void
    {
        $this->available = null;
        $this->lastError = null;
        $this->schemaEnsured = false;
        DB::purge('pgsql');
    }

    private function ensureTables(ConnectionInterface $conn, bool $force = false): void
    {
        if ($this->schemaEnsured && ! $force) {
            return;
        }

        $conn->unprepared("
            CREATE TABLE IF NOT EXISTS projects (
                id VARCHAR(80) PRIMARY KEY,
                slug VARCHAR(160) NOT NULL,
                filter VARCHAR(20) NOT NULL DEFAULT 'ai',
                title VARCHAR(200) NOT NULL,
                subtitle VARCHAR(250) NOT NULL,
                category VARCHAR(250) NOT NULL DEFAULT '',
                summary TEXT NOT NULL,
                deliverables TEXT NOT NULL DEFAULT '',
                metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
                image TEXT NULL,
                project_url TEXT NOT NULL DEFAULT '',
                sort_order INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMP NULL,
                updated_at TIMESTAMP NULL
            );

            ALTER TABLE projects ALTER COLUMN slug TYPE VARCHAR(160);
            ALTER TABLE projects ALTER COLUMN title TYPE VARCHAR(200);
            ALTER TABLE projects ALTER COLUMN subtitle TYPE VARCHAR(250);
            ALTER TABLE projects ALTER COLUMN category TYPE VARCHAR(250);
            ALTER TABLE projects ALTER COLUMN deliverables TYPE TEXT;
            ALTER TABLE projects ALTER COLUMN image TYPE TEXT;
            ALTER TABLE projects ALTER COLUMN project_url TYPE TEXT;

            CREATE TABLE IF NOT EXISTS experiences (
                id VARCHAR(80) PRIMARY KEY,
                org VARCHAR(180) NOT NULL,
                role VARCHAR(220) NOT NULL,
                summary TEXT NOT NULL,
                icon VARCHAR(30) NOT NULL DEFAULT 'hex',
                logo TEXT NULL,
                logo_alt VARCHAR(220) NOT NULL DEFAULT '',
                sort_order INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMP NULL,
                updated_at TIMESTAMP NULL
            );

            ALTER TABLE experiences ALTER COLUMN logo TYPE TEXT;

            CREATE TABLE IF NOT EXISTS skills (
                id VARCHAR(80) PRIMARY KEY,
                title VARCHAR(120) NOT NULL,
                description TEXT NOT NULL,
                icon VARCHAR(30) NOT NULL DEFAULT 'dev',
                sort_order INTEGER NOT NULL DEFAULT 0,
                created_at TIMESTAMP NULL,
                updated_at TIMESTAMP NULL
            );

            CREATE TABLE IF NOT EXISTS contact_messages (
                id BIGSERIAL PRIMARY KEY,
                name VARCHAR(120) NOT NULL,
                email VARCHAR(160) NOT NULL,
                message TEXT NOT NULL,
                is_read BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP NULL,
                updated_at TIMESTAMP NULL
            );

            ALTER TABLE contact_messages
            ADD COLUMN IF NOT EXISTS is_read BOOLEAN NOT NULL DEFAULT FALSE;

            CREATE TABLE IF NOT EXISTS portfolio_events (
                id BIGSERIAL PRIMARY KEY,
                event_type VARCHAR(40) NOT NULL,
                target VARCHAR(160) NOT NULL DEFAULT '',
                meta VARCHAR(255) NOT NULL DEFAULT '',
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE INDEX IF NOT EXISTS idx_portfolio_events_type_created
            ON portfolio_events (event_type, created_at DESC);
        ");

        $this->schemaEnsured = true;
    }

    private function friendlyError(string $raw): string
    {
        if (str_contains($raw, 'password authentication failed') || str_contains($raw, 'no password supplied')) {
            return 'Password PostgreSQL belum cocok — isi DB_PASSWORD di .env';
        }

        if (str_contains($raw, 'does not exist')) {
            return 'Database "' . $this->databaseName() . '" belum dibuat di PostgreSQL';
        }

        if (str_contains($raw, 'Connection refused') || str_contains($raw, 'could not connect')) {
            return 'Service PostgreSQL belum berjalan di ' . config('database.connections.pgsql.host') . ':' . config('database.connections.pgsql.port');
        }

        return 'Cek konfigurasi DB_* di .env (' . trim(strtok($raw, "\n")) . ')';
    }
}
