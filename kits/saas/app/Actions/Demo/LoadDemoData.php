<?php

namespace App\Actions\Demo;

use Generator;
use App\Models\User;
use App\Models\Project;
use Carbon\CarbonImmutable;
use App\Enums\ActivityEvent;
use App\Enums\ProjectStatus;
use Database\Seeders\DemoSeeder;

class LoadDemoData
{
    /**
     * Adds the sample projects to an account, with their milestones and a few weeks of activity, all marked
     * as demo data. It saves as it goes and yields after each step, so the overview can show the progress.
     * An account that already has demo data is left as it is.
     *
     * @return Generator<int, array{step: string, done: int, total: int}>
     */
    public function handle(User $user): Generator
    {
        $total = count(DemoSeeder::PROJECTS);

        if (Project::query()->visibleTo($user)->where('is_demo', true)->exists()) {
            yield ['step' => 'finished', 'done' => $total, 'total' => $total];

            return;
        }

        // Dates follow the person's own calendar, so "due today" is their today.
        $now = CarbonImmutable::now($user->timezone ?: config('app.timezone'));
        $history = [];

        foreach (DemoSeeder::PROJECTS as $index => $sample) {
            $history[] = $this->project($user, $sample, $index, $now);

            yield ['step' => 'projects', 'done' => $index + 1, 'total' => $total];
        }

        foreach ($history as $index => [$project, $events]) {
            $project->activities()->createMany($events);
            $project->timestamps = false;
            $project->update(['updated_at' => $events[count($events) - 1]['created_at']]);

            yield ['step' => 'activity', 'done' => $index + 1, 'total' => $total];
        }

        yield ['step' => 'finished', 'done' => $total, 'total' => $total];
    }

    /**
     * Saves one project and its milestones, and returns what happened to it, oldest first.
     *
     * @param  array{name: string, area: string, colour: string, status: string, starts: int, due: int, completed: int|null, done: int, milestones: int}  $sample
     * @return array{Project, list<array{user_id: int, event: ActivityEvent, properties: array<string, string>|null, created_at: CarbonImmutable}>}
     */
    private function project(User $user, array $sample, int $index, CarbonImmutable $now): array
    {
        $today = $now->startOfDay();
        $starts = $today->addDays($sample['starts']);
        $due = $today->addDays($sample['due']);
        $status = ProjectStatus::from($sample['status']);

        // Planned projects were set up a week before they appear on the board; others on their first morning.
        $createdAt = $status === ProjectStatus::Planned
            ? $now->subDays(7 + $index % 5)->setTime(10, 15 + $index)
            : $starts->setTime(9, 5 + $index);
        $completedAt = $sample['completed'] === null ? null : $today->addDays($sample['completed'])->setTime(16, 10 + $index);

        $project = Project::query()->create([
            'owner_id'     => $user->id,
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

        $events = [$this->event($user, ActivityEvent::Created, $createdAt)];
        $titles = array_slice(DemoSeeder::MILESTONES[$sample['area']], 0, $sample['milestones']);
        // Finished milestones are spread from the start to the finish, or to a few hours ago for open projects.
        $lastDone = $completedAt ?? $now->subMinutes(40 + $index * 53);

        foreach ($titles as $position => $title) {
            $step = ($position + 1) / count($titles);
            $isDone = $position < $sample['done'];
            $doneAt = $isDone
                ? $createdAt->addSeconds((int) (($lastDone->getTimestamp() - $createdAt->getTimestamp()) * ($position + 1) / $sample['done']))
                : null;

            $project->milestones()->create([
                'title'        => $title,
                'position'     => $position,
                'due_on'       => $starts->addDays((int) round($starts->diffInDays($due) * $step))->toDateString(),
                'completed_at' => $this->stored($doneAt),
            ]);

            if ($doneAt !== null) {
                $events[] = $this->event($user, ActivityEvent::MilestoneCompleted, $doneAt, ['milestone' => $title]);
            }
        }

        if ($status === ProjectStatus::AtRisk) {
            $events[] = $this->event($user, ActivityEvent::StatusChanged, $now->subHours(20 + $index), ['from' => 'on_track', 'to' => 'at_risk']);
        }

        if ($completedAt !== null) {
            $events[] = $this->event($user, ActivityEvent::Completed, $completedAt->addMinute());
        }

        usort($events, fn (array $a, array $b): int => $a['created_at'] <=> $b['created_at']);

        return [$project, $events];
    }

    /**
     * @param  array<string, string>|null  $properties
     * @return array{user_id: int, event: ActivityEvent, properties: array<string, string>|null, created_at: CarbonImmutable}
     */
    private function event(User $user, ActivityEvent $event, CarbonImmutable $at, ?array $properties = null): array
    {
        return ['user_id' => $user->id, 'event' => $event, 'properties' => $properties, 'created_at' => $this->stored($at)];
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
