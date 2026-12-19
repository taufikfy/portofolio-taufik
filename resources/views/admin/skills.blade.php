<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Manage Technical Skills — {{ $profile['short_name'] }}© Admin</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('css/admin.css') }}?v=5" />
</head>
<body>
  @include('admin.partials.topbar', ['activeTab' => 'skills', 'previewHash' => 'expertise'])

  <main class="admin-main">
    <div class="admin-container">
      <div class="admin-header">
        <div>
          <span class="eyebrow-pill"><span class="status-dot" aria-hidden="true"></span>CONTENT MANAGER</span>
          <h1>Kelola <em class="serif-italic">Technical Skills</em></h1>
        </div>
        <p>Atur kartu keahlian utama yang tampil di section Technical Skills pada halaman portofolio.</p>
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
        $isEdit = $editingSkill !== null;
        $formAction = $isEdit
          ? route('admin.skills.update', ['id' => $editingSkill['id']])
          : route('admin.skills.store');
        $selectedIcon = old('icon', $editingSkill['icon'] ?? 'ml');
        $iconLabels = [
          'ml' => 'Machine Learning (Node)',
          'cv' => 'Computer Vision (Eye)',
          'nlp' => 'Data & NLP (Chart)',
          'dev' => 'Software Eng (Code)',
          'cloud' => 'Cloud & DevOps (Cloud)',
          'data' => 'Database & Analytics (DB)',
        ];
      @endphp

      <div class="admin-layout">
        <!-- Left Panel: Form -->
        <section class="panel-card panel-sticky">
          <div class="panel-head">
            <h2>{{ $isEdit ? 'Edit Skill' : 'Tambah Skill Baru' }}</h2>
            @if($isEdit)
              <a href="{{ route('admin.skills.index') }}" class="btn-secondary">Batal Edit</a>
            @endif
          </div>

          <form action="{{ $formAction }}" method="POST" class="admin-form">
            @csrf
            @if($isEdit)
              @method('PUT')
            @endif

            <div class="field">
              <label for="title">Judul Skill *</label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value="{{ old('title', $editingSkill['title'] ?? '') }}"
                placeholder="Contoh: Cloud & MLOps"
              />
            </div>

            <div class="field">
              <label for="icon">Pilih Ikon *</label>
              <select id="icon" name="icon" required>
                @foreach($iconLabels as $key => $label)
                  <option value="{{ $key }}" {{ $selectedIcon === $key ? 'selected' : '' }}>{{ $label }}</option>
                @endforeach
              </select>
            </div>

            <div class="field">
              <label for="description">Deskripsi &amp; Tools *</label>
              <textarea
                id="description"
                name="description"
                required
                minlength="10"
                placeholder="Sebutkan teknologi, framework, atau kapabilitas inti pada bidang ini..."
              >{{ old('description', $editingSkill['description'] ?? '') }}</textarea>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-primary">
                {{ $isEdit ? 'Simpan Perubahan' : '+ Tambah Skill' }}
              </button>
            </div>
          </form>
        </section>

        <!-- Right Panel: List -->
        <section class="panel-card">
          <div class="panel-head">
            <h2>Daftar Technical Skills Aktif</h2>
            <span class="count-pill">{{ count($skills) }} Skill</span>
          </div>

          @if(count($skills) === 0)
            <div class="empty-state">
              <p>Belum ada skill. Tambahkan keahlian pertamamu di sebelah kiri.</p>
            </div>
          @else
            <div class="project-list">
              @foreach($skills as $index => $skill)
                <article class="compact-item {{ ($editingSkill['id'] ?? null) === $skill['id'] ? 'is-editing' : '' }}">
                  <div class="compact-badge is-lime">
                    <span>{{ strtoupper($skill['icon']) }}</span>
                  </div>

                  <div class="item-body">
                    <div class="item-top">
                      <div>
                        <h3 class="item-title">{{ $skill['title'] }}</h3>
                        <p class="item-sub">{{ $iconLabels[$skill['icon']] ?? $skill['icon'] }}</p>
                      </div>
                      <span class="filter-tag ai">Skill #{{ $index + 1 }}</span>
                    </div>

                    <p class="item-summary">{{ $skill['description'] }}</p>

                    <div class="item-footer">
                      <div class="item-controls">
                        <form action="{{ route('admin.skills.move', ['id' => $skill['id']]) }}" method="POST">
                          @csrf
                          <input type="hidden" name="direction" value="up" />
                          <button type="submit" class="btn-icon" title="Geser ke atas" {{ $index === 0 ? 'disabled' : '' }}>↑</button>
                        </form>
                        <form action="{{ route('admin.skills.move', ['id' => $skill['id']]) }}" method="POST">
                          @csrf
                          <input type="hidden" name="direction" value="down" />
                          <button type="submit" class="btn-icon" title="Geser ke bawah" {{ $index === count($skills) - 1 ? 'disabled' : '' }}>↓</button>
                        </form>
                      </div>

                      <div class="item-controls">
                        <a href="{{ route('admin.skills.index', ['edit' => $skill['id']]) }}" class="btn-edit-soft">Edit</a>
                        <form
                          action="{{ route('admin.skills.destroy', ['id' => $skill['id']]) }}"
                          method="POST"
                          onsubmit="return confirm('Yakin ingin menghapus skill &quot;{{ addslashes($skill['title']) }}&quot;?');"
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
</body>
</html>
