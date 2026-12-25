<?php

namespace App\Http\Controllers;

use Generator;
use App\Models\User;
use Illuminate\Http\Request;
use App\Actions\Demo\LoadDemoData;
use App\Actions\Demo\RemoveDemoData;
use Illuminate\Http\RedirectResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The overview's "Load demo data" card. Every route is closed unless config/demo.php turns it on.
 */
class DemoDataController extends Controller
{
    /**
     * The cookie "Not now" leaves, so the card stays away.
     */
    public const string HIDDEN = 'demo_card_hidden';

    /**
     * Loads the demo data and sends one line of JSON after each step, so the card can show how far it got.
     */
    public function store(Request $request, LoadDemoData $load): StreamedResponse
    {
        $this->ensureEnabled();

        /** @var User $user */
        $user = $request->user();

        return response()->stream(function () use ($load, $user): Generator {
            foreach ($load->handle($user) as $progress) {
                yield json_encode($progress)."\n";
            }
        }, 200, [
            'Content-Type'      => 'application/x-ndjson',
            'Cache-Control'     => 'no-cache',
            'X-Accel-Buffering' => 'no',
        ]);
    }

    public function destroy(Request $request, RemoveDemoData $remove): RedirectResponse
    {
        $this->ensureEnabled();

        /** @var User $user */
        $user = $request->user();

        $remove->handle($user);

        return back()->with('success', 'Demo data removed.');
    }

    /**
     * "Not now": hides the card on this browser.
     */
    public function dismiss(): RedirectResponse
    {
        $this->ensureEnabled();

        return back()->withCookie(cookie()->forever(self::HIDDEN, '1'));
    }

    private function ensureEnabled(): void
    {
        abort_unless(config('demo.enabled'), 404);
    }
}
