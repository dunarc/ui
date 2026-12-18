<?php

namespace App\Support\Import;

use App\Enums\ProjectStatus;

/**
 * First guesses for the Match columns step, made from the names and values in the file. The person can change each.
 */
final class Guess
{
    /**
     * Column names that mean each field, written as normalise() leaves them.
     */
    private const array FIELD_NAMES = [
        'name'        => ['name', 'project', 'projectname', 'title', 'projecttitle'],
        'status'      => ['status', 'state', 'stage', 'progress'],
        'area'        => ['area', 'team', 'department', 'category', 'group', 'type'],
        'starts_on'   => ['startson', 'start', 'startdate', 'starts', 'kickoff', 'begins', 'begin', 'from'],
        'due_on'      => ['dueon', 'due', 'duedate', 'deadline', 'end', 'enddate', 'ends', 'to', 'finish'],
        'description' => ['description', 'notes', 'note', 'details', 'summary', 'about', 'brief'],
    ];

    /**
     * Words that mean each status, written as normalise() leaves them.
     */
    private const array STATUS_WORDS = [
        'planned'  => ['planned', 'notstarted', 'todo', 'backlog', 'new', 'upcoming', 'later', 'pending', 'notyetstarted'],
        'on_track' => ['ontrack', 'active', 'inprogress', 'doing', 'started', 'ongoing', 'open', 'green', 'underway'],
        'at_risk'  => ['atrisk', 'blocked', 'late', 'behind', 'stuck', 'risk', 'red', 'amber', 'delayed', 'onhold'],
        'done'     => ['done', 'finished', 'complete', 'completed', 'closed', 'shipped', 'delivered'],
    ];

    /**
     * The field each column becomes. A field goes to the first column that names it.
     *
     * @param  list<string>  $header
     * @return list<string|null>
     */
    public static function mapping(array $header): array
    {
        $taken = [];

        return array_map(function (string $column) use (&$taken): ?string {
            $name = self::normalise($column);

            foreach (self::FIELD_NAMES as $field => $names) {
                if (! in_array($field, $taken, true) && in_array($name, $names, true)) {
                    $taken[] = $field;

                    return $field;
                }
            }

            return null;
        }, $header);
    }

    /**
     * The status each value becomes. Words it doesn't know become Planned.
     *
     * @param  list<string>  $values
     * @return array<string, string>
     */
    public static function statuses(array $values): array
    {
        $statuses = [];

        foreach ($values as $value) {
            $word = self::normalise($value);
            $statuses[$value] = ProjectStatus::Planned->value;

            foreach (self::STATUS_WORDS as $status => $words) {
                if (in_array($word, $words, true)) {
                    $statuses[$value] = $status;
                }
            }
        }

        return $statuses;
    }

    /**
     * How the dates are written, and the date that showed it, such as 31/01/2027, where the 31 can only be a day.
     * Without such a date it says day/month/year and names none.
     *
     * @param  list<string>  $values
     * @return array{string, string|null}
     */
    public static function dateFormat(array $values): array
    {
        foreach ($values as $value) {
            if (preg_match('/^\d{4}-\d{1,2}-\d{1,2}$/', $value)) {
                return ['ymd', $value];
            }

            if (preg_match('/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-]\d{2,4}$/', $value, $parts)) {
                if ((int) $parts[1] > 12) {
                    return ['dmy', $value];
                }

                if ((int) $parts[2] > 12) {
                    return ['mdy', $value];
                }
            }
        }

        return ['dmy', null];
    }

    private static function normalise(string $text): string
    {
        return preg_replace('/[^a-z0-9]/', '', mb_strtolower($text)) ?? '';
    }
}
