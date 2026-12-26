<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import PageTitle from '@/components/PageTitle.vue';
import type { ProjectsIndexProps } from '@/types/projects';

/* The top of the projects page: its name, the buttons beside it, and the views with their own buttons. */
const props = defineProps<{ views: ProjectsIndexProps['views'] }>();

const page = usePage();
const total = computed(
    () => props.views.find((view) => view.value === 'all')?.count ?? 0,
);
const workspace = computed(() => {
    // @kit teams
    if (page.props.team) {
        return page.props.team.current.name;
    }

    // @end
    return page.props.name;
});

defineSlots<{
    /** Import and New project. */
    actions(): unknown;
    /** Save view and Delete this view. */
    tools(): unknown;
    /** The views, as tabs in the look given. */
    default(props: { tabs: 'pill' | 'underline' }): unknown;
}>();
</script>

<template>
    <section class="flex flex-wrap items-end gap-4">
        <PageTitle
            title="Projects"
            :count="total"
            :summary="`Everything ${workspace} is working on, in one list.`"
        />
        <div class="flex flex-wrap gap-2.5 md:ml-auto">
            <slot name="actions" />
        </div>
    </section>

    <div class="relative">
        <div
            class="flex flex-wrap justify-end gap-1 empty:hidden md:absolute md:top-1 md:right-0"
        >
            <slot name="tools" />
        </div>
        <slot tabs="underline" />
    </div>
</template>
