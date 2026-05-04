@extends('frontend::layouts.user')
@section('title', __('My CDK Keys'))

@section('content')
<div class="container-fluid">
    <div class="row">
        <div class="col-12">
            <div class="card">
                <div class="card-header">
                    <h5 class="mb-0">{{ __('My CDK Keys') }}</h5>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>{{ __('Listing') }}</th>
                                    <th>{{ __('Order') }}</th>
                                    <th>{{ __('Key Code') }}</th>
                                    <th>{{ __('Purchased') }}</th>
                                </tr>
                            </thead>
                            <tbody>
                                @forelse($keys as $key)
                                <tr>
                                    <td>{{ $key->listing->title ?? '-' }}</td>
                                    <td>#{{ $key->order->order_number ?? '-' }}</td>
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <code id="key-{{ $key->id }}" class="user-select-all">{{ $key->key_code }}</code>
                                            <button type="button" class="btn btn-sm btn-outline-primary copy-btn" data-key="{{ $key->key_code }}" title="{{ __('Copy') }}">
                                                <i class="fas fa-copy"></i>
                                            </button>
                                        </div>
                                    </td>
                                    <td>{{ $key->sold_at ? $key->sold_at->format('Y-m-d H:i') : '-' }}</td>
                                </tr>
                                @empty
                                <tr>
                                    <td colspan="4" class="text-center py-4">{{ __('No keys found') }}</td>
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

@push('script')
<script>
document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        navigator.clipboard.writeText(this.dataset.key).then(() => {
            this.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(() => { this.innerHTML = '<i class="fas fa-copy"></i>'; }, 2000);
        });
    });
});
</script>
@endpush
@endsection
