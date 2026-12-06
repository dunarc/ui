<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue';
import { computed, onMounted, ref, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XField } from '@/components/x/field';
import { inputClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

defineOptions({ inheritAttrs: false });

const model = defineModel<string | number | null>({ default: '' });

const props = withDefaults(
    defineProps<{
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        type?: string;
        disabled?: boolean;
        required?: boolean;
        autofocus?: boolean;
        /** Applied to the input itself. */
        class?: HTMLAttributes['class'];
    }>(),
    { type: 'text' },
);

const input = useTemplateRef<HTMLInputElement>('input');
const revealed = ref(false);
const isPassword = computed(() => props.type === 'password');

function focus(): void {
    input.value?.focus();
}

onMounted(() => {
    if (props.autofocus) {
        focus();
    }
});

defineExpose({ focus });
</script>

<template>
    <XField :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <template v-if="$slots['label-aside']" #label-aside><slot name="label-aside" /></template>
        <template #default="{ control }">
            <div class="relative">
                <span
                    v-if="$slots.leading"
                    class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-control-x text-muted-foreground [&_svg]:size-control-icon"
                >
                    <slot name="leading" />
                </span>
                <input
                    ref="input"
                    v-bind="{ ...control, ...$attrs }"
                    :value="model ?? ''"
                    :type="isPassword && revealed ? 'text' : type"
                    :disabled="disabled"
                    :class="
                        cn(
                            'x-input',
                            inputClass,
                            $slots.leading && 'pl-control-inset',
                            (isPassword || $slots.trailing) && 'pr-control-inset',
                            props.class,
                        )
                    "
                    @input="model = ($event.target as HTMLInputElement).value"
                />
                <XButton
                    v-if="isPassword"
                    icon
                    severity="neutral"
                    scheme="ghost"
                    class="absolute top-0 right-0 w-[calc(var(--control-icon)+var(--control-x)*2)] hover:bg-transparent focus-visible:-outline-offset-4"
                    :disabled="disabled"
                    :aria-label="revealed ? 'Hide password' : 'Show password'"
                    @click="revealed = !revealed"
                >
                    <EyeOff v-if="revealed" class="size-control-icon" :stroke-width="1.5" />
                    <Eye v-else class="size-control-icon" :stroke-width="1.5" />
                </XButton>
                <span
                    v-else-if="$slots.trailing"
                    class="absolute inset-y-0 right-0 flex items-center pr-control-x text-muted-foreground [&_svg]:size-control-icon"
                >
                    <slot name="trailing" />
                </span>
            </div>
        </template>
    </XField>
</template>
