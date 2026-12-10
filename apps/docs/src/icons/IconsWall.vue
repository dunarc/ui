<script setup lang="ts">
import { icon } from './data';
import IconGlyph from './IconGlyph.vue';

const names = ['Bell', 'Wallet', 'Calendar', 'Folder', 'Sparkles', 'Users', 'Mail', 'Settings', 'Camera', 'CreditCard', 'Home', 'Search', 'Heart', 'Star', 'Cloud', 'Package', 'Messages', 'Rocket', 'Lock', 'Globe', 'Image', 'Mic', 'Truck', 'Store', 'Sprout', 'Leaf', 'Bot', 'Palette', 'Clock', 'MapPin', 'Gift', 'ShieldCheck', 'Zap', 'Trophy', 'Coffee', 'BookOpen', 'Briefcase', 'Laptop', 'Database', 'Receipt', 'Banknote', 'ChartPie', 'Layers', 'Target', 'Megaphone', 'Headphones', 'Video', 'Inbox', 'Phone', 'Smile', 'Flag', 'Key', 'Bookmark', 'Tag', 'Cart', 'Lightbulb'];
const colours = ['', '', 'text-warning-ink', '', '', 'text-info-ink', '', '', 'text-success-ink', '', '', ''];

// 11 shares no factor with 56, so every name shows before any repeats. Two in three are duotone.
const tiles = Array.from({ length: 70 }, (_, index) => ({ icon: icon(names[(index * 11) % names.length]!), duotone: index % 3 !== 1, colour: colours[index % colours.length] }));
</script>

<!-- Only to look at, so screen readers skip it. -->
<template>
    <div class="mt-14 h-130 overflow-hidden [perspective:1700px] select-none mask-[linear-gradient(to_bottom,transparent,rgb(0_0_0/.3)_12%,#000_30%,#000_62%,transparent)] max-md:mt-8 max-md:h-85" aria-hidden="true">
        <div class="relative left-1/2 -ml-215 grid w-430 origin-[50%_30%] transform-[rotateX(40deg)_rotateZ(-20deg)_scale(1.1)] grid-cols-14 gap-4">
            <div v-for="(tile, index) in tiles" :key="index" :class="['flex aspect-square items-center justify-center rounded-[1.375rem] border border-border bg-card', tile.colour]">
                <IconGlyph :icon="tile.icon" :duotone="tile.duotone" class="size-12" />
            </div>
        </div>
    </div>
</template>
