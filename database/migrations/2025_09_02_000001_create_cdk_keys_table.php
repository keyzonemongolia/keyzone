<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('cdk_keys')) {
            Schema::create('cdk_keys', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('listing_id');
                $table->unsignedBigInteger('seller_id');
                $table->integer('order_id')->nullable();
                $table->unsignedBigInteger('buyer_id')->nullable();
                $table->text('key_code');
                $table->enum('status', ['available', 'sold', 'reserved', 'expired', 'revoked'])->default('available');
                $table->timestamp('sold_at')->nullable();
                $table->timestamp('expires_at')->nullable();
                $table->text('notes')->nullable();
                $table->timestamps();

                $table->index(['listing_id', 'status']);
                $table->index(['seller_id', 'status']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('cdk_keys');
    }
};
