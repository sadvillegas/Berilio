<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Fixes the unique constraint on content_blocks to be composite (type + key) instead of just key.
     */
    public function up(): void
    {
        // For SQLite, we need to recreate the table
        if (DB::getDriverName() === 'sqlite') {
            // Drop the old unique index if it exists
            Schema::table('content_blocks', function (Blueprint $table) {
                // SQLite doesn't support dropping unique constraints easily
                // So we'll recreate the table
            });
            
            // Recreate table with correct constraint
            Schema::dropIfExists('content_blocks');
            Schema::create('content_blocks', function (Blueprint $table) {
                $table->id();
                $table->enum('type', ['hero', 'cultural', 'contact', 'spotlight', 'events'])->index();
                $table->string('key');
                $table->text('value')->nullable();
                $table->timestamps();
                
                // Composite unique constraint on type and key together
                $table->unique(['type', 'key']);
            });
        } else {
            // For MySQL/PostgreSQL, we can alter the table
            $this->dropIndexIfExists('content_blocks', 'content_blocks_key_unique');

            if (!$this->indexExists('content_blocks', 'content_blocks_type_key_unique')) {
                Schema::table('content_blocks', function (Blueprint $table) {
                    $table->unique(['type', 'key']);
                });
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            Schema::dropIfExists('content_blocks');
            Schema::create('content_blocks', function (Blueprint $table) {
                $table->id();
                $table->enum('type', ['hero', 'cultural', 'contact'])->index();
                $table->string('key')->unique();
                $table->text('value')->nullable();
                $table->timestamps();
            });
        } else {
            $this->dropIndexIfExists('content_blocks', 'content_blocks_type_key_unique');

            if (!$this->indexExists('content_blocks', 'content_blocks_key_unique')) {
                Schema::table('content_blocks', function (Blueprint $table) {
                    $table->unique(['key']);
                });
            }
        }
    }

    private function indexExists(string $table, string $indexName): bool
    {
        $driver = DB::getDriverName();

        if ($driver === 'mysql') {
            return !empty(DB::select(
                "SHOW INDEX FROM {$table} WHERE Key_name = ?",
                [$indexName]
            ));
        }

        if ($driver === 'pgsql') {
            return !empty(DB::select(
                'SELECT 1 FROM pg_indexes WHERE tablename = ? AND indexname = ? LIMIT 1',
                [$table, $indexName]
            ));
        }

        return false;
    }

    private function dropIndexIfExists(string $table, string $indexName): void
    {
        if (!$this->indexExists($table, $indexName)) {
            return;
        }

        $driver = DB::getDriverName();

        if ($driver === 'mysql') {
            DB::statement("ALTER TABLE {$table} DROP INDEX {$indexName}");
            return;
        }

        if ($driver === 'pgsql') {
            DB::statement("DROP INDEX {$indexName}");
        }
    }
};
