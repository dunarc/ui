<?php

namespace App\Http\Controllers\Admin;

use SplFileObject;
use App\Models\Team;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use App\Support\Admin\Revenue;
use App\Billing\BillingInvoice;
use App\Support\Admin\TablePage;
use App\Support\Admin\PaymentList;
use App\Http\Controllers\Controller;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Payments in the owner admin: every charge, refund and failed try, and the list as a CSV file.
 */
class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $list = new PaymentList($request);
        $payer = User::class;
        // @kit teams
        $payer = Team::class;
        // @end

        return Inertia::render('admin/Payments', [
            'payments' => fn () => TablePage::from($list->page()),
            'figures'  => fn () => PaymentList::figures(),
            'failed'   => fn () => Revenue::failed()->count(),
            'webhooks' => fn () => PaymentList::webhooks(),
            'tab'      => $list->tab(),
            'days'     => $list->days(),
            'provider' => $payer::billingProvider(),
            'query'    => $request->query(),
        ]);
    }

    /**
     * The list as it is filtered.
     */
    public function export(Request $request): StreamedResponse
    {
        $query = (new PaymentList($request))->query();

        return response()->streamDownload(function () use ($query): void {
            $file = new SplFileObject('php://output', 'w');
            $file->fputcsv(['Date', 'Who', 'For', 'Invoice', 'Amount', 'Refunded', 'Status', 'Why it failed'], escape: '');

            $query->chunk(500, function ($invoices) use ($file): void {
                /** @var BillingInvoice $invoice */
                foreach ($invoices as $invoice) {
                    $row = PaymentList::row($invoice);
                    $file->fputcsv([
                        $row['date'],
                        $row['payer']['name'] ?? '',
                        $row['description'],
                        $invoice->number,
                        $row['amount'],
                        $row['refunded'] ?? '',
                        $row['status'],
                        $row['because'] ?? '',
                    ], escape: '');
                }
            });
        }, 'payments-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }
}
