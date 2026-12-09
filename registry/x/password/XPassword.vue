<script setup lang="ts">
import { ArrowBigUp, Check, Circle, CircleCheck, Copy, Eye, EyeOff, RefreshCw } from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { focusClass, inputClass, menuClass } from '@/components/x/lib/control';
import { fillClass, inkClass } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import { generatePassword } from './generate';
import { defaultPasswordRules, passwordRequirements, passwordRulesAttribute, passwordStrength, type XPasswordRules } from './rules';

defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ default: '' });

const props = withDefaults(
    defineProps<{
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        autofocus?: boolean;
        /** For a new password. Pass Laravel's rules to list what the password needs. Without them, Laravel's default of 8 characters applies. */
        rules?: XPasswordRules;
        /** For a new password: a bar from weak to strong. */
        strength?: boolean;
        /** Where the rules show. `popover` shows them below the field while it has focus and something is missing. */
        requirements?: 'list' | 'popover' | 'none';
        /** Adds a button that fills in a strong password. */
        generate?: boolean;
        /** The new password, on the field that repeats it. Says whether the two match. */
        match?: string;
        /** Applied to the input itself. */
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Password', requirements: 'list', match: undefined, ...xConfig.components.password },
);

defineSlots<{ 'label-aside'?: () => unknown }>();

const input = useTemplateRef<HTMLInputElement>('input');
const uid = useId();
const revealed = ref(false);
const focused = ref(false);
const capsLock = ref(false);
const generated = ref(false);
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

/** A new password, rather than one that signs in. */
const isNew = computed(() => props.rules !== undefined || props.strength || props.generate);
const rules = computed(() => props.rules ?? defaultPasswordRules);
const list = computed(() => (props.rules && props.requirements !== 'none' ? passwordRequirements(model.value, rules.value) : []));
const allMet = computed(() => list.value.every((rule) => rule.met));
const level = computed(() => passwordStrength(model.value, rules.value));

const levels = [
    { word: '', tone: 'neutral' },
    { word: 'Weak', tone: 'danger' },
    { word: 'Fair', tone: 'warning' },
    { word: 'Good', tone: 'info' },
    { word: 'Strong', tone: 'success' },
] as const;

const matching = computed(() => (props.match === undefined || model.value === '' ? undefined : model.value === props.match));
// Only says it doesn't match once the repeat is as long as the password, so it doesn't complain while someone is still typing.
const mismatch = computed(() => matching.value === false && (!focused.value || model.value.length >= props.match!.length));
const message = computed(() => props.error || (mismatch.value ? 'This does not match your new password.' : undefined));

const rulesId = `${uid}-rules`;
const strengthId = `${uid}-strength`;
const popover = computed(() => props.requirements === 'popover' && focused.value && list.value.length > 0 && !allMet.value);

function describedBy(own?: string): string | undefined {
    return [own, list.value.length ? rulesId : undefined, props.strength && model.value ? strengthId : undefined].filter(Boolean).join(' ') || undefined;
}

function suggest(): void {
    model.value = generatePassword(rules.value);
    generated.value = true;
    revealed.value = true;
}

function typeOwn(): void {
    generated.value = false;
    revealed.value = false;
    model.value = '';
    input.value?.focus();
}

async function copy(): Promise<void> {
    try {
        await navigator.clipboard.writeText(model.value);
        copied.value = true;
        clearTimeout(copiedTimer);
        copiedTimer = setTimeout(() => (copied.value = false), 1600);
    } catch {
        // Local sites on http:// have no clipboard. The password is still visible to copy by hand.
    }
}

function onInput(event: Event): void {
    model.value = (event.target as HTMLInputElement).value;
    generated.value = false;
}

function readCapsLock(event: KeyboardEvent | MouseEvent): void {
    capsLock.value = event.getModifierState?.('CapsLock') ?? false;
}

function focus(): void {
    input.value?.focus();
}

onMounted(() => props.autofocus && focus());
onBeforeUnmount(() => clearTimeout(copiedTimer));

defineExpose({ focus });

const iconButton = 'absolute top-0 w-[calc(var(--control-icon)+var(--control-x)*2)] hover:bg-transparent focus-visible:-outline-offset-4';
</script>

<template>
    <XField :id="id" :label="label" :hint="matching ? undefined : hint" :error="message" :required="required">
        <template v-if="$slots['label-aside']" #label-aside><slot name="label-aside" /></template>
        <template #default="{ control }">
            <div class="x-password relative">
                <input
                    ref="input"
                    v-bind="{ ...control, ...$attrs }"
                    :aria-describedby="describedBy(control['aria-describedby'])"
                    :value="model"
                    :type="revealed ? 'text' : 'password'"
                    :disabled="disabled"
                    :autocomplete="isNew || match !== undefined ? 'new-password' : 'current-password'"
                    :passwordrules="rules && isNew ? passwordRulesAttribute(rules) : undefined"
                    spellcheck="false"
                    autocapitalize="none"
                    :class="cn('x-input', inputClass, generated && revealed && 'font-mono', capsLock && focused ? 'pr-36' : generated || matching ? 'pr-[calc((var(--control-icon)+var(--control-x)*2)*2-0.5rem)]' : 'pr-control-inset', props.class)"
                    @input="onInput"
                    @focus="focused = true"
                    @blur="(focused = false), (capsLock = false)"
                    @keydown="readCapsLock"
                    @keyup="readCapsLock"
                    @mousedown="readCapsLock"
                />
                <span v-if="capsLock && focused" class="pointer-events-none absolute inset-y-0 right-[calc(var(--control-icon)+var(--control-x)*2)] flex items-center">
                    <span class="inline-flex h-6 items-center gap-1 rounded-pill bg-muted px-2 text-xs font-medium"><ArrowBigUp class="size-3.5" :stroke-width="1.5" aria-hidden="true" />Caps Lock</span>
                </span>
                <span role="status" class="sr-only">{{ capsLock && focused ? 'Caps Lock is on' : '' }}</span>
                <XButton
                    v-if="generated && !disabled"
                    icon
                    severity="neutral"
                    scheme="ghost"
                    :class="cn(iconButton, 'right-[calc(var(--control-icon)+var(--control-x)*2-0.5rem)]')"
                    :aria-label="copied ? 'Copied' : 'Copy password'"
                    @click="copy"
                >
                    <Check v-if="copied" class="size-control-icon text-success-ink" :stroke-width="1.5" />
                    <Copy v-else class="size-control-icon" :stroke-width="1.5" />
                </XButton>
                <span v-if="matching" class="pointer-events-none absolute inset-y-0 right-[calc(var(--control-icon)+var(--control-x)*2)] flex items-center" aria-hidden="true">
                    <Check class="size-control-icon text-success-ink" :stroke-width="1.5" />
                </span>
                <XButton
                    icon
                    severity="neutral"
                    scheme="ghost"
                    :class="cn(iconButton, 'right-0')"
                    :disabled="disabled"
                    :aria-label="revealed ? 'Hide password' : 'Show password'"
                    @click="revealed = !revealed"
                >
                    <EyeOff v-if="revealed" class="size-control-icon" :stroke-width="1.5" />
                    <Eye v-else class="size-control-icon" :stroke-width="1.5" />
                </XButton>

                <div v-if="popover" :class="cn(menuClass, 'absolute inset-x-0 top-full mt-1 flex flex-col gap-2.5 p-4')" aria-hidden="true">
                    <p class="text-sm font-semibold">Your password needs</p>
                    <span v-for="rule in list" :key="rule.key" :class="cn('flex items-center gap-2 text-sm', rule.met ? 'text-foreground' : 'text-muted-foreground')">
                        <CircleCheck v-if="rule.met" class="size-4 shrink-0 text-success-ink" :stroke-width="1.5" />
                        <Circle v-else class="size-4 shrink-0" :stroke-width="1.5" />
                        {{ rule.label }}
                    </span>
                </div>
            </div>

            <div v-if="strength" class="flex items-center gap-3" aria-hidden="true">
                <span class="flex flex-1 gap-1">
                    <span v-for="bar in 4" :key="bar" :class="cn('h-1 flex-1 rounded-pill transition-colors motion-reduce:transition-none', bar <= level ? fillClass[levels[level].tone] : 'bg-muted')" />
                </span>
                <span :class="cn('w-12 text-end text-xs font-medium', inkClass[levels[level].tone])">{{ levels[level].word }}</span>
            </div>
            <p v-if="strength && model" :id="strengthId" class="sr-only">Strength: {{ levels[level].word }}.</p>

            <ul v-if="list.length" :id="rulesId" :class="cn('flex flex-col gap-2', requirements === 'popover' && 'sr-only')" aria-label="Your password needs">
                <li v-for="rule in list" :key="rule.key" :class="cn('flex items-center gap-2 text-sm', rule.met ? 'text-foreground' : 'text-muted-foreground')">
                    <CircleCheck v-if="rule.met" class="size-4 shrink-0 text-success-ink" :stroke-width="1.5" aria-hidden="true" />
                    <Circle v-else class="size-4 shrink-0" :stroke-width="1.5" aria-hidden="true" />
                    {{ rule.label }}<span class="sr-only">{{ rule.met ? ', done' : ', missing' }}</span>
                </li>
            </ul>

            <p v-if="matching" class="text-xs text-success-ink" role="status">Both passwords match.</p>

            <div v-if="generate && !disabled" class="flex flex-wrap gap-2">
                <template v-if="generated">
                    <XButton size="sm" severity="secondary" @click="suggest"><template #leading><RefreshCw class="size-4" :stroke-width="1.5" /></template>Try another</XButton>
                    <XButton size="sm" severity="neutral" scheme="ghost" @click="typeOwn">Type my own</XButton>
                </template>
                <button v-else type="button" :class="cn('rounded-sm text-sm font-medium underline decoration-border-strong underline-offset-4 hover:decoration-current', focusClass)" @click="suggest">
                    Suggest a strong password
                </button>
            </div>
        </template>
    </XField>
</template>
