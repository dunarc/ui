<script setup lang="ts">
import { ArrowRight } from '@dunarc/icons';
import uses from 'virtual:icon-uses';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { XBadge } from '@/components/x/badge';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XCode, XInlineCode } from '@/components/x/code-block';
import { focusClass } from '@/components/x/lib/control';
import { XSelectButton } from '@/components/x/select-button';
import { XSlider } from '@/components/x/slider';
import { usePageHead } from '../site/head';
import NotFoundPage from '../site/NotFoundPage.vue';
import { byFile, groupOf, iconHref, look, nameWords, relatedTo, svgCode, svgFileName, vueCode } from './data';
import IconActions from './IconActions.vue';
import IconGlyph from './IconGlyph.vue';
import IconSwatches from './IconSwatches.vue';
import { sizes, strokeRange, styles } from './options';

const route = useRoute();
const icon = computed(() => byFile.get(String(route.params.name)));
const group = computed(() => icon.value && groupOf(icon.value));
const related = computed(() => (icon.value ? relatedTo(icon.value, 12) : []));
const words = computed(() => icon.value && nameWords(icon.value.name));

const files = computed(() =>
    icon.value
        ? [
            { filename: `${icon.value.name}.vue`, code: vueCode(icon.value, look), lang: 'vue' as const },
            { filename: svgFileName(icon.value, look), code: svgCode(icon.value, look), lang: 'html' as const },
        ]
        : [],
);

/** The meanings the components ask this icon for, and who asks. */
const usedFor = computed(() => (icon.value ? (uses[icon.value.name] ?? []) : []));

if (icon.value) {
    usePageHead({
        title: `${icon.value.name} icon`,
        description: `The ${words.value} icon from @dunarc/icons, in line and duotone. Free for any Vue project, or download it as an SVG.`,
        path: iconHref(icon.value),
        trail: [
            { title: 'Icons', href: '/icons' },
            { title: 'All icons', href: '/icons/all' },
            { title: group.value!.title, href: group.value!.href },
        ],
    });
}
</script>

<template>
    <NotFoundPage v-if="!icon || !group" />
    <div v-else class="container-page pb-24 max-md:pb-12">
        <XBreadcrumb
            class="pt-8 pb-6 max-md:pt-5 max-md:pb-4"
            :items="[{ title: 'Icons', href: '/icons' }, { title: 'All icons', href: '/icons/all' }, { title: group.title, href: group.href }, { title: icon.name }]"
        />

        <div class="flex flex-wrap items-start gap-12 max-md:gap-7">
            <div class="flex min-w-0 flex-[1_1_32rem] flex-col gap-3 max-md:order-2">
                <div class="relative flex aspect-[1.25] items-center justify-center rounded-card border border-border bg-card icon-grid [--cell:28px] max-md:aspect-[1.15] max-md:[--cell:18px]" :style="{ color: look.color || undefined }">
                    <IconGlyph :icon="icon" :duotone="look.duotone" :stroke="look.stroke" :color="look.color" class="size-60 max-md:size-38" />
                    <div class="absolute bottom-3.5 left-3.5 flex gap-2">
                        <XBadge variant="outline" class="bg-card">24 by 24</XBadge>
                        <XBadge variant="outline" class="bg-card">{{ look.stroke }} stroke</XBadge>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div v-for="duotone in [false, true]" :key="String(duotone)" class="flex items-center gap-3.5 rounded-[1.125rem] border border-border bg-card p-5 max-md:p-4">
                        <IconGlyph :icon="icon" :duotone="duotone" class="size-8 shrink-0" />
                        <span class="flex min-w-0 flex-col">
                            <span class="text-sm font-medium">{{ duotone ? 'Duotone' : 'Line' }}</span>
                            <code class="truncate font-mono text-xs text-muted-foreground">&lt;{{ icon.name }}{{ duotone && icon.tone ? ' duotone' : '' }} /&gt;</code>
                        </span>
                    </div>
                </div>
            </div>

            <div class="flex min-w-0 flex-[1_1_25rem] flex-col gap-6 max-md:contents">
                <div class="flex flex-col gap-2.5 max-md:order-1">
                    <div class="flex flex-wrap items-center gap-2.5">
                        <h1 class="text-5xl leading-[1.1] font-semibold tracking-[-0.04em] max-md:text-[2.375rem]">{{ icon.name }}</h1>
                        <XBadge tone="success">Free</XBadge>
                    </div>
                    <p class="text-muted-foreground">
                        The {{ words }} icon, in line{{ icon.tone ? ' and duotone' : '' }}. Free for any Vue project, or as a plain SVG.
                    </p>
                    <div v-if="icon.tags.length" class="flex flex-wrap gap-1.5">
                        <span v-for="tag in icon.tags" :key="tag" class="rounded-pill bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">{{ tag }}</span>
                    </div>
                </div>

                <div class="flex flex-col gap-5 rounded-[1.25rem] border border-border bg-card p-5 max-md:order-3">
                    <div class="flex flex-wrap items-end gap-x-5 gap-y-4">
                        <div><XSelectButton v-model="look.duotone" aria-label="Style" :options="styles" /></div>
                        <div><XSelectButton v-model="look.size" aria-label="Size" :options="sizes" /></div>
                        <div class="w-44"><XSlider v-model="look.stroke" label="Stroke" v-bind="strokeRange" /></div>
                        <IconSwatches v-model="look.color" />
                    </div>
                    <XCode :files="files" :line-numbers="false" />
                    <IconActions :icon="icon" short class="grid-cols-2" />
                </div>

                <div v-if="usedFor.length" class="flex flex-col gap-1.5 max-md:order-4">
                    <h2 class="text-sm font-semibold">Inside the components</h2>
                    <p v-for="use in usedFor" :key="use.key" class="text-sm text-muted-foreground">
                        {{ use.where }} {{ use.where.includes(',') ? 'use' : 'uses' }} it. In config.ts it is the <XInlineCode>{{ use.key }}</XInlineCode> icon, so one line can swap it for another.
                    </p>
                </div>
            </div>
        </div>

        <section aria-labelledby="related" class="flex flex-col gap-4 pt-18 max-md:pt-12">
            <div class="flex items-center justify-between">
                <h2 id="related" class="text-[1.625rem] font-semibold tracking-tight max-md:text-[1.375rem]">Related icons</h2>
                <RouterLink to="/icons/all" :class="['inline-flex items-center gap-1.5 text-sm font-medium', focusClass]">All icons<ArrowRight class="size-4" /></RouterLink>
            </div>
            <ul class="grid grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-1.5 max-md:grid-cols-4">
                <li v-for="item in related" :key="item.name">
                    <RouterLink :to="iconHref(item)" :class="['group flex h-26 flex-col items-center justify-center gap-3.5 rounded-xl border border-transparent transition-colors hover:border-border hover:bg-card max-md:h-22', focusClass]">
                        <IconGlyph :icon="item" class="size-6" />
                        <span class="w-full truncate px-1.5 text-center text-[0.6875rem] text-muted-foreground group-hover:text-foreground">{{ item.name }}</span>
                    </RouterLink>
                </li>
            </ul>
        </section>
    </div>
</template>
