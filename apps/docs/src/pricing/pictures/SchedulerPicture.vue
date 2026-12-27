<script setup lang="ts">
const tones = {
    blue: 'bg-info-ink/15 text-info-ink',
    green: 'bg-success-ink/15 text-success-ink',
    amber: 'bg-warning-ink/15 text-warning-ink',
    violet: 'bg-violet-500/20 text-violet-800 dark:text-violet-300',
};

/** Tops and heights are in pixels, from the top of the week. */
const days: { name: string; events: { name: string; tone: keyof typeof tones; top: number; height: number }[] }[] = [
    { name: 'Mon', events: [{ name: 'Team call', tone: 'blue', top: 54, height: 66 }, { name: 'Fitting', tone: 'green', top: 178, height: 54 }] },
    { name: 'Tue', events: [{ name: 'Design day', tone: 'violet', top: 92, height: 96 }] },
    { name: 'Wed', events: [{ name: 'Delivery', tone: 'amber', top: 62, height: 52 }, { name: 'Workshop', tone: 'blue', top: 150, height: 84 }] },
    { name: 'Thu', events: [{ name: 'Photos', tone: 'green', top: 112, height: 72 }] },
    { name: 'Fri', events: [{ name: 'Review', tone: 'violet', top: 54, height: 52 }, { name: 'Launch', tone: 'amber', top: 192, height: 48 }] },
];
</script>

<template>
    <div class="absolute inset-x-7 top-7 -bottom-5 grid grid-cols-5 overflow-hidden rounded-lg border border-border bg-card max-md:inset-x-3.5 max-md:top-5">
        <div class="now absolute inset-x-0 top-43 h-0.5 bg-(--glow)" />
        <div v-for="day in days" :key="day.name" class="relative border-border not-last:border-e">
            <p class="border-b border-border py-2.25 text-center font-medium text-muted-foreground">{{ day.name }}</p>
            <!-- The card colour is under the tint, so the time line passes behind an event. -->
            <div v-for="event in day.events" :key="event.name" class="absolute inset-x-1.25 overflow-hidden rounded-md bg-card max-md:inset-x-0.5" :style="{ top: `${event.top}px`, height: `${event.height}px` }">
                <p :class="['h-full px-2 py-1.5 text-xs font-medium max-md:px-0.75 max-md:text-[0.6875rem] max-md:tracking-tight', tones[event.tone]]">{{ event.name }}</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.now {
    animation: now 8s ease-in-out infinite alternate;
}

@keyframes now {
    from {
        translate: 0 -26px;
    }
    to {
        translate: 0 30px;
    }
}
</style>
