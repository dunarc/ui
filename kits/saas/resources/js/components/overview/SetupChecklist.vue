<script setup lang="ts">
import { Camera, Check, Plus } from '@dunarc/icons';
// @kit teams
import { UserPlus } from '@dunarc/icons';
// @end
import { Link } from '@inertiajs/vue3';
// @kit teams
import { usePage } from '@inertiajs/vue3';
// @end
import { computed } from 'vue';
import { XButton } from '@/components/x/button';
import { XProgress } from '@/components/x/progress';
import { useNewProject } from '@/composables/useNewProject';
import { show as settings } from '@/routes/settings';
// @kit teams
import type { SharedProps } from '@/types';
// @end
import type { SetupStep } from '@/types/overview';

/* A new account's first steps. It goes once the first project is made. */
const props = defineProps<{ steps: SetupStep[] }>();

const newProject = useNewProject();

const name = computed(() => {
    // @kit teams
    const team = usePage<SharedProps>().props.team?.current;

    if (team) {
        return team.name;
    }

    // @end
    return 'your account';
});
const done = computed(() => props.steps.filter((step) => step.done).length);

// Where each step's button goes. A step with no place to go yet shows no button.
const actions: Partial<
    Record<
        SetupStep['key'],
        { label: string; href: string; icon: typeof Camera }
    >
> = {
    // @kit teams
    invite: {
        label: 'Invite',
        href: settings({ section: 'members' }).url,
        icon: UserPlus,
    },
    // @end
    photo: {
        label: 'Open settings',
        href: settings({ section: 'profile' }).url,
        icon: Camera,
    },
};
</script>

<template>
    <section
        class="flex min-w-0 flex-col gap-3.5 rounded-card border border-card-border bg-card px-5 pt-5 pb-2 sm:px-6"
    >
        <div class="flex items-baseline gap-3">
            <h2 class="text-base font-semibold">Set up {{ name }}</h2>
            <span
                class="ml-auto font-mono text-[0.8125rem] text-muted-foreground"
                >{{ done }} of {{ steps.length }} done</span
            >
        </div>
        <XProgress
            :value="done"
            :max="steps.length"
            size="sm"
            label="Set-up steps done"
        />
        <ul role="list">
            <li
                v-for="step in steps"
                :key="step.key"
                class="flex items-center gap-3.5 border-t border-border py-3.5"
            >
                <span
                    v-if="step.done"
                    class="grid size-6.5 shrink-0 place-items-center rounded-full bg-success text-success-foreground"
                >
                    <Check class="size-3.5" />
                    <span class="sr-only">Done:</span>
                </span>
                <span
                    v-else
                    class="size-6.5 shrink-0 rounded-full border-[1.5px] border-dashed border-border-strong"
                />
                <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span
                        :class="[
                            'text-sm font-medium',
                            step.done &&
                                'text-muted-foreground line-through decoration-border-strong',
                        ]"
                        >{{ step.title }}</span
                    >
                    <span class="text-[0.8125rem] text-muted-foreground">{{
                        step.note
                    }}</span>
                </span>
                <XButton
                    v-if="!step.done && step.key === 'project'"
                    size="sm"
                    @click="newProject.start()"
                >
                    <Plus class="size-4" />
                    New project
                </XButton>
                <XButton
                    v-else-if="!step.done && actions[step.key]"
                    as-child
                    severity="secondary"
                    size="sm"
                >
                    <Link :href="actions[step.key]!.href">
                        <component
                            :is="actions[step.key]!.icon"
                            class="size-4"
                        />
                        {{ actions[step.key]!.label }}
                    </Link>
                </XButton>
            </li>
        </ul>
    </section>
</template>
