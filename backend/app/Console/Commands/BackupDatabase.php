<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class BackupDatabase extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'db:backup
                            {--keep-days=7 : Number of days to keep old backups}
                            {--compress : Compress the backup file with gzip}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Backup the database to storage/app/backups directory';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Starting database backup...');

        $connection = config('database.default');
        $dbConfig = config("database.connections.{$connection}");

        // Validate database configuration
        if (!$dbConfig) {
            $this->error("Database connection '{$connection}' not configured.");
            return self::FAILURE;
        }

        // Generate backup filename
        $timestamp = date('Y-m-d_H-i-s');
        $database = $dbConfig['database'];
        $filename = "backup_{$database}_{$timestamp}.sql";
        $backupPath = storage_path('app/backups');

        // Ensure backup directory exists
        if (!file_exists($backupPath)) {
            mkdir($backupPath, 0755, true);
            $this->info("Created backup directory: {$backupPath}");
        }

        $fullPath = "{$backupPath}/{$filename}";

        try {
            // Perform backup based on database driver
            match ($dbConfig['driver']) {
                'mysql' => $this->backupMySQL($dbConfig, $fullPath),
                'pgsql' => $this->backupPostgreSQL($dbConfig, $fullPath),
                'sqlite' => $this->backupSQLite($dbConfig, $fullPath),
                default => throw new \Exception("Backup not supported for driver: {$dbConfig['driver']}")
            };

            // Compress if option is set
            if ($this->option('compress')) {
                $this->compressBackup($fullPath);
                $fullPath .= '.gz';
                $filename .= '.gz';
            }

            // Verify backup file was created
            if (!file_exists($fullPath)) {
                throw new \Exception('Backup file was not created');
            }

            $fileSize = $this->formatBytes(filesize($fullPath));
            $this->info("✓ Backup created successfully: {$filename}");
            $this->info("  Size: {$fileSize}");
            $this->info("  Location: {$fullPath}");

            // Clean up old backups
            $keepDays = (int) $this->option('keep-days');
            $cleaned = $this->cleanOldBackups($backupPath, $keepDays);

            if ($cleaned > 0) {
                $this->info("✓ Removed {$cleaned} old backup(s) older than {$keepDays} days");
            }

            return self::SUCCESS;

        } catch (\Exception $e) {
            $this->error('Backup failed: ' . $e->getMessage());
            return self::FAILURE;
        }
    }

    /**
     * Backup MySQL database
     */
    protected function backupMySQL(array $config, string $outputPath): void
    {
        $host = $config['host'] ?? '127.0.0.1';
        $port = $config['port'] ?? 3306;
        $username = $config['username'] ?? '';
        $password = $config['password'] ?? '';
        $database = $config['database'];

        $command = sprintf(
            'mysqldump --host=%s --port=%s --user=%s --password=%s %s > %s 2>&1',
            escapeshellarg($host),
            escapeshellarg($port),
            escapeshellarg($username),
            escapeshellarg($password),
            escapeshellarg($database),
            escapeshellarg($outputPath)
        );

        exec($command, $output, $returnCode);

        if ($returnCode !== 0) {
            throw new \Exception('mysqldump failed: ' . implode("\n", $output));
        }
    }

    /**
     * Backup PostgreSQL database
     */
    protected function backupPostgreSQL(array $config, string $outputPath): void
    {
        $host = $config['host'] ?? '127.0.0.1';
        $port = $config['port'] ?? 5432;
        $username = $config['username'] ?? '';
        $database = $config['database'];

        // PostgreSQL uses PGPASSWORD environment variable
        $password = $config['password'] ?? '';
        putenv("PGPASSWORD={$password}");

        $command = sprintf(
            'pg_dump --host=%s --port=%s --username=%s --file=%s %s 2>&1',
            escapeshellarg($host),
            escapeshellarg($port),
            escapeshellarg($username),
            escapeshellarg($outputPath),
            escapeshellarg($database)
        );

        exec($command, $output, $returnCode);
        putenv('PGPASSWORD'); // Clear the password

        if ($returnCode !== 0) {
            throw new \Exception('pg_dump failed: ' . implode("\n", $output));
        }
    }

    /**
     * Backup SQLite database
     */
    protected function backupSQLite(array $config, string $outputPath): void
    {
        $sourcePath = $config['database'];

        if (!file_exists($sourcePath)) {
            throw new \Exception("SQLite database file not found: {$sourcePath}");
        }

        if (!copy($sourcePath, $outputPath)) {
            throw new \Exception('Failed to copy SQLite database file');
        }
    }

    /**
     * Compress backup file with gzip
     */
    protected function compressBackup(string $filePath): void
    {
        $this->info('Compressing backup...');

        $command = sprintf('gzip %s 2>&1', escapeshellarg($filePath));
        exec($command, $output, $returnCode);

        if ($returnCode !== 0) {
            $this->warn('Compression failed: ' . implode("\n", $output));
        } else {
            $this->info('✓ Backup compressed');
        }
    }

    /**
     * Remove backup files older than specified days
     */
    protected function cleanOldBackups(string $backupPath, int $keepDays): int
    {
        $files = glob("{$backupPath}/backup_*.sql*");
        $cutoffTime = time() - ($keepDays * 24 * 60 * 60);
        $removed = 0;

        foreach ($files as $file) {
            if (filemtime($file) < $cutoffTime) {
                if (unlink($file)) {
                    $removed++;
                    $this->line("  Removed: " . basename($file));
                }
            }
        }

        return $removed;
    }

    /**
     * Format bytes to human-readable size
     */
    protected function formatBytes(int $bytes, int $precision = 2): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];

        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }

        return round($bytes, $precision) . ' ' . $units[$i];
    }
}
