<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;

/**
 * Saves what was read. The bell marks notifications as read on the screen straight away.
 * A notification's toArray() gives `href` as route('notifications.open', $this->id) and the page to open as `url`.
 */
class NotificationController extends Controller
{
    /**
     * Marks one as read and opens its page.
     */
    public function open(Request $request, string $notification): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $row = $user->notifications()->findOrFail($notification);

        $row->markAsRead();

        $url = $row->data['url'] ?? null;

        return redirect(is_string($url) ? $url : config()->string('fortify.home'));
    }

    /**
     * Mark all as read.
     */
    public function readAll(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->unreadNotifications()->update(['read_at' => now()]);

        return back();
    }
}
