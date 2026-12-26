<script setup lang="ts">
import { Camera, Check, ListChecks, Plus } from '@dunarc/icons';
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
import type { SetupStep } from '@/types/overview';
import CardHeading from './CardHeading.vue';

/* A new account's first steps. The card goes away once the first project is made. */
const props = defineProps<{ steps: SetupStep[] }>();

const newProject = useNewProject();

const name = computed(() => {
    let text = 'your account';
    // @kit teams
    text = usePage().props.team?.current.name ?? text;
    // @end

    return text;
});
const done = computed(() => props.steps.filter((step) => step.done).length);
/** The first step still to do stands out. */
const next = computed(() => props.steps.find((step) => !step.done));
const headings: Record<SetupStep['key'], string> = {
    account: '',
    project: 'Your first project is next',
    invite: 'Your team is next',
    photo: 'Your photo is next',
};

// Where each step's button goes. New project opens its dialog.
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
const numbers = ['No', 'One', 'Two', 'Three', 'Four'];
</script>

<template>
    <section
        class="flex min-w-0 flex-col gap-4 rounded-card border border-card-border bg-card px-3.5 py-4 md:p-4.5"
    >
        <CardHeading
            :icon="ListChecks"
            :title="`Set up ${name}`"
            :note="`${numbers[steps.length] ?? steps.length} short steps`"
        />
        <div
            class="grid flex-1 gap-4 md:grid-cols-[minmax(0,1fr)_13.25rem] xl:max-[85rem]:grid-cols-[minmax(0,1fr)_10rem]"
        >
            <ol class="flex flex-col gap-1">
                <li
                    v-for="(step, index) in steps"
                    :key="step.key"
                    :class="[
                        'flex flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-lg px-3 py-3 md:min-h-19 md:flex-1 md:py-2.5',
                        step === next && 'bg-muted',
                    ]"
                >
                    <span
                        v-if="step.done"
                        class="grid size-7.5 shrink-0 place-items-center rounded-full bg-success/12 text-success-ink"
                    >
                        <Check class="size-4" />
                        <span class="sr-only">Done:</span>
                    </span>
                    <span
                        v-else
                        :class="[
                            'grid size-7.5 shrink-0 place-items-center rounded-full text-[0.8125rem] font-semibold',
                            step === next
                                ? 'bg-primary text-primary-foreground'
                                : 'border-[1.5px] border-dashed border-border-strong text-muted-foreground',
                        ]"
                        aria-hidden="true"
                        >{{ index + 1 }}</span
                    >
                    <span class="flex min-w-0 flex-[1_1_10rem] flex-col">
                        <span
                            :class="[
                                'text-sm font-semibold',
                                step.done &&
                                    'text-muted-foreground line-through',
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
                        shape="pill"
                        class="max-md:ml-11"
                        @click="newProject.start()"
                    >
                        <Plus class="size-4" />
                        New project
                    </XButton>
                    <XButton
                        v-else-if="!step.done && actions[step.key]"
                        as-child
                        size="sm"
                        severity="secondary"
                        shape="pill"
                        class="max-md:ml-11"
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
            </ol>
            <div
                class="flex items-center gap-4 rounded-lg bg-muted p-4 md:flex-col md:justify-center"
            >
                <XProgress
                    variant="ring"
                    :value="done"
                    :max="steps.length"
                    color="var(--primary)"
                    label="Set-up steps done"
                    class="size-26 md:size-28 [&_circle:first-child]:stroke-border"
                >
                    <span class="flex flex-col items-center">
                        <span class="text-lg leading-tight font-semibold"
                            >{{ done }} of {{ steps.length }}</span
                        >
                        <span class="font-normal text-muted-foreground"
                            >done</span
                        >
                    </span>
                </XProgress>
                <p
                    v-if="next"
                    class="flex flex-col gap-1 text-[0.8125rem] text-muted-foreground md:text-center"
                >
                    <span class="text-sm font-semibold text-foreground">{{
                        headings[next.key]
                    }}</span>
                    This card goes away once you have a project.
                </p>
            </div>
        </div>
    </section>
</template>
