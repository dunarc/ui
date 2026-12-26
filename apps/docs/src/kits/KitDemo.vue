<script setup lang="ts">
import { Moon, Sun } from '@dunarc/icons';
import { computed, onMounted, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { XSelectButton } from '@/components/x/select-button';
import { desktopSize, phoneSize, type Screen, type Spot } from './demo';
import KitPicture from './KitPicture.vue';

const props = defineProps<{ screens: Screen[]; /** The kit's folder of pictures. */ folder: string; app: string }>();

const name = ref(props.screens[0]!.name);
// Until someone picks, the width of the window decides, and the page is made without knowing it.
const view = ref<'desktop' | 'phone'>();
const shade = ref<'light' | 'dark'>();
const views = [
    { value: 'desktop', label: 'Desktop' },
    { value: 'phone', label: 'Phone' },
];

const choices = computed(() => (view.value === 'phone' ? props.screens.filter((screen) => screen.phone) : props.screens));
const screen = computed(() => choices.value.find((item) => item.name === name.value) ?? choices.value[0]!);

/** A spot in percent, so it stays in place at every size. */
const place = ([left, top, width, height]: Spot['box'], size: typeof desktopSize) => ({
    left: `${(left / size.width) * 100}%`,
    top: `${(top / size.height) * 100}%`,
    width: `${(width / size.width) * 100}%`,
    height: `${(height / size.height) * 100}%`,
});
const spotClass = ['absolute rounded-md transition-colors hover:bg-info-ink/15 hover:inset-ring-2 hover:inset-ring-info-ink', focusClass];

function toggleShade(): void {
    const dark = shade.value ? shade.value === 'dark' : document.documentElement.classList.contains('dark');

    shade.value = dark ? 'light' : 'dark';
}

onMounted(() => (view.value = window.matchMedia('(max-width: 639px)').matches ? 'phone' : 'desktop'));
</script>

<template>
    <div class="flex flex-col gap-5">
        <div class="overflow-hidden rounded-card border border-border bg-card">
            <div class="flex flex-wrap items-center gap-2 border-b border-border py-2.5 ps-4.5 pe-3">
                <p class="flex-1 text-[0.9375rem] font-semibold" aria-live="polite">{{ screen.title }}</p>
                <div><XSelectButton :model-value="view ?? 'desktop'" aria-label="Size" size="sm" :options="views" @update:model-value="view = $event as typeof view" /></div>
                <XButton icon severity="neutral" scheme="ghost" aria-label="Show the app in light or dark" @click="toggleShade">
                    <Sun :class="['size-4.5', shade ? shade === 'light' && 'hidden' : 'hidden dark:block']" /><Moon :class="['size-4.5', shade ? shade === 'dark' && 'hidden' : 'dark:hidden']" />
                </XButton>
            </div>
            <div v-if="view !== 'phone'" :key="`${screen.name}-desktop`" :class="['relative', !view && 'max-sm:hidden']">
                <KitPicture :src="`${folder}/${screen.name}`" :alt="`${app}: ${screen.title}`" v-bind="desktopSize" :shade="shade" />
                <button v-for="spot in screen.spots" :key="spot.label" type="button" :aria-label="spot.label" :class="spotClass" :style="place(spot.box, desktopSize)" @click="name = spot.to" />
            </div>
            <div v-if="view !== 'desktop' && screen.phone" :key="`${screen.name}-phone`" :class="['flex justify-center bg-muted px-5 py-8', !view && 'sm:hidden']">
                <div class="relative w-72.5 overflow-hidden rounded-[1.875rem] border border-border">
                    <KitPicture :src="`${folder}/${screen.name}-phone`" :alt="`${app} on a phone: ${screen.title}`" v-bind="phoneSize" :shade="shade" />
                    <button v-for="spot in screen.phone" :key="spot.label" type="button" :aria-label="spot.label" :class="spotClass" :style="place(spot.box, phoneSize)" @click="name = spot.to" />
                </div>
            </div>
        </div>
        <div role="group" aria-label="Screens" class="flex gap-2.5 max-md:-mx-1 max-md:overflow-x-auto max-md:p-1 max-md:pb-2.5">
            <button
                v-for="item in choices"
                :key="item.name"
                type="button"
                :aria-pressed="screen === item"
                :class="['group flex min-w-0 flex-1 flex-col gap-1.75 rounded-md text-xs text-muted-foreground aria-pressed:font-medium aria-pressed:text-foreground max-md:w-26 max-md:flex-none', view === 'phone' && 'md:max-w-24', focusClass]"
                @click="name = item.name"
            >
                <span class="block overflow-hidden rounded-md border border-border transition-colors group-hover:border-border-strong group-aria-pressed:border-foreground group-aria-pressed:ring-1 group-aria-pressed:ring-foreground"><KitPicture :src="`${folder}/${item.name}-small`" :width="240" :height="150" :shade="shade" /></span>
                <span class="text-center">{{ item.label ?? item.title }}</span>
            </button>
        </div>
        <p class="text-[0.8125rem] text-muted-foreground">Use the menu in the picture to look around.</p>
    </div>
</template>
