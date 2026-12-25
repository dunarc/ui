<?php

namespace App\Http\Controllers\Admin;

use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Support\Admin\TeamList;
use App\Support\Admin\TablePage;
use App\Http\Controllers\Controller;

/**
 * Teams in the owner admin: the list, with the panel of one team over it.
 */
class TeamController extends Controller
{
    public function index(Request $request): Response
    {
        $list = new TeamList($request);

        return Inertia::render('admin/Teams', [
            'teams'  => fn () => TablePage::from($list->page()),
            'counts' => fn () => TeamList::counts(),
            'tab'    => $list->tab(),
            'panel'  => fn () => $list->panel(),
            'query'  => $request->query(),
        ]);
    }
}
