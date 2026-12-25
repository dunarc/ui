<script setup lang="ts">
import { computed, onMounted, ref, useAttrs, useId, useSlots, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XField } from '@/components/x/field';
import { inputClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';

defineOptions({ inheritAttrs: false });

const model = defineModel<string | number | null>({ default: '' });

const props = withDefaults(
    defineProps<{
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        type?: string;
        /** `sm`, `md` or `lg`. */
        size?: 'sm' | 'md' | 'lg';
        disabled?: boolean;
        /** Can be focused and copied, but not changed. Shows a lock. */
        readonly?: boolean;
        required?: boolean;
        /** Adds "(optional)" after the label. */
        optional?: boolean;
        autofocus?: boolean;
        /** Text before the value, inside the box, such as https:// or $. */
        prefix?: string;
        /** Text after the value, inside the box, such as kg or .com. */
        suffix?: string;
        /** Shows a button that empties the input. */
        clearable?: boolean;
        /** Shows how many characters are used, and the limit when there is a maxlength. */
        counter?: boolean;
        /** Shows a spinner, such as while checking a username. */
        loading?: boolean;
        /** A short word at the end, inside the box, with a tick or a warning, such as "Available" once a check is done. */
        status?: { label: string; tone?: 'success' | 'danger' } | null;
        /** No border, background or padding, so the field reads as text, such as the title in a compose dialog. Give it a label for screen readers. */
        plain?: boolean;
        /** Applied to the input itself. */
        class?: HTMLAttributes['class'];
    }>(),
    { type: 'text', size: 'md' },
);

const emit = defineEmits<{ clear: [] }>();

defineSlots<{ leading?: () => unknown; trailing?: () => unknown; 'label-aside'?: () => unknown }>();

const attrs = useAttrs();
const slots = useSlots();
const input = useTemplateRef<HTMLInputElement>('input');
const revealed = ref(false);
const isPassword = computed(() => props.type === 'password');
const text = computed(() => String(model.value ?? ''));

const counterId = useId();
const maxLength = computed(() => {
    const value = Number(attrs.maxlength ?? attrs.maxLength);

    return Number.isFinite(value) && value > 0 ? value : undefined;
});

/** The status shows once loading is done. */
const shownStatus = computed(() => (props.loading ? null : (props.status ?? null)));

const showClear = computed(() => props.clearable && text.value !== '' && !props.disabled && !props.readonly);

/** The icons and buttons at the end, in order. The input leaves room for each. */
const trailing = computed(() => [
    props.loading && 'loading',
    !props.loading && props.readonly && 'lock',
    slots.trailing && 'slot',
    showClear.value && 'clear',
    isPassword.value && 'reveal',
].filter(Boolean));

/** Room for the status word as well as the icons, so a long value never runs under it. */
const statusSpace = computed(() =>
    shownStatus.value
        ? { paddingRight: `calc(var(--control-x) - 0.375rem + (var(--control-icon) + 0.75rem) * ${trailing.value.length} + ${shownStatus.value.label.length * 0.6}em + 1.75rem)` }
        : undefined,
);

// One class per count, so Tailwind finds them all.
const endSpace = ['', 'pr-[calc(var(--control-x)-0.375rem+var(--control-icon)+0.75rem)]', 'pr-[calc(var(--control-x)-0.375rem+(var(--control-icon)+0.75rem)*2)]', 'pr-[calc(var(--control-x)-0.375rem+(var(--control-icon)+0.75rem)*3)]', 'pr-[calc(var(--control-x)-0.375rem+(var(--control-icon)+0.75rem)*4)]'];

const sizeClass = { sm: 'h-control-sm', md: '', lg: 'h-control-lg md:text-base' };
const plainClass = 'w-full min-w-0 bg-transparent p-0 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed';

/** The prefix and suffix share the input's border, and light up with it. */
const addonClass =
    'flex shrink-0 items-center border border-field-border bg-field px-control-x text-base whitespace-nowrap text-muted-foreground transition-colors md:text-sm group-has-[input:focus-visible]/input:border-ring group-has-[input[aria-invalid=true]]/input:border-destructive';

function focus(): void {
    input.value?.focus();
}

function clear(): void {
    model.value = '';
    emit('clear');
    focus();
}

onMounted(() => {
    if (props.autofocus) {
        focus();
    }
});

defineExpose({ focus });
</script>

<template>
    <XField :id="id" :label="label" :hint="hint" :error="error" :required="required" :optional="optional">
        <template v-if="$slots['label-aside']" #label-aside><slot name="label-aside" /></template>
        <template #default="{ control }">
            <div :class="cn('group/input flex', disabled && 'opacity-50')">
                <span v-if="prefix" :class="cn(addonClass, 'rounded-s-lg border-e-0')">{{ prefix }}</span>
                <div class="relative min-w-0 flex-1">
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
                        :readonly="readonly"
                        :aria-busy="loading || undefined"
                        :style="statusSpace"
                        :aria-describedby="[control['aria-describedby'], counter && counterId, $attrs['aria-describedby']].filter(Boolean).join(' ') || undefined"
                        :class="
                            cn(
                                'x-input',
                                plain ? plainClass : [inputClass, sizeClass[size]],
                                disabled && 'disabled:opacity-100',
                                $slots.leading && 'pl-control-inset',
                                !shownStatus && endSpace[trailing.length],
                                // The border beside a prefix or suffix is the divider, and stays quiet while the rest lights up.
                                prefix && 'rounded-s-none border-s-field-border hover:border-s-field-border focus-visible:border-s-field-border aria-invalid:border-s-field-border',
                                suffix && 'rounded-e-none border-e-field-border hover:border-e-field-border focus-visible:border-e-field-border aria-invalid:border-e-field-border',
                                props.class,
                            )
                        "
                        @input="model = ($event.target as HTMLInputElement).value"
                    />
                    <span v-if="trailing.length || shownStatus" class="absolute inset-y-0 right-0 flex items-center pr-[calc(var(--control-x)-0.375rem)] text-muted-foreground">
                        <span
                            v-if="shownStatus"
                            role="status"
                            :class="cn('flex items-center gap-1.5 pr-1.5 text-xs font-medium whitespace-nowrap', shownStatus.tone === 'danger' ? 'text-destructive-ink' : 'text-success-ink')"
                        >
                            <XIcon :name="shownStatus.tone === 'danger' ? 'error' : 'check'" class="size-3.5" />
                            {{ shownStatus.label }}
                        </span>
                        <span v-if="loading" class="flex w-[calc(var(--control-icon)+0.75rem)] justify-center" aria-hidden="true">
                            <XIcon name="loading" class="size-control-icon animate-spin motion-reduce:animate-none" />
                        </span>
                        <span v-else-if="readonly" class="flex w-[calc(var(--control-icon)+0.75rem)] justify-center" aria-hidden="true">
                            <XIcon name="locked" class="size-[calc(var(--control-icon)*0.85)]" />
                        </span>
                        <span v-if="$slots.trailing" class="flex w-[calc(var(--control-icon)+0.75rem)] justify-center [&_svg]:size-control-icon">
                            <slot name="trailing" />
                        </span>
                        <XButton
                            v-if="showClear"
                            icon
                            severity="neutral"
                            scheme="ghost"
                            class="size-[calc(var(--control-icon)+0.75rem)] rounded-md text-muted-foreground hover:text-foreground"
                            aria-label="Clear"
                            @click="clear"
                        >
                            <XIcon name="close" class="size-[calc(var(--control-icon)*0.9)]" />
                        </XButton>
                        <XButton
                            v-if="isPassword"
                            icon
                            severity="neutral"
                            scheme="ghost"
                            class="size-[calc(var(--control-icon)+0.75rem)] rounded-md text-muted-foreground hover:text-foreground"
                            :disabled="disabled"
                            :aria-label="revealed ? 'Hide password' : 'Show password'"
                            @click="revealed = !revealed"
                        >
                            <XIcon name="hide" v-if="revealed" class="size-control-icon" />
                            <XIcon name="show" v-else class="size-control-icon" />
                        </XButton>
                    </span>
                </div>
                <span v-if="suffix" :class="cn(addonClass, 'rounded-e-lg border-s-0')">{{ suffix }}</span>
            </div>
        </template>
        <template v-if="counter" #message-aside>
            <span :id="counterId" class="shrink-0 text-xs text-muted-foreground tabular-nums">
                {{ text.length }}<template v-if="maxLength"> / {{ maxLength }}</template>
                <span class="sr-only"> characters</span>
            </span>
        </template>
    </XField>
</template>
