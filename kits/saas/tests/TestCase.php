<?php

namespace Tests;

use App\Models\User;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Storage;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // @kit teams
        // Links made before anyone signs in still need a team, as a visitor's would.
        URL::defaults(['team' => 'no-team']);
        // @end
        // Pages render without a build, so the tests run before `npm run build`.
        $this->withoutVite();

        // Project files go to a disk in memory, never into storage/.
        Storage::fake(config()->string('projects.files.disk'));
        // @kit billing

        // Everyone gets a plan without limits, so tests of other things never meet one. tests/Feature/Billing puts Starter back.
        config(['billing.free_plan' => 'business']);
        // @end
    }
    // @kit teams

    /**
     * Links made in a test carry the team the person has open, as they do in a request.
     */
    public function actingAs(Authenticatable $user, $guard = null): static
    {
        if ($user instanceof User && $user->currentTeam) {
            URL::defaults(['team' => $user->currentTeam->slug]);
        }

        return parent::actingAs($user, $guard);
    }
    // @end
}
