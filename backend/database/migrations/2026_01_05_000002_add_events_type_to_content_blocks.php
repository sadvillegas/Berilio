<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() !== 'mysql') {
            return;
        }

        DB::statement("ALTER TABLE content_blocks MODIFY COLUMN type ENUM('hero', 'cultural', 'contact', 'spotlight', 'events') NOT NULL");
    }

    public function down(): void
    {
        if (DB::getDriverName() !== 'mysql') {
            return;
        }

        DB::statement("ALTER TABLE content_blocks MODIFY COLUMN type ENUM('hero', 'cultural', 'contact', 'spotlight') NOT NULL");
    }
};
