<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->nullable()->index();
            $table->string('whatsapp', 20)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('websites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained()->cascadeOnDelete();
            $table->string('domain')->unique();
            $table->string('package')->nullable();
            $table->date('domain_expires_at')->nullable()->index();
            $table->date('hosting_expires_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('reminder_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_id')->constrained()->cascadeOnDelete();
            $table->string('kind', 10);
            $table->date('expires_on');
            $table->unsignedTinyInteger('threshold');
            $table->timestamp('sent_at');
            $table->unique(['website_id', 'kind', 'expires_on', 'threshold']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reminder_logs');
        Schema::dropIfExists('websites');
        Schema::dropIfExists('clients');
    }
};
