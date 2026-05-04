<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\CdkKey;
use App\Models\Listing;
use Illuminate\Http\Request;

class CdkKeyController extends Controller
{
    public function index(Request $request)
    {
        $listings = Listing::where('user_id', auth()->id())
            ->withCount(['cdkKeys as total_keys_count', 'cdkKeys as available_keys_count' => function ($q) {
                $q->where('status', 'available');
            }])
            ->latest()
            ->get();

        $keys = CdkKey::where('seller_id', auth()->id())
            ->with('listing:id,title')
            ->when($request->listing_id, function ($q) use ($request) {
                $q->where('listing_id', $request->listing_id);
            })
            ->when($request->status, function ($q) use ($request) {
                $q->where('status', $request->status);
            })
            ->latest()
            ->paginate(20);

        return view('frontend::sell.cdk-keys', compact('listings', 'keys'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'listing_id' => ['required', 'exists:listings,id'],
            'keys' => ['required', 'string'],
            'expires_at' => ['nullable', 'date', 'after:now'],
        ]);

        $listing = Listing::where('id', $request->listing_id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $rawKeys = array_filter(
            array_map('trim', explode("\n", $request->keys))
        );

        $created = 0;
        foreach ($rawKeys as $key) {
            if (strlen($key) < 3) continue;

            CdkKey::create([
                'listing_id' => $listing->id,
                'seller_id' => auth()->id(),
                'key_code' => $key,
                'status' => 'available',
                'expires_at' => $request->expires_at,
            ]);
            $created++;
        }

        notify()->success(__(':count keys added successfully!', ['count' => $created]));

        return back();
    }

    public function destroy(Request $request, CdkKey $cdkKey)
    {
        // Ownership check
        if ($cdkKey->seller_id != auth()->id()) {
            notify()->error(__('Unauthorized action!'));
            return back();
        }

        if ($cdkKey->status === 'sold') {
            notify()->error(__('Cannot delete a sold key!'));
            return back();
        }

        $cdkKey->delete();
        notify()->success(__('Key deleted successfully!'));

        return back();
    }

    public function revoke(Request $request, CdkKey $cdkKey)
    {
        if ($cdkKey->seller_id != auth()->id()) {
            notify()->error(__('Unauthorized action!'));
            return back();
        }

        if ($cdkKey->status !== 'available') {
            notify()->error(__('Only available keys can be revoked!'));
            return back();
        }

        $cdkKey->update(['status' => 'revoked']);
        notify()->success(__('Key revoked successfully!'));

        return back();
    }

    public function buyerKeys(Request $request)
    {
        $keys = CdkKey::where('buyer_id', auth()->id())
            ->where('status', 'sold')
            ->with('listing:id,title', 'order:id,order_number')
            ->latest('sold_at')
            ->paginate(20);

        return view('frontend::purchase.cdk-keys', compact('keys'));
    }
}
