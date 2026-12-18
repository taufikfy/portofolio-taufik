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
    window.__PORTFOLIO_META__ = {
      email: @json($profile['email']),
      cvUrl: @json(route('cv.download')),
      linkedinUrl: @json($profile['linkedin_url']),
    };
  </script>
@endpush
