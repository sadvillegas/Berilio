<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->index();
            $table->string('company')->nullable();
            $table->string('phone')->nullable();
            $table->enum('interest_type', ['event', 'music', 'other']);
            $table->string('project_type')->nullable();
            $table->date('event_date')->nullable();
            $table->string('budget')->nullable();
            $table->text('message');
            $table->enum('source', ['express', 'full_form'])->default('express');
            $table->enum('status', ['new', 'contacted', 'qualified', 'closed'])->default('new')->index();
            $table->json('metadata')->nullable();
            $table->timestamps();
            
            $table->index(['status', 'created_at']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inquiries');
    }
};




