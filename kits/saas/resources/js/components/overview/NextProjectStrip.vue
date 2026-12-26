<script setup lang="ts">
import { Calendar, Plus } from '@dunarc/icons';
// @kit teams
import { UserPlus } from '@dunarc/icons';
// @end
import { Link } from '@inertiajs/vue3';
import { computed } from 'vue';
import { XAvatar } from '@/components/x/avatar';
// @kit teams
import { XAvatarGroup } from '@/components/x/avatar';
// @end
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XProgress } from '@/components/x/progress';
import { XStatusBadge } from '@/components/x/status-badge';
import { useNewProject } from '@/composables/useNewProject';
import { show } from '@/routes/projects';
// @kit teams
import { members } from '@/routes/projects';
// @end
import type { NextProject } from '@/types/overview';

/* The project with the nearest due date, and the New project button. */
const props = defineProps<{ project: NextProject | null }>();

const newProject = useNewProject();

/** "3 days" left, "0 days", or "2 days late". */
const time = computed(() => {
    const days = props.project?.days ?? 0;
    const count = Math.abs(days);

    return {
        label: days < 0 ? 'Late by' : 'Time left',
        count,
        unit: count === 1 ? 'day' : 'days',
    };
});
</script>

<template>
    <section
        aria-label="Next project due"
        class="flex flex-wrap items-center gap-4 rounded-card border border-card-border bg-card p-4 md:gap-6 md:px-5 md:py-4.5"
    >
        <template v-if="project">
            <div class="flex min-w-0 items-center gap-4 max-md:w-full">
                <XAvatar
                    :name="project.name"
                    shape="square"
                    size="lg"
                    :color="project.colour"
                    class="size-14 rounded-xl text-xl"
                    decorative
                />
                <div class="flex min-w-0 flex-col">
                    <h2
                        class="truncate text-xl leading-snug font-semibold tracking-[-0.02em]"
                    >
                        <Link
                            :href="show({ project: project.key }).url"
                            class="hover:underline"
                            >{{ project.name }}</Link
                        >
                    </h2>
                    <p class="truncate text-sm text-muted-foreground">
                        {{ project.key }} · Led by {{ project.lead }}
                    </p>
                    <div class="mt-2 flex flex-wrap gap-1.5">
                        <XStatusBadge :status="project.status" size="sm" />
                        <XBadge class="gap-1.5">
                            <Calendar class="size-3.5" />
                            Due {{ project.due }}
                        </XBadge>
                    </div>
                </div>
            </div>
            <div
                class="flex flex-col justify-center gap-1.75 self-stretch border-border max-md:flex-1 md:w-38 md:border-l md:pl-6"
            >
                <span class="text-[0.8125rem] text-muted-foreground"
                    >Milestones</span
                >
                <span class="flex items-baseline gap-1.5">
                    <span
                        class="text-xl leading-tight font-semibold tabular-nums"
                        >{{ project.milestones.done }}</span
                    >
                    <span class="text-sm text-muted-foreground"
                        >of {{ project.milestones.total }} done</span
                    >
                </span>
                <XProgress
                    :value="project.progress"
                    size="sm"
                    color="var(--primary)"
                    :label="`${project.name}, done`"
                />
            </div>
            <div
                class="flex flex-col justify-center gap-1 self-stretch border-border max-md:flex-1 md:w-38 md:border-l md:pl-6"
            >
                <span class="text-[0.8125rem] text-muted-foreground">{{
                    time.label
                }}</span>
                <span class="flex items-baseline gap-1.5">
                    <span
                        :class="[
                            'text-xl leading-tight font-semibold tabular-nums',
                            project.days < 0 && 'text-destructive-ink',
                        ]"
                        >{{ time.count }}</span
                    >
                    <span class="text-sm text-muted-foreground">{{
                        time.unit
                    }}</span>
                </span>
                <span
                    v-if="project.milestone"
                    class="truncate text-[0.8125rem] text-muted-foreground"
                    >Next: {{ project.milestone }}</span
                >
            </div>
        </template>
        <div v-else class="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 class="text-lg font-semibold">Nothing is due</h2>
            <p class="text-sm text-muted-foreground">
                Give a project a due date, and the nearest one shows here.
            </p>
        </div>
        <div class="ml-auto flex items-center gap-2.5 max-md:w-full">
            <!-- @kit teams -->
            <XAvatarGroup
                v-if="project"
                :people="project.people"
                :max="4"
                colorful
                class="mr-1.5 max-md:hidden lg:max-[85rem]:hidden"
            />
            <XButton
                v-if="project?.canUpdate"
                as-child
                severity="secondary"
                shape="pill"
                class="h-11 px-4.5 max-md:flex-1"
            >
                <Link :href="members({ project: project.key }).url">
                    <UserPlus class="size-4" />
                    Invite
                </Link>
            </XButton>
            <!-- @end -->
            <XButton
                shape="pill"
                class="h-11 px-4.5 max-md:flex-1"
                @click="newProject.start()"
            >
                <Plus class="size-4" />
                New project
            </XButton>
        </div>
    </section>
</template>
