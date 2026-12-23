<?php

namespace App\Actions\Demo;

use Generator;
use App\Models\User;
use App\Billing\Plans;
use App\Models\Comment;
use App\Models\Project;
use App\Models\Activity;
use App\Models\ProjectFile;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use App\Models\AccessRequest;
use App\Models\TeamInvitation;
use App\Enums\ProjectVisibility;
use Database\Seeders\DemoSeeder;
use Illuminate\Support\Facades\Hash;
use App\Notifications\AccessRequested;

class LoadDemoData
{
    // @kit teams
    /**
     * Everyone in the sample team by first name, the account as "Amara" whatever its name.
     *
     * @var array<string, User>
     */
    private array $people = [];

    // @end
    /**
     * Adds the sample projects to an account, with their milestones, a few comments and files, and weeks of activity, all marked
     * as demo data. It saves as it goes and yields after each step, so the overview can show the progress.
     * An account that already has demo data is left as it is.
     *
     * @return Generator<int, array{step: string, done: int, total: int}>
     */
    public function handle(User $user): Generator
    {
        $total = count(DemoSeeder::PROJECTS);

        if (Project::query()->visibleTo($user)->where('is_demo', true)->exists()) {
            yield [
                'step'  => 'finished',
                'done'  => $total,
                'total' => $total,
            ];

            return;
        }

        // Dates follow the person's own calendar, so "due today" is their today.
        $now = CarbonImmutable::now($user->timezone ?: config('app.timezone'));
        // @kit teams
        $this->people = $this->team($user, $now);
        // @end
        // @kit billing
        $this->subscribe($user);
        // @end
        $history = [];

        foreach (DemoSeeder::PROJECTS as $index => $sample) {
            $history[] = $this->project($user, $sample, $index, $now);

            yield [
                'step'  => 'projects',
                'done'  => $index + 1,
                'total' => $total,
            ];
        }

        foreach ($history as $index => [$project, $events]) {
            foreach ($events as $event) {
                $files = $event['files'] ?? [];
                unset($event['files']);
                $activity = $project->activities()->create($event);

                foreach ($files as $name) {
                    $this->file($project, $user, $activity, $name);
                }
            }

            $project->timestamps = false;
            $project->update(['updated_at' => $events[count($events) - 1]['created_at']]);

            yield [
                'step'  => 'activity',
                'done'  => $index + 1,
                'total' => $total,
            ];
        }
        // @kit teams

        $this->waiting($user, $now);
        // @end

        yield [
            'step'  => 'finished',
            'done'  => $total,
            'total' => $total,
        ];
    }

    // @kit billing
    /**
     * Puts the account on the demo's plan, unless it pays for one already.
     */
    private function subscribe(User $user): void
    {
        $payer = $user;
        $seats = 1;
        // @kit teams
        $payer = $user->currentTeamOrFail();
        $seats = DemoSeeder::PLAN['seats'];
        // @end

        $plan = Plans::find(DemoSeeder::PLAN['plan']);

        if ($plan === null || $payer->subscribedPrice() !== null) {
            return;
        }

        // A month before the yearly renewal, with a year of invoices behind it, for Settings › Billing.
        $renews = now()->addMonth()->startOfDay();
        $payer->startDemoSubscription($plan, DemoSeeder::PLAN['period'], $seats, $renews);
        $payer->addDemoHistory($plan, DemoSeeder::PLAN['period'], $seats, $renews);
    }

