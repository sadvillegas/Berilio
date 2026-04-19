<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cultural_items', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('artist');
            $table->string('catalog_number')->unique();
            $table->string('format');
            $table->enum('type', ['release', 'mix'])->index();
            $table->string('image_url');
            $table->string('link')->nullable();
            $table->integer('order')->default(0);
            $table->timestamps();
            
            $table->index(['type', 'order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cultural_items');
    }
};




