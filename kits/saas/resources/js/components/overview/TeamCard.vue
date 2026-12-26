<script setup lang="ts">
import { Activity, ArrowUpRight } from '@dunarc/icons';
// @kit teams
import { Users } from '@dunarc/icons';
// @end
import { Link } from '@inertiajs/vue3';
// @kit teams
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
// @end
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { XButton } from '@/components/x/button';
import { activity as activityPage } from '@/routes';
import CardHeading from './CardHeading.vue';

/* What happened lately, and with teams, how many people there are. */
defineProps<{ items: XActivity[]; sinceYesterday: boolean }>();

let heading = { icon: Activity, title: 'Activity' };
// @kit teams
heading = { icon: Users, title: 'Team' };

const team = computed(() => usePage().props.team?.current);

/** Owners and admins also see the invites, and the seats while the plan counts them. */
const stats = computed(() => {
    const runs = team.value?.role === 'owner' || team.value?.role === 'admin';
    const list = [{ label: 'members', value: team.value?.members ?? 0 }];

    if (runs) {
        list.push({ label: 'invites open', value: team.value?.invites ?? 0 });
    }

    // @kit billing
    if (runs && team.value?.seats) {
        const unit = team.value.seats.perSeat ? 'seats' : 'places';

        list.push({ label: `${unit} left`, value: team.value.seats.left });
    }

    // @end
    return list;
});
// @end
</script>

<template>
    <section
        class="flex min-w-0 flex-col gap-4 rounded-card border border-card-border bg-card px-3.5 py-4 md:p-4.5"
    >
        <CardHeading
            :icon="heading.icon"
            :title="heading.title"
            :note="
                sinceYesterday
                    ? 'What changed since yesterday'
                    : 'Quiet since yesterday'
            "
        >
            <XButton
                as-child
                icon
                size="sm"
                severity="neutral"
                shape="pill"
                class="size-9 bg-foreground text-background hover:bg-foreground/85"
            >
                <Link :href="activityPage().url" aria-label="All activity">
                    <ArrowUpRight class="size-4" />
                </Link>
            </XButton>
        </CardHeading>
        <!-- @kit teams -->
        <dl class="flex gap-2">
            <div
                v-for="stat in stats"
                :key="stat.label"
                class="flex min-w-0 flex-1 flex-col-reverse rounded-lg bg-muted px-3.25 py-2.75"
            >
                <dt class="truncate text-xs text-muted-foreground">
                    {{ stat.label }}
                </dt>
                <dd class="text-xl leading-snug font-semibold tabular-nums">
                    {{ stat.value }}
                </dd>
            </div>
        </dl>
        <!-- @end -->
        <XActivityFeed
            :items="items.slice(0, 5)"
            variant="list"
            label="Latest activity"
            class="-my-2"
        />
    </section>
</template>