    // @end
    /**
     * Saves one project and its milestones, and returns what happened to it, oldest first.
     *
     * @param  array{name: string, area: string, colour: string, status: string, starts: int, due: int, completed: int|null, done: int, milestones: int}  $sample
     * @return array{Project, list<array{user_id: int, event: ActivityEvent, properties: array<string, string>|null, created_at: CarbonImmutable, comment_id?: int|string, files?: list<string>}>}
     */
    private function project(User $user, array $sample, int $index, CarbonImmutable $now): array
    {
        $today = $now->startOfDay();
        $starts = $today->addDays($sample['starts']);
        $due = $today->addDays($sample['due']);
        $status = ProjectStatus::from($sample['status']);

        // Planned projects were set up a week before they appear on the board; others on their first morning.
        $createdAt = $status === ProjectStatus::Planned ?
            $now->subDays(7 + $index % 5)->setTime(10, 15 + $index) :
            $starts->setTime(9, 5 + $index);
        $completedAt = $sample['completed'] === null ?
            null :
            $today->addDays($sample['completed'])->setTime(16, 10 + $index);

        $owner = $user;
        // @kit teams
        $owner = $this->people[DemoSeeder::PEOPLE_ON[$sample['name']]['owner'] ?? 'Amara'] ?? $user;
        // @end

        $project = Project::query()->create([
            // @kit teams
            'team_id'    => $user->current_team_id,
            'visibility' => (DemoSeeder::PEOPLE_ON[$sample['name']]['only'] ?? false) ?
                ProjectVisibility::Members :
                ProjectVisibility::Team,
            // @end
            'owner_id'     => $owner->id,
            'name'         => $sample['name'],
            'area'         => $sample['area'],
            'description'  => DemoSeeder::DESCRIPTIONS[$sample['area']],
            'colour'       => $sample['colour'],
            'status'       => $status,
            'starts_on'    => $starts->toDateString(),
            'due_on'       => $due->toDateString(),
            'completed_at' => $this->stored($completedAt),
            'is_demo'      => true,
            'created_at'   => $this->stored($createdAt),
            'updated_at'   => $this->stored($createdAt),
        ]);

        $events = [$this->event($owner, ActivityEvent::Created, $createdAt)];
        // @kit teams
        $project->members()->attach(array_map(
            fn (string $name): int => $this->people[$name]->id,
            array_values(array_filter(DemoSeeder::PEOPLE_ON[$sample['name']]['members'] ?? [], fn (string $name): bool => isset($this->people[$name]) && ! $this->people[$name]->is($owner))),
        ));
        // @end
        $titles = array_slice(DemoSeeder::MILESTONES[$sample['area']], 0, $sample['milestones']);
        // Finished milestones are spread from the start to the finish, or to a few hours ago for open projects.
        $lastDone = $completedAt ?? $now->subMinutes(40 + $index * 53);

        foreach ($titles as $position => $title) {
            $step = ($position + 1) / count($titles);
            $isDone = $position < $sample['done'];
            $doneAt = $isDone ?
                $createdAt->addSeconds((int) (($lastDone->getTimestamp() - $createdAt->getTimestamp()) * ($position + 1) / $sample['done'])) :
                null;

            $project->milestones()->create([
                'title'        => $title,
                'position'     => $position,
                'due_on'       => $starts->addDays((int) round($starts->diffInDays($due) * $step))
                    ->toDateString(),
                'completed_at' => $this->stored($doneAt),
            ]);

            if ($doneAt !== null) {
                $events[] = $this->event($owner, ActivityEvent::MilestoneCompleted, $doneAt, ['milestone' => $title]);
            }
        }

        if ($status === ProjectStatus::AtRisk) {
            $events[] = $this->event($owner, ActivityEvent::StatusChanged, $now->subHours(20 + $index), [
                'from' => 'on_track',
                'to'   => 'at_risk',
            ]);
        }

        if ($completedAt !== null) {
            $events[] = $this->event($owner, ActivityEvent::Completed, $completedAt->addMinute());
        }

        // Files shared in a comment go with it. Others were added in batches, one line each.
        $shared = [];
        $added = [];

        foreach (DemoSeeder::FILES[$sample['name']] ?? [] as [$hoursAgo, $name, $inComment]) {
            if ($inComment) {
                $shared[$hoursAgo][] = $name;
            } else {
                $added[$hoursAgo][] = $name;
            }
        }

        foreach (DemoSeeder::COMMENTS[$sample['name']] ?? [] as [$hoursAgo, $body]) {
            $at = $now->subHours($hoursAgo)->subMinutes($index * 7);
            $comment = $project->comments()->create([
                'user_id'    => $user->id,
                'body'       => $body,
                'created_at' => $this->stored($at),
                'updated_at' => $this->stored($at),
            ]);

            $events[] = [
                ...$this->event($user, ActivityEvent::Commented, $at),
                'comment_id' => $comment->id,
                'files'      => $shared[$hoursAgo] ?? [],
            ];
        }

        // @kit teams
        // What the others wrote, some of it to the account.
        foreach (DemoSeeder::TEAM_COMMENTS[$sample['name']] ?? [] as [$hoursAgo, $by, $body]) {
            $author = $this->people[$by];
            $at = $now->subHours($hoursAgo)->subMinutes($index * 7 + 3);
            $comment = $project->comments()->create([
                'user_id'    => $author->id,
                'body'       => $this->mentions($body),
                'created_at' => $this->stored($at),
                'updated_at' => $this->stored($at),
            ]);
            $comment->mentioned()->sync(Comment::mentionIds($comment->body));

            $events[] = [...$this->event($author, ActivityEvent::Commented, $at), 'comment_id' => $comment->id];
        }

        // @end
        foreach ($added as $hoursAgo => $names) {
            $events[] = [...$this->event($user, ActivityEvent::FilesAdded, $now->subHours($hoursAgo)->subMinutes(20 + $index)), 'files' => $names];
        }

        usort($events, fn (array $a, array $b): int => $a['created_at'] <=> $b['created_at']);

        return [$project, $events];
    }

