<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('number')->unique();
            $table->string('status')->default('baru')->index();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('template_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('package_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('name');
            $table->string('whatsapp', 20);
            $table->string('email');
            $table->string('business_name');
            $table->text('business_profile');
            $table->text('goals');
            $table->json('pages');
            $table->text('pages_note')->nullable();
            $table->string('domain')->nullable();
            $table->text('style_preferences')->nullable();
            $table->string('materials_url', 500)->nullable();
            $table->string('timeline')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('consented_at');
            $table->text('internal_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
