<?php

namespace App\Actions\Admin;

use App\Models\Team;
use App\Models\User;
use App\Enums\AuditKind;
use App\Models\AdminAudit;
use Illuminate\Database\Eloquent\Model;

/**
 * Adds an entry to the audit log, such as "Suspended Adaeze Braithwaite", with the admin's reason and address.
 */
class RecordAudit
{
    /**
     * @param  Model|null  $about  The person or team it was about, to find it from their page.
     */
    public function handle(User $admin, AuditKind $kind, string $text, ?string $reason = null, ?Model $about = null): AdminAudit
    {
        $entry = [
            'admin_id'   => $admin->getKey(),
            'admin_name' => $admin->name,
            'kind'       => $kind,
            'text'       => $text,
            'reason'     => filled($reason) ? $reason : null,
            'user_id'    => $about instanceof User ? $about->getKey() : null,
            'ip'         => request()->ip(),
            'created_at' => now(),
        ];
        // @kit teams
        $entry['team_id'] = $about instanceof Team ? $about->getKey() : null;
        // @end

        return AdminAudit::query()->create($entry);
    }
}
