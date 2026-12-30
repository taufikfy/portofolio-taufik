<!-- FAQ Section -->
<section id="faq" class="faq section-pad">
  <div class="container faq-grid">
    <div class="faq-left">
      <h2 class="section-title">Frequently Asked<br/><em class="serif-italic">Questions</em></h2>
      <p class="faq-sub">Key highlights on my education, technical stack, research publications, and availability for new opportunities.</p>
    </div>

    <div class="faq-list" id="faqList">
      @foreach($faqs as $index => $faq)
        <div class="faq-item {{ $index === 0 ? 'active' : '' }}">
          <button type="button" class="faq-trigger" aria-expanded="{{ $index === 0 ? 'true' : 'false' }}">
            <span class="faq-q-wrap">
              <span class="faq-num" aria-hidden="true">{{ str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT) }}</span>
              <span>{{ $faq['question'] }}</span>
            </span>
            <svg class="faq-chevron" viewBox="0 0 16 16" fill="none"><path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div class="faq-panel">
            <p>{{ $faq['answer'] }}</p>
          </div>
        </div>
      @endforeach
    </div>
  </div>
</section>
