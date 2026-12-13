<script setup lang="ts" generic="T extends string">
import { useId } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

/** Toggle chips that wrap onto more lines, such as the kinds of file or the crop ratios. */
const model = defineModel<T[]>({ required: true });

const props = defineProps<{ options: { value: T; label: string }[]; label: string; /** Only one chip on at a time. */ single?: boolean }>();

const labelId = useId();

function toggle(value: T): void {
    if (props.single) {
        model.value = [value];
    } else {
        model.value = model.value.includes(value) ? model.value.filter((item) => item !== value) : [...model.value, value];
    }
}
</script>

<template>
    <div class="flex flex-col gap-2">
        <span :id="labelId" class="text-sm font-medium">{{ label }}</span>
        <div role="group" :aria-labelledby="labelId" class="flex flex-wrap gap-2">
            <button
                v-for="option in options"
                :key="option.value"
                type="button"
                :aria-pressed="model.includes(option.value)"
                :class="
                    cn(
                        'inline-flex h-8 items-center rounded-full border border-border px-3 text-sm transition-colors hover:bg-muted',
                        model.includes(option.value) && 'border-foreground bg-foreground text-background hover:bg-foreground/90',
                        focusClass,
                    )
                "
                @click="toggle(option.value)"
            >
                {{ option.label }}
            </button>
        </div>
    </div>
</template>
