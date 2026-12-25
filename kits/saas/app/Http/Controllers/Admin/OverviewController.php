<?php

namespace App\Http\Controllers\Admin;

use SplFileObject;
use Inertia\Inertia;
use Inertia\Response;
use App\Support\Admin\Overview;
use App\Http\Controllers\Controller;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The owner admin's first page, and its last 12 months as a CSV file.
 */
class OverviewController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Overview', (new Overview)->toPage());
    }

    public function export(): StreamedResponse
    {
        $months = (new Overview)->months();

        return response()->streamDownload(function () use ($months): void {
            $file = new SplFileObject('php://output', 'w');
            $file->fputcsv(array_keys($months[0]), escape: '');

            foreach ($months as $month) {
                $file->fputcsv($month, escape: '');
            }
        }, 'overview-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }
}
