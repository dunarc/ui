<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

defineOptions({ layout: { title: 'Overview' } });

const page = usePage();
const now = new Date();

const today = now.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
});

const greeting = computed(() => {
    const hour = now.getHours();
    const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    const firstName = page.props.auth.user?.name.split(' ')[0] ?? '';

    return `Good ${part}, ${firstName}`;
});
</script>

<template>
    <Head title="Overview" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-6 md:px-2 md:py-4">
        <section class="flex flex-col gap-2.5">
            <span
                class="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase"
                >{{ today }}</span
            >
            <h1
                class="text-[2rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[2.625rem]"
            >
                {{ greeting }}
            </h1>
        </section>
    </div>
</template>
