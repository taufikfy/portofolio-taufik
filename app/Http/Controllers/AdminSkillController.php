<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSkillRequest;
use App\Services\SkillStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminSkillController extends Controller
{
    public function __construct(private readonly SkillStore $store)
    {
    }

    public function index(Request $request): View
    {
        $skills = $this->store->all();
        $editId = (string) $request->query('edit', '');
        $editingSkill = $editId !== '' ? $this->store->find($editId) : null;

        return view('admin.skills', [
            'profile' => config('portfolio'),
            'skills' => $skills,
            'editingSkill' => $editingSkill,
        ]);
    }

    public function store(StoreSkillRequest $request): RedirectResponse
    {
        $item = $this->store->create($request->validated());

        return redirect()
            ->route('admin.skills.index')
            ->with('status', "Skill \"{$item['title']}\" berhasil ditambahkan!");
    }

    public function update(StoreSkillRequest $request, string $id): RedirectResponse
    {
        $updated = $this->store->update($id, $request->validated());

        if (! $updated) {
            return redirect()
                ->route('admin.skills.index')
                ->with('error', 'Skill tidak ditemukan.');
        }

        return redirect()
            ->route('admin.skills.index')
            ->with('status', "Skill \"{$updated['title']}\" berhasil diperbarui!");
    }

    public function destroy(string $id): RedirectResponse
    {
        $deleted = $this->store->delete($id);

        return redirect()
            ->route('admin.skills.index')
            ->with($deleted ? 'status' : 'error', $deleted ? 'Skill berhasil dihapus.' : 'Skill tidak ditemukan.');
    }

    public function move(Request $request, string $id): RedirectResponse
    {
        $direction = $request->input('direction') === 'down' ? 'down' : 'up';
        $this->store->move($id, $direction);

        return redirect()->route('admin.skills.index');
    }
}
