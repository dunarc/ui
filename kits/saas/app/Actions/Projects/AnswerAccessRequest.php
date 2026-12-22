<?php

namespace App\Actions\Projects;

use App\Models\User;
use App\Models\AccessRequest;
use App\Notifications\AccessAnswered;
use App\Notifications\AccessRequested;
use Illuminate\Notifications\DatabaseNotification;

/**
 * "Ask for access" and its answer. The person who asked gets an email either way.
 */
class AnswerAccessRequest
{
    public function __construct(private ChangeProjectPeople $people) {}

    /**
     * Asks the project's owner. Asking again while they have not answered changes nothing.
     */
    public function ask(AccessRequest $request): void
    {
        if ($request->wasRecentlyCreated) {
            $request->project->owner->notify(new AccessRequested($request));
        }
    }

    public function add(AccessRequest $request, User $by): void
    {
        $this->people->addMember($request->project, $request->user);
        $this->answered($request, $by, added: true);
    }

    public function decline(AccessRequest $request, User $by): void
    {
        $request->delete();
        $this->answered($request, $by, added: false);
    }

    private function answered(AccessRequest $request, User $by, bool $added): void
    {
        $request->user->notify(new AccessAnswered($request->project, $by, $added));

        // The request leaves the bell's buttons, with what was decided in their place.
        DatabaseNotification::query()
            ->where('type', AccessRequested::class)
            ->where('data->request', $request->getKey())
            ->get()
            ->each(fn (DatabaseNotification $notification) => $notification->forceFill([
                'data'    => [
                    ...$notification->data,
                    'actions' => [],
                    'body'    => $added ? "{$by->name} added them." : "{$by->name} declined.",
                ],
                'read_at' => $notification->read_at ?? now(),
            ])->save());
    }
}
