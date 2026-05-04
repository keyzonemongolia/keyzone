@extends('frontend::layouts.user')
@section('title', __('CDK Key Management'))

@section('content')
<div class="container-fluid">
    <div class="row">
        <div class="col-12">
            <div class="card mb-4">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <h5 class="mb-0">{{ __('CDK Key Management') }}</h5>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addKeysModal">
                        <i class="fas fa-plus"></i> {{ __('Add Keys') }}
                    </button>
                </div>
                <div class="card-body">
                    <!-- Stats -->
                    <div class="row mb-4">
                        @foreach($listings as $listing)
                        <div class="col-md-4 col-sm-6 mb-3">
                            <div class="card h-100" style="border-left: 3px solid var(--kz-accent-purple, #7B1FA2);">
                                <div class="card-body py-3">
                                    <h6 class="mb-1">{{ Str::limit($listing->title, 30) }}</h6>
                                    <div class="d-flex gap-3">
                                        <small>{{ __('Total') }}: <strong>{{ $listing->total_keys_count }}</strong></small>
                                        <small style="color: var(--kz-accent-green, #4CAF50);">{{ __('Available') }}: <strong>{{ $listing->available_keys_count }}</strong></small>
                                    </div>
                                </div>
                            </div>
                        </div>
                        @endforeach
                    </div>

                    <!-- Filters -->
                    <form method="GET" class="row mb-3 g-2">
                        <div class="col-md-4">
                            <select name="listing_id" class="form-select">
                                <option value="">{{ __('All Listings') }}</option>
                                @foreach($listings as $listing)
                                <option value="{{ $listing->id }}" {{ request('listing_id') == $listing->id ? 'selected' : '' }}>
                                    {{ Str::limit($listing->title, 40) }}
                                </option>
                                @endforeach
                            </select>
                        </div>
                        <div class="col-md-3">
                            <select name="status" class="form-select">
                                <option value="">{{ __('All Status') }}</option>
                                <option value="available" {{ request('status') == 'available' ? 'selected' : '' }}>{{ __('Available') }}</option>
                                <option value="sold" {{ request('status') == 'sold' ? 'selected' : '' }}>{{ __('Sold') }}</option>
                                <option value="reserved" {{ request('status') == 'reserved' ? 'selected' : '' }}>{{ __('Reserved') }}</option>
                                <option value="expired" {{ request('status') == 'expired' ? 'selected' : '' }}>{{ __('Expired') }}</option>
                                <option value="revoked" {{ request('status') == 'revoked' ? 'selected' : '' }}>{{ __('Revoked') }}</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <button type="submit" class="btn btn-outline-primary w-100">{{ __('Filter') }}</button>
                        </div>
                    </form>

                    <!-- Keys Table -->
                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>{{ __('Listing') }}</th>
                                    <th>{{ __('Key Code') }}</th>
                                    <th>{{ __('Status') }}</th>
                                    <th>{{ __('Expires') }}</th>
                                    <th>{{ __('Actions') }}</th>
                                </tr>
                            </thead>
                            <tbody>
                                @forelse($keys as $key)
                                <tr>
                                    <td>{{ $key->id }}</td>
                                    <td>{{ Str::limit($key->listing->title ?? '-', 30) }}</td>
                                    <td>
                                        @if($key->status === 'available')
                                            <code>{{ Str::mask($key->key_code, '*', 4, -4) }}</code>
                                        @else
                                            <code>{{ Str::mask($key->key_code, '*', 2) }}</code>
                                        @endif
                                    </td>
                                    <td>
                                        @switch($key->status)
                                            @case('available')
                                                <span class="badge bg-success">{{ __('Available') }}</span>
                                                @break
                                            @case('sold')
                                                <span class="badge bg-primary">{{ __('Sold') }}</span>
                                                @break
                                            @case('reserved')
                                                <span class="badge bg-warning">{{ __('Reserved') }}</span>
                                                @break
                                            @case('expired')
                                                <span class="badge bg-secondary">{{ __('Expired') }}</span>
                                                @break
                                            @case('revoked')
                                                <span class="badge bg-danger">{{ __('Revoked') }}</span>
                                                @break
                                        @endswitch
                                    </td>
                                    <td>{{ $key->expires_at ? $key->expires_at->format('Y-m-d') : '-' }}</td>
                                    <td>
                                        @if($key->status === 'available')
                                        <form action="{{ route('seller.cdk.revoke', $key->id) }}" method="POST" class="d-inline">
                                            @csrf
                                            <button type="submit" class="btn btn-sm btn-outline-warning" onclick="return confirm('{{ __('Are you sure?') }}')">
                                                {{ __('Revoke') }}
                                            </button>
                                        </form>
                                        @endif
                                        @if(in_array($key->status, ['available', 'revoked', 'expired']))
                                        <form action="{{ route('seller.cdk.destroy', $key->id) }}" method="POST" class="d-inline">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" class="btn btn-sm btn-outline-danger" onclick="return confirm('{{ __('Delete this key?') }}')">
                                                {{ __('Delete') }}
                                            </button>
                                        </form>
                                        @endif
                                    </td>
                                </tr>
                                @empty
                                <tr>
                                    <td colspan="6" class="text-center py-4">{{ __('No keys found') }}</td>
                                </tr>
                                @endforelse
                            </tbody>
                        </table>
                    </div>
                    {{ $keys->links() }}
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Add Keys Modal -->
<div class="modal fade" id="addKeysModal" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <form action="{{ route('seller.cdk.store') }}" method="POST">
                @csrf
                <div class="modal-header">
                    <h5 class="modal-title">{{ __('Add CDK Keys') }}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="mb-3">
                        <label class="form-label">{{ __('Select Listing') }}</label>
                        <select name="listing_id" class="form-select" required>
                            <option value="">{{ __('Choose...') }}</option>
                            @foreach($listings as $listing)
                            <option value="{{ $listing->id }}">{{ $listing->title }}</option>
                            @endforeach
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">{{ __('Keys (one per line)') }}</label>
                        <textarea name="keys" class="form-control" rows="10" placeholder="XXXXX-XXXXX-XXXXX&#10;YYYYY-YYYYY-YYYYY&#10;ZZZZZ-ZZZZZ-ZZZZZ" required></textarea>
                        <small class="text-muted">{{ __('Enter each key on a separate line') }}</small>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">{{ __('Expiration Date (optional)') }}</label>
                        <input type="date" name="expires_at" class="form-control">
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">{{ __('Cancel') }}</button>
                    <button type="submit" class="btn btn-primary">{{ __('Add Keys') }}</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
