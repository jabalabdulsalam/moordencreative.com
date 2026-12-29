<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $current = DB::table('settings')->where('key', 'hours')->value('value');

        // Jangan menimpa jam layanan asli yang sudah diisi admin.
        if ($current !== null && $current !== '' && ! str_contains($current, '(contoh)')) {
            return;
        }

        DB::table('settings')->updateOrInsert(['key' => 'hours'], ['value' => 'Senin–Jumat, 09.00–17.00 WIB', 'created_at' => now(), 'updated_at' => now()]);
        Cache::forget('settings');
    }
};
