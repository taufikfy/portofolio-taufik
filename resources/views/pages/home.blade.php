@extends('layouts.app')

@section('content')
  @include('partials.hero')
  @include('partials.about')
  @include('partials.skills')
  @include('partials.projects')
  @include('partials.experience')
  @include('partials.faq')
@endsection

@push('scripts')
  <script>
    window.__PORTFOLIO_PROJECTS__ = @json($projects);
  </script>
@endpush
