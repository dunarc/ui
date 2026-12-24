<script setup lang="ts">
import { ArrowLeft, ChevronRight, Undo } from '@dunarc/icons';
import { Head, Link, router, setLayoutProps } from '@inertiajs/vue3';
import { ref } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XDotGrid } from '@/components/x/dot-grid';
import { index, restore, show } from '@/routes/projects';
import type { ProjectGoneProps } from '@/types/projects';

/* A deleted project's address: say what happened, offer Restore while it can be, and a few projects to open instead. */
const props = defineProps<ProjectGoneProps>();

setLayoutProps({
    title: props.project.key,
    trail: [{ title: 'Projects', href: index().url }],
});

const restoring = ref(false);

function restoreProject(): void {
    router.post(
        restore({ project: props.project.key }).url,
        {},
        {
            onStart: () => (restoring.value = true),
            onFinish: () => (restoring.value = false),
        },
    );
}

const days = (count: number) => `${count} ${count === 1 ? 'day' : 'days'}`;
</script>

<template>
    <Head title="Not here any more" />

    <div
        class="relative isolate flex justify-center overflow-hidden px-2 py-12 md:py-16"
    >
        <XDotGrid :gap="22" fade="center" scrim class="-z-1" />
        <div
            class="flex w-full max-w-140 flex-col items-center gap-5.5 text-center"
        >
            <div class="relative h-30 w-37.5" aria-hidden="true">
                <div
                    class="absolute top-4 left-2.5 h-24 w-32.5 rounded-2xl border border-border bg-muted"
                />
                <div
                    class="absolute top-1 left-2.5 h-6 w-14 rounded-t-[0.625rem] border border-b-0 border-border bg-muted"
                />
                <div
                    class="absolute top-8 left-0 grid h-21.5 w-37.5 place-items-center rounded-2xl border border-border-strong bg-card"
                >
                    <span
                        class="font-mono text-[2.125rem] font-medium text-primary-ink"
                        >?</span
                    >
                </div>
            </div>
            <span
                class="grid h-6.5 place-items-center rounded-full border border-border bg-card px-2.5 font-mono text-xs text-muted-foreground"
                >{{ project.key }}</span
            >
            <div class="flex flex-col gap-2.5">
                <h1 class="text-[1.875rem] font-semibold tracking-[-0.035em]">
                    This project is not here any more
                </h1>
                <p class="text-[0.9375rem]/relaxed text-muted-foreground">
                    It was deleted {{ project.deletedAgo }}. You can bring it
                    back for {{ days(project.daysLeft) }} more.
                </p>
            </div>

            <div
                class="flex w-full flex-wrap items-center gap-3.5 rounded-2xl border border-border bg-card py-3.5 pr-3.5 pl-4 text-left"
            >
                <XAvatar
                    :name="project.name"
                    shape="square"
                    size="md"
                    :color="project.colour"
                    decorative
                />
                <span class="flex min-w-0 flex-1 flex-col gap-0.75">
                    <span class="truncate text-[0.9375rem] font-medium">{{
                        project.name
                    }}</span>
                    <span class="text-[0.8125rem] text-muted-foreground">
                        Deleted<template v-if="project.deletedBy">
                            by {{ project.deletedBy }}</template
                        >
                        on {{ project.deletedOn }} ·
                        {{ days(project.daysLeft) }} left to restore
                    </span>
                </span>
                <XButton :loading="restoring" @click="restoreProject">
                    <Undo class="size-4" />
                    Restore
                </XButton>
            </div>

            <div
                v-if="others.length"
                class="flex w-full flex-col gap-2.5 text-left"
            >
                <h2
                    class="pl-1 text-[0.8125rem] font-medium text-muted-foreground"
                >
                    Or open one of these
                </h2>
                <ul
                    class="overflow-hidden rounded-2xl border border-border bg-card"
                    role="list"
                >
                    <li
                        v-for="other in others"
                        :key="other.key"
                        class="border-b border-border last:border-b-0"
                    >
                        <Link
                            :href="show({ project: other.key }).url"
                            class="flex items-center gap-3 px-4 py-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                        >
                            <span
                                class="size-2.25 rounded-[3px]"
                                :style="{ background: other.colour }"
                                aria-hidden="true"
                            />
                            <span class="min-w-0 flex-1 truncate">{{
                                other.name
                            }}</span>
                            <span
                                class="font-mono text-xs text-muted-foreground"
                                >{{ other.key }}</span
                            >
                            <ChevronRight
                                class="size-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                        </Link>
                    </li>
                </ul>
            </div>

            <Link
                :href="index().url"
                class="inline-flex items-center gap-1.5 rounded-sm text-[0.8125rem] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
                <ArrowLeft class="size-4" />
                All projects
            </Link>
        </div>
    </div>
</template>
