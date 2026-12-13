<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui';
import { computed, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XErrorTip, XFieldHint } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

defineOptions({ inheritAttrs: false });

const model = defineModel<boolean>({ default: false });

const props = defineProps<{
    id?: string;
    label?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    /** Settings row: text on the left, switch on the right. */
    reverse?: boolean;
    class?: HTMLAttributes['class'];
}>();

const fallbackId = useId();
const controlId = computed(() => props.id ?? fallbackId);
const messageId = computed(() => `${controlId.value}-message`);
</script>

<template>
    <div
        :class="
            cn('x-switch flex items-start gap-3', reverse && 'flex-row-reverse justify-between', disabled && 'opacity-50', props.class)
        "
    >
        <SwitchRoot
            v-bind="$attrs"
            :id="controlId"
            v-model="model"
            :disabled="disabled"
            :aria-describedby="error || hint ? messageId : undefined"
            :data-invalid="error ? '' : undefined"
            :class="
                cn(
                    'inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-muted-foreground/70 p-0.5 transition-colors disabled:cursor-not-allowed data-[state=checked]:bg-primary',
                    focusClass,
                )
            "
        >
            <SwitchThumb
                class="block size-5 rounded-full bg-background transition-[translate,background-color] duration-(--x-motion-spring-duration) ease-spring data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-foreground motion-reduce:transition-none"
            />
        </SwitchRoot>
        <div v-if="label || $slots.default || hint || error" class="flex min-w-0 flex-col gap-1">
            <label v-if="label || $slots.default" :for="controlId" class="text-sm leading-6"><slot>{{ label }}</slot></label>
            <XErrorTip v-if="error" :id="messageId">{{ error }}</XErrorTip>
            <XFieldHint v-else-if="hint" :id="messageId">{{ hint }}</XFieldHint>
        </div>
    </div>
</template>
