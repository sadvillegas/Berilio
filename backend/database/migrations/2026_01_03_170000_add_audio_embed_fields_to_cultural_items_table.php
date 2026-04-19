<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cultural_items', function (Blueprint $table) {
            $table->string('provider')->default('soundcloud')->after('type');
            $table->text('embed_url')->nullable()->after('image_url');
            $table->text('external_url')->nullable()->after('embed_url');
            $table->index('provider');
        });
    }

    public function down(): void
    {
        Schema::table('cultural_items', function (Blueprint $table) {
            $table->dropIndex(['provider']);
            $table->dropColumn(['provider', 'embed_url', 'external_url']);
        });
    }
};
