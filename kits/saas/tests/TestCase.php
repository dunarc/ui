<?php

namespace Tests;

use Illuminate\Support\Facades\Storage;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Pages render without a build, so the tests run before `npm run build`.
        $this->withoutVite();

        // Project files go to a disk in memory, never into storage/.
        Storage::fake(config()->string('projects.files.disk'));
    }
}
