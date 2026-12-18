<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProjectRequest;
use App\Services\ProjectStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminProjectController extends Controller
{
    public function __construct(private readonly ProjectStore $store)
    {
    }

    public function index(Request $request): View
    {
        $projects = $this->store->all();
        $editId = (string) $request->query('edit', '');
        $editingProject = $editId !== '' ? $this->store->find($editId) : null;

        return view('admin.projects', [
            'profile' => config('portfolio'),
            'projects' => $projects,
            'editingProject' => $editingProject,
        ]);
    }

    public function store(StoreProjectRequest $request): RedirectResponse
    {
        $project = $this->store->create(
            $request->projectPayload(),
            $request->file('thumbnail')
        );

        return redirect()
            ->route('admin.projects.index')
            ->with('status', "Project \"{$project['title']}\" berhasil ditambahkan!");
    }

    public function update(StoreProjectRequest $request, string $id): RedirectResponse
    {
        $updated = $this->store->update(
            $id,
            $request->projectPayload(),
            $request->file('thumbnail'),
            $request->boolean('remove_image')
        );

        if (! $updated) {
            return redirect()
                ->route('admin.projects.index')
                ->with('error', 'Project tidak ditemukan.');
        }

        return redirect()
            ->route('admin.projects.index')
            ->with('status', "Project \"{$updated['title']}\" berhasil diperbarui!");
    }

    public function destroy(string $id): RedirectResponse
    {
        $deleted = $this->store->delete($id);

        return redirect()
            ->route('admin.projects.index')
            ->with($deleted ? 'status' : 'error', $deleted ? 'Project berhasil dihapus.' : 'Project tidak ditemukan.');
    }

    public function move(Request $request, string $id): RedirectResponse
    {
        $direction = $request->input('direction') === 'down' ? 'down' : 'up';
        $this->store->move($id, $direction);

        return redirect()->route('admin.projects.index');
    }
}
