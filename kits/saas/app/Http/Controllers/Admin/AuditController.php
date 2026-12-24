<?php

namespace App\Http\Controllers\Admin;

use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Support\Admin\AuditList;
use App\Support\Admin\TablePage;
use App\Http\Controllers\Controller;

/**
 * The audit log: everything admins did here. Nobody can edit or delete its entries.
 */
class AuditController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('admin/Audit', [
            'entries' => TablePage::from((new AuditList($request))->page()),
            'admins'  => AuditList::admins(),
            'kinds'   => AuditList::kinds(),
            'query'   => $request->query(),
        ]);
    }
}
