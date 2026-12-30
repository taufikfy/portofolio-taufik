<!-- Project Detail Modal -->
<div id="projectModal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
  <div class="modal-card">
    <button type="button" class="modal-close" id="closeProjectModal" aria-label="Close modal">✕</button>
    <span id="modalCategory" class="modal-eyebrow"></span>
    <h3 id="modalTitle"></h3>

    <div class="modal-tabs" role="tablist" aria-label="Project detail views">
      <button type="button" class="modal-tab is-active" role="tab" aria-selected="true" data-modal-tab="overview">Overview</button>
      <button type="button" class="modal-tab" role="tab" aria-selected="false" data-modal-tab="architecture">Architecture</button>
    </div>

    <div id="modalOverviewPanel">
      <p id="modalSummary" class="modal-summary"></p>
      <div class="modal-metrics" id="modalMetrics"></div>
      @include('partials.gradcam-demo')
      @include('partials.bertopic-demo')
    </div>

    @include('partials.project-architecture')

    <div class="modal-footer-row">
      <span id="modalDeliverables" class="modal-deliverables"></span>
      <div class="modal-actions">
        <a id="modalProjectLink" href="#" target="_blank" rel="noreferrer" class="btn-outline-pill hidden">View Project ↗</a>
        <button type="button" id="modalInquireBtn" class="btn-dark-pill">Discuss Similar Project</button>
      </div>
    </div>
  </div>
</div>

<!-- Contact Modal -->
<div id="contactModal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="contactModalTitle">
  <div class="modal-card">
    <button type="button" class="modal-close" id="closeContactModal" aria-label="Close contact dialog">✕</button>
    <span class="modal-eyebrow">DIRECT CONTACT</span>
    <h3 id="contactModalTitle">Connect with {{ $profile['name'] }}</h3>
    <p class="modal-summary">Open to Software Engineering, Applied AI/ML, and Data roles—reach out directly, chat on WhatsApp, or copy my email below.</p>
    <form id="contactForm" class="contact-form" action="{{ route('contact.store') }}" method="POST">
      @csrf
      <div class="hidden" aria-hidden="true">
        <label>
          <span>Website</span>
          <input type="text" name="website" tabindex="-1" autocomplete="off" />
        </label>
      </div>
      <div class="form-row">
        <label>
          <span>Your Name</span>
          <input type="text" name="name" required placeholder="Alex Morgan" />
        </label>
        <label>
          <span>Email Address</span>
          <input type="email" name="email" required placeholder="alex@company.com" />
        </label>
      </div>
      <label>
        <span>Message / Opportunity</span>
        <textarea name="message" rows="3" minlength="10" required placeholder="Hi Taufik, we'd love to discuss an AI / Software Engineering opportunity..."></textarea>
      </label>
      <div class="contact-form-actions">
        <a href="{{ $profile['whatsapp_url'] }}" target="_blank" rel="noreferrer" class="btn-outline-pill">WhatsApp</a>
        <button type="button" id="copyEmailBtn" data-email="{{ $profile['email'] }}" class="btn-outline-pill">Copy Email</button>
        <button type="submit" class="btn-dark-pill">Send Message</button>
      </div>
      <p id="contactStatus" class="contact-status" aria-live="polite"></p>
    </form>
  </div>
</div>
