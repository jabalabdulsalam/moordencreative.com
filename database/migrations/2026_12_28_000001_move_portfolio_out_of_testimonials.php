<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('portfolios', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('website_url', 255);
            $table->string('industry', 50)->nullable();
            $table->string('description', 300)->nullable();
            $table->string('screenshot_path')->nullable();
            $table->boolean('has_consent')->default(false);
            $table->boolean('is_visible')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        foreach (DB::table('testimonials')->orderBy('id')->get() as $row) {
            $screenshot = $row->screenshot_path;
            // Testimoni yang tetap ada memakai file yang sama; salin agar menghapus satu sisi tidak merusak sisi lain.
            if ($row->quote !== null && $screenshot && Storage::disk('public')->exists($screenshot)) {
                $screenshot = 'portfolios/'.basename($screenshot);
                Storage::disk('public')->copy($row->screenshot_path, $screenshot);
            }

            DB::table('portfolios')->insert([
                'name' => $row->business_name ?? $row->client_name,
                'website_url' => $row->website_url,
                'industry' => $row->industry,
                'description' => $row->description,
                'screenshot_path' => $screenshot,
                'has_consent' => $row->has_consent,
                'is_visible' => $row->is_visible,
                'sort_order' => $row->sort_order,
                'created_at' => $row->created_at,
                'updated_at' => $row->updated_at,
            ]);
        }

        DB::table('testimonials')->whereNull('quote')->delete();

        Schema::table('testimonials', function (Blueprint $table) {
            $table->text('quote')->nullable(false)->change();
            $table->dropColumn(['industry', 'description']);
        });
    }

    public function down(): void
    {
        Schema::table('testimonials', function (Blueprint $table) {
            $table->text('quote')->nullable()->change();
            $table->string('industry', 50)->nullable()->after('website_url');
            $table->string('description', 300)->nullable()->after('industry');
        });

        foreach (DB::table('portfolios')->orderBy('id')->get() as $row) {
            DB::table('testimonials')->updateOrInsert(['website_url' => $row->website_url], [
                'client_name' => $row->name,
                'industry' => $row->industry,
                'description' => $row->description,
                'has_consent' => $row->has_consent,
                'is_visible' => $row->is_visible,
                'sort_order' => $row->sort_order,
            ]);
            DB::table('testimonials')->where('website_url', $row->website_url)->whereNull('screenshot_path')
                ->update(['screenshot_path' => $row->screenshot_path]);
        }

        Schema::dropIfExists('portfolios');
    }
};
