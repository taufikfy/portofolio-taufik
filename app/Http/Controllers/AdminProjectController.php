<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProjectRequest;
use App\Services\ProjectStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\View\View;
use Throwable;

class AdminProjectController extends Controller
{
    public function __construct(private readonly ProjectStore $store)
    {
    }

    public function index(Request $request): View
    {
        $projects = $this->store->all();
        $editId = (string) $request->query('edit', '');
        $editingProject = null;
        if ($editId !== '') {
            foreach ($projects as $p) {
                if ((string) $p['id'] === $editId) {
                    $editingProject = $p;
                    break;
                }
            }
        }

        return view('admin.projects', [
            'profile' => config('portfolio'),
            'projects' => $projects,
            'editingProject' => $editingProject,
        ]);
    }

    public function store(StoreProjectRequest $request): RedirectResponse
    {
        try {
            $project = $this->store->create(
                $request->projectPayload(),
                $request->file('thumbnail')
            );

            return redirect()
                ->route('admin.projects.index')
                ->with('status', "Project \"{$project['title']}\" berhasil ditambahkan!");
        } catch (Throwable $e) {
            Log::error('Admin project store failed', ['error' => $e->getMessage()]);

            return redirect()
                ->route('admin.projects.index')
                ->withInput()
                ->with('error', 'Gagal menambahkan project: ' . $e->getMessage());
        }
    }

    public function update(StoreProjectRequest $request, string $id): RedirectResponse
    {
        try {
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
        } catch (Throwable $e) {
            Log::error('Admin project update failed', ['id' => $id, 'error' => $e->getMessage()]);

            return redirect()
                ->route('admin.projects.index', ['edit' => $id])
                ->withInput()
                ->with('error', 'Gagal memperbarui project: ' . $e->getMessage());
        }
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