    // @kit teams
    /**
     * Puts the sample people in the account's team, with their roles, and gives back everyone by first name.
     *
     * @return array<string, User>
     */
    private function team(User $user, CarbonImmutable $now): array
    {
        $team = $user->currentTeamOrFail();
        $people = ['Amara' => $user];

        foreach (DemoSeeder::PEOPLE as $index => $person) {
            $member = User::query()->firstOrCreate(['email' => $person['email']], [
                'name'              => $person['name'],
                'job_title'         => $person['job'],
                'password'          => Hash::make(Str::random(40)),
                'email_verified_at' => now(),
            ]);

            if (! $team->hasMember($member)) {
                // They joined over the last weeks, for the Members tile.
                $joined = $this->stored($now->subDays(60 - $index * 8));
                $team->members()->attach($member, [
                    'role'       => $person['role'],
                    'created_at' => $joined,
                    'updated_at' => $joined,
                ]);
            }

            $people[Str::before($person['name'], ' ')] = $member;
        }

        return $people;
    }

    /**
     * Writes @First as a mention the comment box understands.
     */
    private function mentions(string $body): string
    {
        return (string) preg_replace_callback('/@([A-Z][a-z]+)/', function (array $match): string {
            $person = $this->people[$match[1]] ?? null;

            return $person ? "@[{$person->name}]({$person->id})" : $match[0];
        }, $body);
    }

    /**
     * Invites waiting to be taken, and someone who asked to join a project.
     */
    private function waiting(User $user, CarbonImmutable $now): void
    {
        $team = $user->currentTeamOrFail();

        foreach (DemoSeeder::INVITES as $index => [$email, $role, $by]) {
            $invitation = TeamInvitation::query()->firstOrNew([
                'team_id' => $team->getKey(),
                'email'   => $email,
            ]);
            $invitation->forceFill([
                'role'       => $role,
                'invited_by' => ($by ? $this->people[$by] : $user)->id,
                'token'      => TeamInvitation::hash(Str::random(40)),
                'expires_at' => $now->addDays(6 - $index * 4),
            ])->save();
        }

        [$who, $name, $note] = DemoSeeder::ACCESS_REQUEST;
        $project = Project::query()
            ->where('team_id', $team->getKey())
            ->where('name', $name)
            ->where('is_demo', true)
            ->first();

        if ($project) {
            $request = AccessRequest::query()->firstOrCreate(
                [
                    'project_id' => $project->getKey(),
                    'user_id'    => $this->people[$who]->id,
                ],
                ['note' => $note],
            );

            if ($request->wasRecentlyCreated && ! $project->owner->is($this->people[$who])) {
                $project->owner->notify(new AccessRequested($request));
            }
        }
    }

    // @end
    /**
     * Saves a sample file on the project, at the time of its line in the activity.
     */
    private function file(Project $project, User $user, Activity $activity, string $name): void
    {
        ['contents' => $contents, 'mime' => $mime] = DemoFile::make($name, $project);
        $path = $project->filesFolder().'/'.Str::random(40).'.'.pathinfo($name, PATHINFO_EXTENSION);

        ProjectFile::disk()->put($path, $contents);

        $project->files()->create([
            'user_id'     => $user->id,
            'activity_id' => $activity->id,
            'name'        => $name,
            'path'        => $path,
            'mime'        => $mime,
            'kind'        => ProjectFile::kindOf($mime),
            'size'        => strlen($contents),
            'created_at'  => $activity->created_at,
            'updated_at'  => $activity->created_at,
        ]);
    }

    /**
     * @param  array<string, string>|null  $properties
     * @return array{user_id: int, event: ActivityEvent, properties: array<string, string>|null, created_at: CarbonImmutable}
     */
    private function event(User $user, ActivityEvent $event, CarbonImmutable $at, ?array $properties = null): array
    {
        return [
            'user_id'    => $user->id,
            'event'      => $event,
            'properties' => $properties,
            'created_at' => $this->stored($at),
        ];
    }

    /**
     * A time in the app's own zone, which is how the database keeps it.
     *
     * @return ($at is null ? null : CarbonImmutable)
     */
    private function stored(?CarbonImmutable $at): ?CarbonImmutable
    {
        return $at?->setTimezone(config('app.timezone'));
    }
}
