<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreExperienceRequest;
use App\Services\ExperienceStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\View\View;
use Throwable;

class AdminExperienceController extends Controller
{
    public function __construct(private readonly ExperienceStore $store)
    {
    }

    public function index(Request $request): View
    {
        $experiences = $this->store->all();
        $editId = (string) $request->query('edit', '');
        $editingExperience = null;
        if ($editId !== '') {
            foreach ($experiences as $exp) {
                if ((string) $exp['id'] === $editId) {
                    $editingExperience = $exp;
                    break;
                }
            }
        }

        return view('admin.experiences', [
            'profile' => config('portfolio'),
            'experiences' => $experiences,
            'editingExperience' => $editingExperience,
        ]);
    }

    public function store(StoreExperienceRequest $request): RedirectResponse
    {
        try {
            $item = $this->store->create(
                $request->validated(),
                $request->file('logo')
            );

            return redirect()
                ->route('admin.experiences.index')
                ->with('status', "Experience \"{$item['org']}\" berhasil ditambahkan!");
        } catch (Throwable $e) {
            Log::error('Admin experience store failed', ['error' => $e->getMessage()]);

            return redirect()
                ->route('admin.experiences.index')
                ->withInput()
                ->with('error', 'Gagal menambahkan experience: ' . $e->getMessage());
        }
    }

    public function update(StoreExperienceRequest $request, string $id): RedirectResponse
    {
        try {
            $updated = $this->store->update(
                $id,
                $request->validated(),
                $request->file('logo'),
                $request->boolean('remove_logo')
            );

            if (! $updated) {
                return redirect()
                    ->route('admin.experiences.index')
                    ->with('error', 'Experience tidak ditemukan.');
            }

            return redirect()
                ->route('admin.experiences.index')
                ->with('status', "Experience \"{$updated['org']}\" berhasil diperbarui!");
        } catch (Throwable $e) {
            Log::error('Admin experience update failed', ['id' => $id, 'error' => $e->getMessage()]);

            return redirect()
                ->route('admin.experiences.index', ['edit' => $id])
                ->withInput()
                ->with('error', 'Gagal memperbarui experience: ' . $e->getMessage());
        }
    }

    public function destroy(string $id): RedirectResponse
    {
        $deleted = $this->store->delete($id);

        return redirect()
            ->route('admin.experiences.index')
            ->with($deleted ? 'status' : 'error', $deleted ? 'Experience berhasil dihapus.' : 'Experience tidak ditemukan.');
    }

    public function move(Request $request, string $id): RedirectResponse
    {
        $direction = $request->input('direction') === 'down' ? 'down' : 'up';
        $this->store->move($id, $direction);

        return redirect()->route('admin.experiences.index');
    }
}
