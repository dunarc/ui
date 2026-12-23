{{--
    An invoice to print or save as PDF, for one made without a payment provider: the demo data and the local
    stand-in. Invoices from the provider open the provider's own PDF instead. It needs nothing but this file.
--}}
@php
    use App\Billing\Money;

    $amount = Money::format($invoice->amount, $invoice->currency);
    $country = $details->country !== '' ? Locale::getDisplayRegion("-{$details->country}", 'en') : '';
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Invoice {{ $invoice->number }} · {{ config('app.name') }}</title>
        <style>
            :root { --line: #E5E5E0; --ink: #121211; --ink-2: #4D4D48; --ink-3: #8A8A84; --accent: #5B5BD6; }
            * { box-sizing: border-box; }
            body { margin: 0; padding: 48px 24px; background: #F5F5F2; color: var(--ink); font-family: Geist, ui-sans-serif, system-ui, sans-serif; font-size: 14px; line-height: 1.5; -webkit-font-smoothing: antialiased; }
            main { max-width: 720px; margin: 0 auto; padding: 48px; background: #fff; border: 1px solid var(--line); border-radius: 16px; }
            header { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; }
            h1 { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.03em; }
            .muted { color: var(--ink-2); }
            .faint { color: var(--ink-3); font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px; }
            .pill { display: inline-flex; align-items: center; height: 24px; padding: 0 10px; border-radius: 999px; font-size: 12px; font-weight: 500; }
            .paid { background: #E6F4EA; color: #1E6B34; }
            .open, .failed { background: #FDECEC; color: #A1281F; }
            .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin: 40px 0; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; font-weight: 500; color: var(--ink-3); font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; padding-bottom: 8px; border-bottom: 1px solid var(--line); }
            td { padding: 14px 0; border-bottom: 1px solid var(--line); }
            .end { text-align: right; }
            .total td { border-bottom: 0; font-weight: 600; font-size: 16px; }
            footer { margin-top: 40px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
            button { height: 40px; padding: 0 18px; border: 0; border-radius: 10px; background: var(--accent); color: #fff; font: inherit; font-weight: 500; cursor: pointer; }
            @media print { body { padding: 0; background: #fff; } main { border: 0; padding: 0; } button { display: none; } }
        </style>
    </head>
    <body>
        <main>
            <header>
                <div>
                    <h1>Invoice</h1>
                    <div class="muted">{{ $invoice->number }} · {{ $invoice->created_at?->format('M j, Y') }}</div>
                </div>
                <span @class(['pill', $invoice->status])>{{ ucfirst($invoice->status) }}</span>
            </header>

            <div class="parties">
                <div>
                    <div class="faint">From</div>
                    <div>{{ config('app.name') }}</div>
                </div>
                <div>
                    <div class="faint">Billed to</div>
                    <div>{{ $details->name }}</div>
                    <div class="muted">{{ $details->email }}</div>
                    @if ($details->address !== '')
                        <div class="muted">{{ $details->address }}</div>
                    @endif
                    @if ($details->city !== '' || $country !== '')
                        <div class="muted">{{ collect([$details->city, $country])->filter()->join(', ') }}</div>
                    @endif
                    @if ($details->taxId)
                        <div class="muted">Tax ID {{ $details->taxId }}</div>
                    @endif
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th class="end">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>{{ $invoice->description }}</td>
                        <td class="end">{{ $amount }}</td>
                    </tr>
                    <tr class="total">
                        <td>{{ $invoice->isPaid() ? 'Paid' : 'Due' }}</td>
                        <td class="end">{{ $amount }}</td>
                    </tr>
                </tbody>
            </table>

            <footer>
                <span class="muted">
                    @if ($invoice->paid_at)
                        Paid on {{ $invoice->paid_at->format('M j, Y') }}.
                    @endif
                    Thank you.
                </span>
                <button type="button" onclick="window.print()">Print or save as PDF</button>
            </footer>
        </main>
    </body>
</html>
