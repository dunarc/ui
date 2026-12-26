<script setup lang="ts">
// @kit teams
import { UserPlus } from '@dunarc/icons';
// @end
import { Link } from '@inertiajs/vue3';
// @kit teams
import { router } from '@inertiajs/vue3';
// @end
import { computed, ref } from 'vue';
// @kit teams
import { XAvatar } from '@/components/x/avatar';
// @end
import { XButton } from '@/components/x/button';
import { show } from '@/routes/projects';
// @kit teams
import { update as addToProject } from '@/routes/projects/requests';
// @end
import type { WaitingItem } from '@/types/overview';

/* The most urgent thing that needs the person. "Not now" moves on to the next one until the page opens again. */
const props = defineProps<{ items: WaitingItem[] }>();

const skipped = ref<WaitingItem['id'][]>([]);
const waiting = computed(() =>
    props.items.filter((item) => !skipped.value.includes(item.id)),
);
const item = computed(() => waiting.value[0]);

/** A request names the person by their first name, so the line stays short. */
const title = computed(() => {
    let text = item.value?.title ?? '';
    // @kit teams
    const name = item.value?.request?.name;

    if (name) {
        text = text.replace(name, name.split(' ')[0] ?? name);
    }
    // @end

    return text;
});

const target = computed(() => {
    const found = {
        label: 'Open project',
        href: item.value ? show({ project: item.value.key }).url : '',
    };
    // @kit teams
    if (item.value?.kind === 'request') {
        found.label = 'See who asked';
        found.href = item.value.href ?? found.href;
    }
    // @end

    return found;
});

/** "2 more things need you". */
const more = computed(() => {
    const count = waiting.value.length - 1;

    return count === 1
        ? '1 more thing needs you'
        : `${count} more things need you`;
});
// @kit teams

const adding = ref(false);

function add(asked: WaitingItem): void {
    if (!asked.request) {
        return;
    }

    router.post(
        addToProject({ project: asked.key, access: asked.request.id }).url,
        {},
        {
            preserveScroll: true,
            onStart: () => (adding.value = true),
            onFinish: () => (adding.value = false),
        },
    );
}
// @end
</script>

<template>
    <div
        v-if="item"
        class="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-lg bg-primary/11 p-4 md:p-4.5 dark:bg-primary/22"
    >
        <div class="flex min-w-0 flex-[1_1_16rem] flex-col items-start">
            <span
                class="inline-flex h-6.5 items-center gap-1.5 rounded-full bg-card px-2.5 text-xs font-medium"
            >
                <span class="size-1.5 rounded-full bg-primary-ink" />
                Waiting on you
            </span>
            <h2 class="mt-2.25 text-lg leading-snug font-semibold">
                {{ title }}
            </h2>
            <p class="text-[0.8125rem] text-foreground/75">
                {{ item.meta
                }}<template v-if="waiting.length > 1"> · {{ more }}</template>
            </p>
        </div>
        <div class="flex items-center gap-2.5 max-md:w-full">
            <!-- @kit teams -->
            <XAvatar
                v-if="item.request"
                :name="item.request.name"
                :src="item.request.avatar"
                class="max-md:hidden"
                colorful
                decorative
            />
            <!-- @end -->
            <XButton
                severity="secondary"
                shape="pill"
                class="h-11 px-4.5 max-md:flex-1"
                @click="skipped.push(item.id)"
            >
                Not now
            </XButton>
            <!-- @kit teams -->
            <XButton
                v-if="item.request"
                shape="pill"
                class="h-11 px-4.5 max-md:flex-1"
                :loading="adding"
                @click="add(item)"
            >
                <UserPlus class="size-4" />
                Add to project
            </XButton>
            <template v-else>
                <!-- @end -->
                <XButton
                    as-child
                    shape="pill"
                    class="h-11 px-4.5 max-md:flex-1"
                >
                    <Link :href="target.href">{{ target.label }}</Link>
                </XButton>
                <!-- @kit teams -->
            </template>
            <!-- @end -->
        </div>
    </div>
</template>
