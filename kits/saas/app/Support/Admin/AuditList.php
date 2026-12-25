<?php

namespace App\Support\Admin;

use App\Models\User;
use App\Enums\AuditKind;
use App\Models\AdminAudit;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * The audit log: newest first, by admin, by kind, and by the user or team it was about, read from the address.
 */
final class AuditList
{
    public function __construct(private Request $request) {}

    /**
     * One page of entries, in the shape the page takes.
     *
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function page(): LengthAwarePaginator
    {
        $search = $this->request->string('search')->trim()->value();
        $kind = AuditKind::tryFrom($this->request->string('kind')->value());

        return AdminAudit::query()
            ->when($this->request->integer('admin'), fn (Builder $query, int $admin) => $query->where('admin_id', $admin))
            ->when($kind, fn (Builder $query, AuditKind $kind) => $query->where('kind', $kind))
            ->when($this->request->query('user'), fn (Builder $query, mixed $user) => $query->where('user_id', $user))
            // @kit teams
            ->when($this->request->query('team'), fn (Builder $query, mixed $team) => $query->where('team_id', $team))
            // @end
            ->when($search !== '', fn (Builder $query) => $query->whereLike('text', "%{$search}%"))
            ->latest('created_at')
            ->latest('id')
            ->paginate(25)
            ->withQueryString()
            ->through(fn (AdminAudit $audit) => self::row($audit));
    }

    /**
     * The admins to filter by: everyone who has an entry, and the admins today.
     *
     * @return list<array{value: int, label: string}>
     */
    public static function admins(): array
    {
        $ids = AdminAudit::query()->whereNotNull('admin_id')->distinct()->pluck('admin_id');

        $admins = User::query()
            ->whereIn('id', $ids)
            ->orWhereHas('admin')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (User $user) => [
                'value' => (int) $user->getKey(),
                'label' => $user->name,
            ])
            ->all();

        return array_values($admins);
    }

    /**
     * The kinds of action, for the filter.
     *
     * @return list<array{value: string, label: string}>
     */
    public static function kinds(): array
    {
        return array_map(fn (AuditKind $kind) => [
            'value' => $kind->value,
            'label' => $kind->label(),
        ], AuditKind::cases());
    }

    /**
     * One entry, in the shape the page takes.
     *
     * @return array<string, mixed>
     */
    private static function row(AdminAudit $audit): array
    {
        return [
            'id'     => $audit->getKey(),
            'at'     => $audit->created_at->toIso8601String(),
            'admin'  => $audit->admin_name,
            'avatar' => $audit->admin?->avatar_url,
            'text'   => $audit->text,
            'reason' => $audit->reason,
            'kind'   => $audit->kind->value,
            'ip'     => $audit->ip,
        ];
    }
}
