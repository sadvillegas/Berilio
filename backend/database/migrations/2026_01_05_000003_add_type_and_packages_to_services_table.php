<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('type')->default('events')->after('description');
            $table->json('packages')->nullable()->after('icon_name');
            $table->index('type');
        });

        DB::table('services')
            ->where('order', '<', 3)
            ->update(['type' => 'events']);

        DB::table('services')
            ->where('order', '>=', 3)
            ->update(['type' => 'music']);
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropIndex(['type']);
            $table->dropColumn(['type', 'packages']);
        });
    }
};
