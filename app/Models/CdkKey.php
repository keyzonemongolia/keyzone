<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CdkKey extends Model
{
    protected $fillable = [
        'listing_id',
        'seller_id',
        'order_id',
        'buyer_id',
        'key_code',
        'status',
        'sold_at',
        'expires_at',
        'notes',
    ];

    protected $casts = [
        'sold_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    protected $hidden = [
        'key_code',
    ];

    public function listing()
    {
        return $this->belongsTo(Listing::class);
    }

    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function buyer()
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function scopeAvailable($query)
    {
        return $query->where('status', 'available');
    }

    public function scopeForListing($query, $listingId)
    {
        return $query->where('listing_id', $listingId);
    }

    public function markAsSold(int $orderId, int $buyerId): self
    {
        $this->update([
            'status' => 'sold',
            'order_id' => $orderId,
            'buyer_id' => $buyerId,
            'sold_at' => now(),
        ]);

        return $this;
    }
}
