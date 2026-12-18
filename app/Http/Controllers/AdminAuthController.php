<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AdminAuthController extends Controller
{
    public function showLogin(Request $request): View|RedirectResponse
    {
        if ($request->session()->get('portfolio_admin_authenticated') === true) {
            return redirect()->route('admin.projects.index');
        }

        return view('admin.login', [
            'profile' => config('portfolio'),
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'string'],
        ]);

        $expected = (string) config('portfolio.admin_password', '');
        $provided = (string) $request->input('password', '');

        if ($expected === '' || ! hash_equals($expected, $provided)) {
            return back()
                ->withInput()
                ->withErrors(['password' => 'Password admin salah. Cek PORTFOLIO_ADMIN_PASSWORD di file .env.']);
        }

        $request->session()->regenerate();
        $request->session()->put('portfolio_admin_authenticated', true);

        return redirect()
            ->route('admin.projects.index')
            ->with('status', 'Berhasil masuk ke Admin Projects.');
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget('portfolio_admin_authenticated');
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()
            ->route('admin.login')
            ->with('status', 'Kamu telah logout.');
    }
}
