<?php

namespace App\Billing\Concerns;

use App\Models\Team;
use App\Billing\Plan;
use App\Billing\Plans;
use DateTimeInterface;
use App\Models\ProjectFile;

/**
 * The plan of whoever pays, and what it leaves room for. Billable fills in the payment provider's part.
 */
trait HasPlan
{
    /**
     * The payment provider's price of a running subscription, or null without one.
     */
    abstract public function subscribedPrice(): ?string;

    /**
     * The seats on a running subscription, or null without one.
     */
    abstract public function subscribedSeats(): ?int;

    /**
     * The extra storage bought as add-ons, in gigabytes.
     */
    abstract public function addOnStorageGb(): int;

    /**
     * True during the trial that needs no card, kept in trial_ends_at on whoever pays.
     */
    public function onFreeTrial(): bool
    {
        $ends = $this->getAttribute('trial_ends_at');

        return $ends instanceof DateTimeInterface && $ends > now();
    }

    /**
     * Starts the trial that needs no card, while config/billing.php has trial days.
     */
    public function startTrial(): void
    {
        $ends = Plans::trialEndsAt();

        if ($ends !== null) {
            $this->forceFill(['trial_ends_at' => $ends])->saveQuietly();
        }
    }

    /**
     * The plan paid for, the trial plan, or the free one.
     */
    public function plan(): Plan
    {
        $price = $this->subscribedPrice();
        $paid = $price !== null ? Plans::forPrice($price) : null;

        if ($paid !== null) {
            return $paid[0];
        }
        // @kit admin

        // The plan an admin keeps on for them, as while a payment problem is being sorted out.
        $extra = $this->extraTimePlan();

        if ($extra !== null) {
            return $extra;
        }
        // @end

        return $this->onFreeTrial() ? Plans::trial() : Plans::free();
    }

    /**
     * 'monthly' or 'yearly' while paying, otherwise null.
     */
    public function billingPeriod(): ?string
    {
        $price = $this->subscribedPrice();

        return $price !== null ? (Plans::forPrice($price)[1] ?? null) : null;
    }

    /**
     * The seats paid for on a plan priced per seat. Null on a flat or free plan, and during the trial.
     */
    public function seats(): ?int
    {
        return $this->plan()->perSeat() ? $this->subscribedSeats() : null;
    }

    /**
     * People in the team and invites still open, since an invite keeps a seat for its person until it expires.
     */
    public function seatsTaken(): int
    {
        $taken = 1;
        // @kit teams
        if ($this instanceof Team) {
            $invited = $this->invitations()->where('expires_at', '>', now())->count();
            $taken = $this->members()->count() + $invited;
        }
        // @end

        return $taken;
    }

    /**
     * How many people the plan has room for: the seats bought, or the plan's member limit. Null means any number.
     */
    public function memberLimit(): ?int
    {
        $plan = $this->plan();

        if ($plan->perSeat()) {
            return config('billing.seats') === 'auto' ? null : $this->seats();
        }

        return $plan->limit('members');
    }

    /**
     * Whether that many more people can join or be invited.
     */
    public function hasRoomFor(int $people = 1): bool
    {
        $limit = $this->memberLimit();

        return $limit === null || $this->seatsTaken() + $people <= $limit;
    }

    /**
     * The file storage of the plan and any storage bought on top, in bytes. Null means there is no limit.
     */
    public function storageLimit(): ?int
    {
        $gigabytes = $this->plan()->storageGb($this->seats() ?? 1);

        return $gigabytes !== null ? ($gigabytes + $this->addOnStorageGb()) * 1024 ** 3 : null;
    }

    /**
     * The bytes taken by the files of every project paid for here.
     */
    public function storageUsed(): int
    {
        $column = 'owner_id';
        // @kit teams
        $column = 'team_id';
        // @end

        return (int) ProjectFile::query()
            ->whereHas('project', fn ($query) => $query->withTrashed()->where($column, $this->getKey()))
            ->sum('size');
    }
}
