<script setup lang="ts">
import { Plus, TrendingUp, Upload } from '@dunarc/icons';
import { Link, usePage } from '@inertiajs/vue3';
import { XButton } from '@/components/x/button';
import { XDotGrid } from '@/components/x/dot-grid';
import { XEmptyState } from '@/components/x/empty-state';
import { XKbd } from '@/components/x/kbd';
import { useNewProject } from '@/composables/useNewProject';
import { importMethod } from '@/routes/projects';
import { template } from '@/routes/projects/import';

/* Projects before the first one: a drawing of a project card, the button to make one, and a way in from a spreadsheet. */
const page = usePage();
const newProject = useNewProject();
</script>

<template>
    <div
        class="relative isolate flex min-h-[calc(100dvh-12rem)] items-center justify-center overflow-hidden px-2 py-12"
    >
        <XDotGrid :gap="22" fade="center" scrim class="-z-1" />
        <XEmptyState
            title-as="h1"
            title="Start your first project"
            :description="`Give it a name, a status and a due date. It shows on the overview straight away, and nothing is shared outside ${page.props.name}.`"
            class="max-w-130 [&_h1]:text-[1.875rem] [&_h1]:leading-tight [&_h1]:font-semibold [&_h1]:tracking-[-0.03em]"
        >
            <template #media>
                <div class="relative h-47.5 w-75" aria-hidden="true">
                    <div
                        class="absolute top-6.5 left-8.5 h-33 w-58 -rotate-7 rounded-2xl border border-border bg-card opacity-70"
                    />
                    <div
                        class="absolute top-5.5 left-8.5 h-33 w-58 rotate-5 rounded-2xl border border-border bg-card opacity-85"
                    />
                    <div
                        class="absolute top-5 left-7.5 flex h-35 w-60 flex-col gap-3 rounded-2xl border border-border-strong bg-card p-4"
                    >
                        <div class="flex items-center gap-2.5">
                            <span
                                class="grid size-7.5 place-items-center rounded-lg border-[1.5px] border-dashed border-primary/55 bg-primary/10 text-primary-ink"
                            >
                                <Plus class="size-4" />
                            </span>
                            <span class="flex flex-1 flex-col gap-1.25">
                                <span
                                    class="h-2 w-[70%] rounded-[3px] bg-foreground/85"
                                />
                                <span
                                    class="h-1.5 w-[40%] rounded-[3px] bg-border-strong"
                                />
                            </span>
                        </div>
                        <span
                            class="h-1.5 overflow-hidden rounded-[3px] bg-muted"
                        >
                            <span class="block h-full w-[35%] bg-primary" />
                        </span>
                        <span class="flex items-center justify-between">
                            <span class="h-5 w-16 rounded-md bg-muted" />
                            <span class="flex">
                                <span
                                    class="size-5 rounded-full bg-[#E8D9C9] ring-2 ring-card"
                                />
                                <span
                                    class="-ml-1.5 size-5 rounded-full bg-[#D7E3F4] ring-2 ring-card"
                                />
                            </span>
                        </span>
                    </div>
                    <div
                        class="absolute top-0 right-0.5 flex h-7 items-center gap-1.5 rounded-full bg-primary px-2.5 text-xs font-medium text-primary-foreground"
                    >
                        <TrendingUp class="size-3.5" />
                        On track
                    </div>
                </div>
            </template>
            <template #action>
                <div class="flex flex-col items-center gap-4">
                    <div class="flex flex-wrap justify-center gap-2.5">
                        <XButton size="lg" @click="newProject.start()">
                            <Plus class="size-4" />
                            New project
                            <XKbd>C</XKbd>
                        </XButton>
                        <XButton
                            as-child
                            size="lg"
                            severity="secondary"
                            scheme="outline"
                            class="bg-card"
                        >
                            <Link :href="importMethod().url">
                                <Upload class="size-4" />
                                Import from CSV
                            </Link>
                        </XButton>
                    </div>
                    <p class="text-[0.8125rem] text-muted-foreground">
                        Moving from a spreadsheet?
                        <a
                            :href="template().url"
                            download
                            class="font-medium text-primary-ink hover:underline"
                            >Download the CSV template</a
                        >
                    </p>
                </div>
            </template>
        </XEmptyState>
    </div>
</template>
