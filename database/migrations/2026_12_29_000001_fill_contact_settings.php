<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const PLACEHOLDERS = ['', '6280000000000', 'halo@moordencreative.test', 'halo@moordencreative.com'];

    public function up(): void
    {
        $values = [
            'whatsapp' => '6285172172808',
            'contact_email' => 'hello@moordencreative.com',
            'address' => 'Simpang Peut, Kec. Kuala, Kab. Nagan Raya, Aceh',
        ];

        foreach ($values as $key => $value) {
            $current = DB::table('settings')->where('key', $key)->value('value');

            // Jangan menimpa kontak asli yang sudah diisi admin.
            if ($current !== null && ! in_array($current, self::PLACEHOLDERS, true)) {
                continue;
            }

            DB::table('settings')->updateOrInsert(['key' => $key], ['value' => $value, 'created_at' => now(), 'updated_at' => now()]);
        }

        Cache::forget('settings');
    }
};
