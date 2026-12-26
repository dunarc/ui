<script setup lang="ts">
import { Globe, Rocket, Shield, Webhook } from '@dunarc/icons';
import { computed } from 'vue';
import { XInlineCode } from '@/components/x/code-block';
import { focusClass } from '@/components/x/lib/control';
import BrandLogo from '../site/BrandLogo.vue';
import KitCode from './KitCode.vue';
import type { GuideId, SetupGuide } from './saasGuides';

const id = defineModel<GuideId>({ required: true });
const props = defineProps<{ guides: SetupGuide[] }>();

const icons = { run: Rocket, webhooks: Webhook, admin: Shield, live: Globe } as const;
const guide = computed(() => props.guides.find((item) => item.id === id.value)!);

/** Words between backticks are code, so every second part is. */
const parts = (text: string) => text.split('`');
</script>

<template>
    <div class="flex flex-col gap-9">
        <div role="group" aria-label="Setup guides" class="flex flex-wrap gap-2">
            <button
                v-for="item in guides"
                :key="item.id"
                type="button"
                :aria-pressed="item.id === id"
                :class="['inline-flex min-h-11 items-center gap-2.5 rounded-lg border border-border px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground', focusClass]"
                @click="id = item.id"
            >
                <template v-if="item.logos"><BrandLogo v-for="logo in item.logos" :key="logo" :name="logo" :tile="item.logos.length === 1" :class="item.logos.length === 1 ? 'size-5.5' : 'size-4'" /></template>
                <component :is="icons[item.id as keyof typeof icons]" v-else class="size-4.5" :stroke-width="1.5" aria-hidden="true" />
                {{ item.title }}
            </button>
        </div>
        <ol :key="guide.id" :aria-label="guide.title" class="flex max-w-190 flex-col gap-8">
            <li v-for="(step, index) in guide.steps" :key="step.title" class="flex gap-4.5">
                <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-[0.8125rem] font-semibold" aria-hidden="true">{{ index + 1 }}</span>
                <div class="flex min-w-0 flex-1 flex-col gap-3 pt-1 text-sm leading-relaxed">
                    <h3 class="text-base leading-6 font-semibold">{{ step.title }}</h3>
                    <template v-for="(block, at) in step.blocks" :key="at">
                        <p v-if="'text' in block" class="text-muted-foreground"><template v-for="(part, place) in parts(block.text)" :key="place"><XInlineCode v-if="place % 2" class="wrap-anywhere">{{ part }}</XInlineCode><template v-else>{{ part }}</template></template></p>
                        <KitCode v-else-if="'code' in block" :code="block.code" />
                        <dl v-else class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-8 gap-y-2.5 rounded-xl border border-border bg-card px-4.5 py-4">
                            <template v-for="[label, value] in block.rows" :key="label">
                                <dt>{{ label }}</dt>
                                <dd class="font-mono text-[0.8125rem] wrap-anywhere text-muted-foreground">{{ value }}</dd>
                            </template>
                        </dl>
                    </template>
                </div>
            </li>
        </ol>
    </div>
</template>
