<?php

namespace App\Billing;

use App\Models\Team;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * An invoice in Settings › Billing. The payment provider's webhook adds and updates it, so the page never waits
 * on the provider. One made without a provider, such as the demo's, has no provider_id and no PDF of its own.
 *
 * @property string|null $provider_id
 * @property string $number
 * @property string $description
 * @property int $amount
 * @property string $currency
 * @property bool $one_off
 * @property string $status
 * @property string|null $failure
 * @property int $attempts
 * @property Carbon|null $next_attempt_at
 * @property string|null $card_brand
 * @property string|null $card_last4
 * @property int $refunded
 * @property Carbon|null $refunded_at
 * @property string|null $pdf_url
 * @property string|null $pay_url
 * @property Carbon|null $paid_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Guarded(['id'])]
class BillingInvoice extends Model
{
    // @kit !teams
    /**
     * Who paid it.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // @end
    // @kit teams
    /**
     * The team that paid it.
     *
     * @return BelongsTo<Team, $this>
     */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    // @end
    public function isPaid(): bool
    {
        return $this->status === 'paid';
    }

    public function hasFailed(): bool
    {
        return $this->status === 'failed';
    }

    /**
     * What is left of a payment after its refunds, and the most a new refund can be.
     */
    public function refundable(): int
    {
        return $this->isPaid() ? max(0, $this->amount - $this->refunded) : 0;
    }

    /**
     * Keeps how much was given back so far, all refunds together, so the same news twice changes nothing.
     */
    public function recordRefund(int $total): void
    {
        $total = min($total, $this->amount);

        if ($total <= $this->refunded) {
            return;
        }

        $this->forceFill([
            'refunded'    => $total,
            'refunded_at' => now(),
        ])->save();
    }

    /**
     * A row of the Invoices table.
     *
     * @return array{id: int, date: string, description: string, oneOff: bool, amount: int, refunded: int, currency: string, status: string}
     */
    public function toRow(): array
    {
        return [
            'id'          => (int) $this->getKey(),
            'date'        => ($this->paid_at ?? $this->created_at ?? now())->toDateString(),
            'description' => $this->description,
            'oneOff'      => $this->one_off,
            'amount'      => $this->amount,
            'refunded'    => $this->refunded,
            'currency'    => $this->currency,
            'status'      => $this->status,
        ];
    }
    // @kit admin

    /**
     * "Card expired", for the admin, when the payment provider said why.
     */
    public function failureLabel(): ?string
    {
        return match ($this->failure) {
            'expired'  => 'Card expired',
            'funds'    => 'Not enough money on the card',
            'confirm'  => 'Bank check not finished',
            'declined' => 'Bank declined',
            default    => null,
        };
    }

    /**
     * A payment in the owner admin.
     *
     * @return array<string, mixed>
     */
    public function toAdminRow(): array
    {
        return [
            'id'          => $this->getKey(),
            'date'        => ($this->paid_at ?? $this->created_at ?? now())->toDateString(),
            'description' => $this->description,
            'oneOff'      => $this->one_off,
            'amount'      => Money::format($this->amount, $this->currency),
            'refunded'    => $this->refunded > 0 ? Money::format($this->refunded, $this->currency) : null,
            'status'      => $this->refunded > 0 && $this->refundable() === 0 ? 'refunded' : $this->status,
            'because'     => $this->hasFailed() ? $this->failureLabel() : null,
            'card'        => $this->card_last4 !== null ? [
                'brand' => (string) $this->card_brand,
                'last4' => $this->card_last4,
            ] : null,
        ];
    }
    // @end

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'one_off'         => 'boolean',
            'refunded'        => 'integer',
            'refunded_at'     => 'datetime',
            'next_attempt_at' => 'datetime',
            'paid_at'         => 'datetime',
        ];
    }
}
