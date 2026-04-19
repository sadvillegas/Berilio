<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('content_blocks', function (Blueprint $table) {
            $table->id();
            $table->enum('type', ['hero', 'cultural', 'contact'])->index();
            $table->string('key');
            $table->text('value')->nullable();
            $table->timestamps();
            
            // Composite unique constraint on type and key together
            $table->unique(['type', 'key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('content_blocks');
    }
};

