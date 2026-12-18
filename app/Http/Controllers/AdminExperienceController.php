<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreExperienceRequest;
use App\Services\ExperienceStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminExperienceController extends Controller
{
    public function __construct(private readonly ExperienceStore $store)
    {
    }

    public function index(Request $request): View
    {
        $experiences = $this->store->all();
        $editId = (string) $request->query('edit', '');
        $editingExperience = $editId !== '' ? $this->store->find($editId) : null;

        return view('admin.experiences', [
            'profile' => config('portfolio'),
            'experiences' => $experiences,
            'editingExperience' => $editingExperience,
        ]);
    }

    public function store(StoreExperienceRequest $request): RedirectResponse
    {
        $item = $this->store->create(
            $request->validated(),
            $request->file('logo')
        );

        return redirect()
            ->route('admin.experiences.index')
            ->with('status', "Experience \"{$item['org']}\" berhasil ditambahkan!");
    }

    public function update(StoreExperienceRequest $request, string $id): RedirectResponse
    {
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
