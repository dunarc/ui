<?php

namespace App\Http\Controllers\Settings;

use App\Support\PageBehind;
use Illuminate\Http\Request;
use App\Support\SettingsData;
use App\Enums\SettingsSection;
use App\Http\Controllers\Controller;
use Inertia\Response as InertiaResponse;

/**
 * Opens the settings dialog over the page someone came from. The page gets the dialog's data as its `settings` prop.
 */
class SettingsController extends Controller
{
    public function show(Request $request, ?SettingsSection $section = null): InertiaResponse
    {
        [$page, $from] = PageBehind::render($request, route('overview'));

        return $page->with('settings', fn (): array => SettingsData::for($request, $section, $from));
    }
}
