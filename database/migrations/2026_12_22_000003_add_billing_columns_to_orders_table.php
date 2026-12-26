<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->unsignedBigInteger('agreed_price')->nullable()->after('internal_notes');
            $table->unsignedBigInteger('down_payment')->nullable()->after('agreed_price');
            $table->date('down_payment_paid_at')->nullable()->after('down_payment');
            $table->unsignedBigInteger('final_payment')->nullable()->after('down_payment_paid_at');
            $table->date('final_payment_paid_at')->nullable()->after('final_payment');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['agreed_price', 'down_payment', 'down_payment_paid_at', 'final_payment', 'final_payment_paid_at']);
        });
    }
};
