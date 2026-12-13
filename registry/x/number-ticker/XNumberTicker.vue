<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{
    /** A number, or text that is already formatted, such as "$1,250.00". Each digit rolls to its new place. */
    value: string | number | null | undefined;
    /** For a number, such as { style: 'percent' }. */
    format?: Intl.NumberFormatOptions;
    locale?: string;
    class?: HTMLAttributes['class'];
}>();

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const element = ref<HTMLElement>();
const text = computed(() => (typeof props.value === 'number' ? new Intl.NumberFormat(props.locale, props.format).format(props.value) : (props.value ?? '')));

/** Plain text until the value first changes, so a long table of numbers stays light. */
const rolling = ref(false);
const shown = ref(text.value);

watch(text, async (_, before) => {
    if (!rolling.value && motionOf(element.value) !== 'none') {
        // The columns start at the old value. Reading the layout makes the browser draw that start, so the roll plays.
        shown.value = before;
        rolling.value = true;
        await nextTick();
        void element.value?.offsetHeight;
    }

    // The latest value, in case it changed again while the columns were drawn.
    shown.value = text.value;
});

// Keyed from the right, so the ones stay the ones when 999 becomes 1,000.
const characters = computed(() => [...shown.value].map((character, index, all) => ({ character, key: all.length - index, digit: /\d/.test(character) ? Number(character) : null })));
</script>

<template>
    <span ref="element" :class="cn('x-number-ticker tabular-nums', props.class)">
        <template v-if="!rolling">{{ text }}</template>
        <template v-else>
            <span class="sr-only">{{ text }}</span>
            <span aria-hidden="true" class="inline-flex select-none">
                <template v-for="item in characters" :key="item.key">
                    <span v-if="item.digit !== null" class="relative inline-block overflow-hidden">
                        <!-- Sizes the column to one digit. -->
                        <span class="invisible">0</span>
                        <span
                            class="absolute inset-x-0 top-0 flex flex-col items-center transition-[translate] duration-(--x-motion-spring-duration) ease-spring"
                            :style="{ translate: `0 ${item.digit * -10}%` }"
                        >
                            <span v-for="digit in DIGITS" :key="digit">{{ digit }}</span>
                        </span>
                    </span>
                    <span v-else class="whitespace-pre">{{ item.character }}</span>
                </template>
            </span>
        </template>
    </span>
</template>
