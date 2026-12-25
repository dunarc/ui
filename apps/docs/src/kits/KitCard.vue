<script setup lang="ts">
import { computed, type Component } from 'vue';
import { RouterLink } from 'vue-router';
import { focusClass } from '@/components/x/lib/control';
import { desktopSize } from './demo';
import KitPicture from './KitPicture.vue';
import KitSketch from './KitSketch.vue';
import KitTag from './KitTag.vue';
import type { KitInfo } from './kits';

const props = defineProps<{ kit: KitInfo }>();

const tags = computed(() => [...props.kit.stack, ...props.kit.extras.slice(0, 2)]);
</script>

<template>
    <component
        :is="(kit.href ? RouterLink : 'article') as Component"
        :to="kit.href"
        :class="['flex h-full flex-col overflow-hidden rounded-[1.375rem] border border-border bg-card', kit.href && ['transition-colors hover:border-border-strong', focusClass]]"
    >
        <div class="aspect-16/10 overflow-hidden border-b border-border bg-muted ps-6.5 pt-6.5">
            <div class="w-[118%] overflow-hidden rounded-lg border border-border bg-background">
                <KitPicture v-if="kit.href" :src="`${kit.name}/overview`" v-bind="desktopSize" />
                <KitSketch v-else />
            </div>
        </div>
        <div class="flex flex-1 flex-col gap-2 px-6 pt-5.5 pb-6">
            <div class="flex items-center gap-2.5">
                <h2 class="text-xl font-semibold tracking-tight">{{ kit.title }}</h2>
                <KitTag v-if="!kit.href" label="Coming later" />
            </div>
            <p class="flex-1 text-sm leading-relaxed text-muted-foreground">{{ kit.text }}</p>
            <div class="mt-2 flex flex-wrap gap-1.5"><KitTag v-for="tag in tags" :key="tag" :label="tag" /></div>
        </div>
    </component>
</template>
