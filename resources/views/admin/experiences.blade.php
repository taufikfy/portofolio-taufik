<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Manage Experience — {{ $profile['short_name'] }}© Admin</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('css/admin.css') }}?v=6" />
</head>
<body>
  @include('admin.partials.topbar', ['activeTab' => 'experiences', 'previewHash' => 'experience'])

  <main class="admin-main">
    <div class="admin-container">
      <div class="admin-header">
        <div>
          <span class="eyebrow-pill"><span class="status-dot" aria-hidden="true"></span>CONTENT MANAGER</span>
          <h1>Kelola <em class="serif-italic">Experience</em> &amp; Leadership</h1>
        </div>
        <p>Tambah pengalaman magang, bootcamp, organisasi, atau pekerjaan baru lengkap dengan logo instansi dan urutannya.</p>
      </div>

      @if(session('status'))
        <div class="alert alert-success">{{ session('status') }}</div>
      @endif

      @if(session('error'))
        <div class="alert alert-error">{{ session('error') }}</div>
      @endif

      @if($errors->any())
        <div class="alert alert-error">
          <strong>Periksa input kamu:</strong>
          <ul>
            @foreach($errors->all() as $error)
              <li>{{ $error }}</li>
            @endforeach
          </ul>
        </div>
      @endif

      @php
        $isEdit = $editingExperience !== null;
        $formAction = $isEdit
          ? route('admin.experiences.update', ['id' => $editingExperience['id']])
          : route('admin.experiences.store');
        $selectedIcon = old('icon', $editingExperience['icon'] ?? 'hex');
      @endphp

      <div class="admin-layout">
        <!-- Left Panel: Form -->
        <section class="panel-card panel-sticky">
          <div class="panel-head">
            <h2>{{ $isEdit ? 'Edit Experience' : 'Tambah Experience Baru' }}</h2>
            @if($isEdit)
              <a href="{{ route('admin.experiences.index') }}" class="btn-secondary">Batal Edit</a>
            @endif
          </div>

          <form action="{{ $formAction }}" method="POST" enctype="multipart/form-data" class="admin-form">
            @csrf
            @if($isEdit)
              @method('PUT')
            @endif

            <div class="field">
              <label for="org">Nama Instansi / Organisasi *</label>
              <input
                type="text"
                id="org"
                name="org"
                required
                value="{{ old('org', $editingExperience['org'] ?? '') }}"
                placeholder="Contoh: PT Teknologi Nusantara / MagangHub"
              />
            </div>

            <div class="field">
              <label for="role">Posisi &amp; Periode *</label>
              <input
                type="text"
                id="role"
                name="role"
                required
                value="{{ old('role', $editingExperience['role'] ?? '') }}"
                placeholder="AI Engineer Intern · Jul–Des 2026"
              />
            </div>

            <div class="field">
              <label for="summary">Ringkasan Kontribusi *</label>
              <textarea
                id="summary"
                name="summary"
                required
                minlength="10"
                placeholder="Ceritakan tanggung jawab utama, teknologi yang dipakai, atau capaian selama di posisi ini..."
              >{{ old('summary', $editingExperience['summary'] ?? '') }}</textarea>
            </div>

            <div class="field">
              <label for="icon">Ikon Cadangan <span class="field-hint">(dipakai jika tidak upload logo)</span></label>
              <select id="icon" name="icon" required>
                <option value="hex" {{ $selectedIcon === 'hex' ? 'selected' : '' }}>Hexagon (Tech / Bootcamp)</option>
                <option value="grid" {{ $selectedIcon === 'grid' ? 'selected' : '' }}>Grid (Program / Cohort)</option>
                <option value="briefcase" {{ $selectedIcon === 'briefcase' ? 'selected' : '' }}>Briefcase (Kerja / Magang)</option>
                <option value="star" {{ $selectedIcon === 'star' ? 'selected' : '' }}>Star (Organisasi / Leadership)</option>
              </select>
            </div>

            <div class="field">
              <label for="logo">Logo Instansi <span class="field-hint">(opsional · otomatis dikompres supaya cepat)</span></label>
              @php
                $editLogoSrc = '';
                if (!empty($editingExperience['logo'])) {
                  $editLogoSrc = (str_starts_with($editingExperience['logo'], 'data:') || str_starts_with($editingExperience['logo'], 'http'))
                    ? $editingExperience['logo']
                    : asset($editingExperience['logo']);
                }
              @endphp
              <div class="upload-box">
                <input type="file" id="logo" name="logo" accept="image/*" />
                <img
                  id="logoPreview"
                  src="{{ $editLogoSrc }}"
                  alt="Logo preview"
                  class="logo-preview {{ $editLogoSrc !== '' ? 'has-image' : '' }}"
                />
                @if($isEdit && !empty($editingExperience['logo']))
                  <label class="checkbox-row">
                    <input type="checkbox" name="remove_logo" value="1" />
                    <span>Hapus logo saat ini (pakai ikon cadangan)</span>
                  </label>
                @endif
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary">
                {{ $isEdit ? 'Simpan Perubahan' : '+ Tambah Experience' }}
              </button>
            </div>
          </form>
        </section>

        <!-- Right Panel: List -->
        <section class="panel-card">
          <div class="panel-head">
            <h2>Daftar Experience Aktif</h2>
            <span class="count-pill">{{ count($experiences) }} Item</span>
          </div>

          @if(count($experiences) === 0)
            <div class="empty-state">
              <p>Belum ada experience. Tambahkan pengalaman pertamamu di sebelah kiri.</p>
            </div>
          @else
            <div class="project-list">
              @foreach($experiences as $index => $exp)
                <article class="compact-item {{ ($editingExperience['id'] ?? null) === $exp['id'] ? 'is-editing' : '' }}">
                  <div class="compact-badge">
                    @if(!empty($exp['logo']))
                      @php
                        $itemLogoSrc = (str_starts_with($exp['logo'], 'data:') || str_starts_with($exp['logo'], 'http'))
                          ? $exp['logo']
                          : asset($exp['logo']);
                      @endphp
                      <img src="{{ $itemLogoSrc }}" alt="{{ $exp['logo_alt'] }}" />
                    @else
                      <span>{{ strtoupper(substr($exp['org'], 0, 2)) }}</span>
                    @endif
                  </div>

                  <div class="item-body">
                    <div class="item-top">
                      <div>
                        <h3 class="item-title">{{ $exp['org'] }}</h3>
                        <p class="item-sub">{{ $exp['role'] }}</p>
                      </div>
                      <span class="filter-tag web">{{ ucfirst($exp['icon']) }}</span>
                    </div>

                    <p class="item-summary">{{ $exp['summary'] }}</p>

                    <div class="item-footer">
                      <div class="item-controls">
                        <form action="{{ route('admin.experiences.move', ['id' => $exp['id']]) }}" method="POST">
                          @csrf
                          <input type="hidden" name="direction" value="up" />
                          <button type="submit" class="btn-icon" title="Geser ke atas" {{ $index === 0 ? 'disabled' : '' }}>↑</button>
                        </form>
                        <form action="{{ route('admin.experiences.move', ['id' => $exp['id']]) }}" method="POST">
                          @csrf
                          <input type="hidden" name="direction" value="down" />
                          <button type="submit" class="btn-icon" title="Geser ke bawah" {{ $index === count($experiences) - 1 ? 'disabled' : '' }}>↓</button>
                        </form>
                      </div>

                      <div class="item-controls">
                        <a href="{{ route('admin.experiences.index', ['edit' => $exp['id']]) }}" class="btn-edit-soft">Edit</a>
                        <form
                          action="{{ route('admin.experiences.destroy', ['id' => $exp['id']]) }}"
                          method="POST"
                          onsubmit="return confirm('Yakin ingin menghapus experience &quot;{{ addslashes($exp['org']) }}&quot;?');"
                        >
                          @csrf
                          @method('DELETE')
                          <button type="submit" class="btn-danger-soft">Hapus</button>
                        </form>
                      </div>
                    </div>
                  </div>
                </article>
              @endforeach
            </div>
          @endif
        </section>
      </div>
    </div>
  </main>

  <script>
    const input = document.getElementById('logo');
    const preview = document.getElementById('logoPreview');
    input?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        const dataUrl = evt.target?.result;
        if (typeof dataUrl !== 'string') return;
        preview.src = dataUrl;
        preview.classList.add('has-image');

        if (file.size <= 350 * 1024 || typeof DataTransfer === 'undefined') return;
        const img = new Image();
        img.onload = () => {
          const maxW = 512;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            if (!blob || blob.size >= file.size) return;
            const safeName = (file.name || 'logo').replace(/\.[^.]+$/, '') + '.png';
            const compressed = new File([blob], safeName, { type: 'image/png', lastModified: Date.now() });
            const dt = new DataTransfer();
            dt.items.add(compressed);
            input.files = dt.files;
          }, 'image/png', 0.85);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  </script>
</body>
</html>
