<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Manage Projects — {{ $profile['short_name'] }}© Admin</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('css/admin.css') }}?v=6" />
</head>
<body>
  @include('admin.partials.topbar', ['activeTab' => 'projects', 'previewHash' => 'projects'])

  <main class="admin-main">
    <div class="admin-container">
      <div class="admin-header">
        <div>
          <span class="eyebrow-pill"><span class="status-dot" aria-hidden="true"></span>CONTENT MANAGER</span>
          <h1>Kelola <em class="serif-italic">Projects</em> Portofolio</h1>
        </div>
        <p>Tambah, ubah, atur urutan, atau hapus project kapan saja. Semua perubahan langsung tampil di halaman utama portofolio.</p>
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
        $isEdit = $editingProject !== null;
        $formAction = $isEdit
          ? route('admin.projects.update', ['id' => $editingProject['id']])
          : route('admin.projects.store');
        $metrics = $isEdit ? ($editingProject['metrics'] ?? []) : [];
      @endphp

      <div class="admin-layout">
        <!-- Left Panel: Add / Edit Form -->
        <section class="panel-card panel-sticky">
          <div class="panel-head">
            <h2>{{ $isEdit ? 'Edit Project' : 'Tambah Project Baru' }}</h2>
            @if($isEdit)
              <a href="{{ route('admin.projects.index') }}" class="btn-secondary">Batal Edit</a>
            @endif
          </div>

          <form action="{{ $formAction }}" method="POST" enctype="multipart/form-data" class="admin-form">
            @csrf
            @if($isEdit)
              @method('PUT')
            @endif

            <div class="field">
              <label for="title">Nama Project *</label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value="{{ old('title', $editingProject['title'] ?? '') }}"
                placeholder="Contoh: Smart Traffic Vision AI"
              />
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label for="filter">Kategori Filter *</label>
                @php $selectedFilter = old('filter', $editingProject['filter'] ?? 'ai'); @endphp
                <select id="filter" name="filter" required>
                  <option value="ai" {{ $selectedFilter === 'ai' ? 'selected' : '' }}>AI &amp; ML</option>
                  <option value="web" {{ $selectedFilter === 'web' ? 'selected' : '' }}>Web &amp; App</option>
                </select>
              </div>

              <div class="field">
                <label for="subtitle">Subtitle Singkat *</label>
                <input
                  type="text"
                  id="subtitle"
                  name="subtitle"
                  required
                  value="{{ old('subtitle', $editingProject['subtitle'] ?? '') }}"
                  placeholder="Computer Vision · YOLOv11"
                />
              </div>
            </div>

            <div class="field">
              <label for="category">Label Kategori Detail <span class="field-hint">(opsional, tampil di modal)</span></label>
              <input
                type="text"
                id="category"
                name="category"
                value="{{ old('category', $editingProject['category'] ?? '') }}"
                placeholder="Personal Project · Real-Time Object Detection"
              />
            </div>

            <div class="field">
              <label for="summary">Deskripsi Project *</label>
              <textarea
                id="summary"
                name="summary"
                required
                minlength="10"
                placeholder="Jelaskan masalah yang diselesaikan, metode/arsitektur, dan hasil utamanya..."
              >{{ old('summary', $editingProject['summary'] ?? '') }}</textarea>
            </div>

            <div class="field">
              <label for="deliverables">Tech Stack / Deliverables <span class="field-hint">(pisahkan dengan · atau koma)</span></label>
              <input
                type="text"
                id="deliverables"
                name="deliverables"
                value="{{ old('deliverables', $editingProject['deliverables'] ?? '') }}"
                placeholder="Python · TensorFlow · OpenCV · Laravel"
              />
            </div>

            <div class="field">
              <label for="project_url">Link GitHub / Live Demo <span class="field-hint">(opsional)</span></label>
              <input
                type="text"
                inputmode="url"
                id="project_url"
                name="project_url"
                value="{{ old('project_url', $editingProject['project_url'] ?? '') }}"
                placeholder="https://github.com/username/project"
              />
            </div>

            <div class="field">
              <label for="thumbnail">Gambar Thumbnail <span class="field-hint">(opsional · otomatis dikompres supaya cepat)</span></label>
              @php
                $editThumbSrc = '';
                if (!empty($editingProject['image'])) {
                  $editThumbSrc = (str_starts_with($editingProject['image'], 'data:') || str_starts_with($editingProject['image'], 'http'))
                    ? $editingProject['image']
                    : asset($editingProject['image']);
                }
              @endphp
              <div class="upload-box">
                <input type="file" id="thumbnail" name="thumbnail" accept="image/*" />
                <img
                  id="thumbnailPreview"
                  src="{{ $editThumbSrc }}"
                  alt="Thumbnail preview"
                  class="upload-preview {{ $editThumbSrc !== '' ? 'has-image' : '' }}"
                />
                @if($isEdit && !empty($editingProject['image']))
                  <label class="checkbox-row">
                    <input type="checkbox" name="remove_image" value="1" />
                    <span>Hapus gambar thumbnail saat ini</span>
                  </label>
                @endif
                <span class="field-hint">Kalau dikosongkan, kartu project akan otomatis memakai tampilan mockup gelap yang estetik.</span>
              </div>
            </div>

            <fieldset class="metrics-fieldset">
              <legend>Highlight Metrics (opsional · maks 3 badge di modal)</legend>
              @for($i = 1; $i <= 3; $i++)
                @php
                  $m = $metrics[$i - 1] ?? ['value' => '', 'label' => ''];
                @endphp
                <div class="metric-inputs-row">
                  <div class="field">
                    <input
                      type="text"
                      name="metric_value_{{ $i }}"
                      value="{{ old('metric_value_' . $i, $m['value']) }}"
                      placeholder="Nilai {{ $i }} (cth: 95.4%)"
                    />
                  </div>
                  <div class="field">
                    <input
                      type="text"
                      name="metric_label_{{ $i }}"
                      value="{{ old('metric_label_' . $i, $m['label']) }}"
                      placeholder="Label {{ $i }} (cth: Akurasi)"
                    />
                  </div>
                </div>
              @endfor
            </fieldset>

            <div class="form-actions">
              <button type="submit" class="btn-primary">
                {{ $isEdit ? 'Simpan Perubahan' : '+ Tambah Project' }}
              </button>
            </div>
          </form>
        </section>

        <!-- Right Panel: Existing Projects List -->
        <section class="panel-card">
          <div class="panel-head">
            <h2>Daftar Project Aktif</h2>
            <span class="count-pill">{{ count($projects) }} Project</span>
          </div>

          @if(count($projects) === 0)
            <div class="empty-state">
              <p>Belum ada project. Tambahkan project pertamamu lewat form di sebelah kiri.</p>
            </div>
          @else
            <div class="project-list">
              @foreach($projects as $index => $project)
                <article class="project-item {{ ($editingProject['id'] ?? null) === $project['id'] ? 'is-editing' : '' }}">
                  <div class="item-thumb">
                    @if(!empty($project['image']))
                      @php
                        $itemThumbSrc = (str_starts_with($project['image'], 'data:') || str_starts_with($project['image'], 'http'))
                          ? $project['image']
                          : asset($project['image']);
                      @endphp
                      <img src="{{ $itemThumbSrc }}" alt="{{ $project['title'] }}" />
                    @else
                      <span class="item-thumb-badge">{{ $project['filter'] === 'ai' ? 'AI & ML' : 'Web & App' }}</span>
                      <span class="item-thumb-title">{{ $project['title'] }}</span>
                    @endif
                  </div>

                  <div class="item-body">
                    <div class="item-top">
                      <div>
                        <h3 class="item-title">{{ $project['title'] }}</h3>
                        <p class="item-sub">{{ $project['subtitle'] }}</p>
                      </div>
                      <span class="filter-tag {{ $project['filter'] }}">
                        {{ $project['filter'] === 'ai' ? 'AI & ML' : 'Web & App' }}
                      </span>
                    </div>

                    <p class="item-summary">{{ $project['summary'] }}</p>

                    @if(!empty($project['deliverables']))
                      <p class="item-stack">{{ $project['deliverables'] }}</p>
                    @endif

                    <div class="item-footer">
                      <div class="item-controls">
                        <form action="{{ route('admin.projects.move', ['id' => $project['id']]) }}" method="POST">
                          @csrf
                          <input type="hidden" name="direction" value="up" />
                          <button type="submit" class="btn-icon" title="Geser ke atas" {{ $index === 0 ? 'disabled' : '' }}>↑</button>
                        </form>
                        <form action="{{ route('admin.projects.move', ['id' => $project['id']]) }}" method="POST">
                          @csrf
                          <input type="hidden" name="direction" value="down" />
                          <button type="submit" class="btn-icon" title="Geser ke bawah" {{ $index === count($projects) - 1 ? 'disabled' : '' }}>↓</button>
                        </form>
                        @if(!empty($project['project_url']))
                          <a href="{{ $project['project_url'] }}" target="_blank" rel="noreferrer" class="item-link">Demo / Repo ↗</a>
                        @endif
                      </div>

                      <div class="item-controls">
                        <a href="{{ route('admin.projects.index', ['edit' => $project['id']]) }}" class="btn-edit-soft">Edit</a>
                        <form
                          action="{{ route('admin.projects.destroy', ['id' => $project['id']]) }}"
                          method="POST"
                          onsubmit="return confirm('Yakin ingin menghapus project &quot;{{ addslashes($project['title']) }}&quot;?');"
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
    const input = document.getElementById('thumbnail');
    const preview = document.getElementById('thumbnailPreview');
    input?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        const dataUrl = evt.target?.result;
        if (typeof dataUrl !== 'string') return;
        preview.src = dataUrl;
        preview.classList.add('has-image');

        // Auto-compress images > 450KB client-side so uploads never hit Vercel's 4.5MB limit
        if (file.size <= 450 * 1024 || typeof DataTransfer === 'undefined') return;
        const img = new Image();
        img.onload = () => {
          const maxW = 1200;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            if (!blob || blob.size >= file.size) return;
            const safeName = (file.name || 'thumbnail').replace(/\.[^.]+$/, '') + '.jpg';
            const compressed = new File([blob], safeName, { type: 'image/jpeg', lastModified: Date.now() });
            const dt = new DataTransfer();
            dt.items.add(compressed);
            input.files = dt.files;
          }, 'image/jpeg', 0.82);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  </script>
</body>
</html>
