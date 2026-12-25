<script setup lang="ts">
import { AlignJustify, Check, Menu, Plus } from '@dunarc/icons';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { XColorPicker } from '@/components/x/color-picker';
import { XSelectButton } from '@/components/x/select-button';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { cn } from '@/components/x/lib/utils';
import { track } from '@/composables/useAutosave';
import { useAppearance } from '@/composables/useAppearance';
import type { Appearance } from '@/types';

/* Settings › Appearance, saved on the account. Each choice shows at once and saves as it is made. */
const { appearance, set, preview } = useAppearance();

const save = (changes: Partial<Appearance>) => track(() => set(changes));

const themes = [
    {
        value: 'light',
        label: 'Light',
        base: '#E9E9E4',
        panel: '#FFFFFF',
        line: '#E2E2DC',
        split: false,
    },
    {
        value: 'dark',
        label: 'Dark',
        base: '#1E1E22',
        panel: '#121214',
        line: '#2C2C31',
        split: false,
    },
    {
        value: 'system',
        label: 'Match device',
        base: '#E9E9E4',
        panel: '#FFFFFF',
        line: '#E2E2DC',
        split: true,
    },
] as const;

/** The first swatch is the app's own colour, from theme.css. */
const accents = [
    {
        value: null,
        name: 'Default',
        colour: 'var(--brand)',
    },
    {
        value: '#1F6FCF',
        name: 'Ocean',
        colour: '#1F6FCF',
    },
    {
        value: '#0E8A5F',
        name: 'Jade',
        colour: '#0E8A5F',
    },
    {
        value: '#D9480F',
        name: 'Ember',
        colour: '#D9480F',
    },
    {
        value: '#C2255C',
        name: 'Rose',
        colour: '#C2255C',
    },
    {
        value: '#3F3F46',
        name: 'Ink',
        colour: '#3F3F46',
    },
];

const motions = [
    {
        value: 'none',
        label: 'None',
        note: 'Nothing moves. Changes appear at once.',
        dot: 'left-2',
    },
    {
        value: 'subtle',
        label: 'Subtle',
        note: 'Short fades and slides. The default.',
        dot: 'left-4.25',
    },
    {
        value: 'full',
        label: 'Full',
        note: 'Springs, effects and playful details.',
        dot: 'left-6',
    },
] as const;

const densities = [
    {
        value: 'comfortable',
        label: 'Comfortable',
        icon: Menu,
    },
    {
        value: 'compact',
        label: 'Compact',
        icon: AlignJustify,
    },
];

const isPreset = (accent: string | null) =>
    accents.some(
        (preset) => preset.value?.toLowerCase() === accent?.toLowerCase(),
    );

/** The seventh swatch: any colour, from the colour picker. */
const customChosen = computed(
    () => Boolean(appearance.accent) && !isPreset(appearance.accent),
);

/** The chosen colour, or a colour wheel until one is chosen. */
const customStyle = computed(() => {
    if (customChosen.value && appearance.accent) {
        return {
            background: appearance.accent,
            color: appearance.accent,
        };
    }

    return {
        background:
            'conic-gradient(from 180deg, #e5484d, #f5a524, #46a758, #0d74ce, #8e4ec6, #e5484d)',
    };
});

/** What the picker shows. It opens on the colour in use, so opening it changes nothing. */
const draft = ref('');
/** The accent when the picker opened, which Cancel goes back to, and the colour the picker opened on. */
let original: string | null = null;
let openedOn = '';
let saving: ReturnType<typeof setTimeout> | undefined;

function startCustom(): void {
    original = appearance.accent;
    openedOn = (
        appearance.accent ??
        getComputedStyle(document.documentElement)
            .getPropertyValue('--brand')
            .trim()
    ).toLowerCase();
    draft.value = openedOn;
}

/* The picker changes the colour while it is dragged: it shows at once, and saves once it stops changing. */
watch(draft, (colour) => {
    if (!/^#[0-9a-f]{6}$/i.test(colour)) {
        return;
    }

    clearTimeout(saving);
    // Back on the colour it opened on, as after Cancel, is the accent from before.
    const accent = colour === openedOn ? original : colour;

    preview({ accent });
    saving = setTimeout(() => {
        if (accent?.toLowerCase() !== appearance.accent?.toLowerCase()) {
            void save({ accent });
        }
    }, 600);
});

onBeforeUnmount(() => clearTimeout(saving));

const density = computed({
    get: () => appearance.density,
    set: (value: Appearance['density']) => void save({ density: value }),
});

const cardRing = (on: boolean) =>
    on ? 'ring-2 ring-primary' : 'ring-1 ring-border hover:ring-border-strong';
</script>

<template>
    <XSettingsSection
        title="Theme"
        description="Pick a look, or follow your device."
    >
        <div
            role="radiogroup"
            aria-label="Theme"
            class="grid gap-3.5 @lg:grid-cols-3"
        >
            <label
                v-for="theme in themes"
                :key="theme.value"
                :class="
                    cn(
                        'flex cursor-pointer flex-col overflow-hidden rounded-xl bg-card transition-shadow has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
                        cardRing(appearance.theme === theme.value),
                    )
                "
            >
                <input
                    type="radio"
                    name="theme"
                    class="sr-only"
                    :value="theme.value"
                    :checked="appearance.theme === theme.value"
                    @change="save({ theme: theme.value })"
                />
                <span
                    class="flex h-26 w-full pt-3 pl-3"
                    :style="{ background: theme.base }"
                    aria-hidden="true"
                >
                    <span
                        class="flex flex-1 overflow-hidden rounded-tl-lg"
                        :style="{ background: theme.panel }"
                    >
                        <span
                            class="flex w-8.5 flex-col gap-1.25 border-r px-1.5 py-2.25"
                            :style="{ borderColor: theme.line }"
                        >
                            <span
                                class="h-1.25 rounded-xs"
                                :style="{ background: theme.line }"
                            />
                            <span class="h-1.25 rounded-xs bg-primary" />
                            <span
                                class="h-1.25 rounded-xs"
                                :style="{ background: theme.line }"
                            />
                        </span>
                        <span class="flex flex-1 flex-col gap-1.5 p-2.5">
                            <span
                                class="h-1.75 w-[55%] rounded-xs"
                                :style="{ background: theme.line }"
                            />
                            <span class="flex gap-1.25">
                                <span
                                    class="h-6.5 flex-1 rounded-sm border"
                                    :style="{ borderColor: theme.line }"
                                />
                                <span
                                    class="h-6.5 flex-1 rounded-sm border"
                                    :style="{ borderColor: theme.line }"
                                />
                            </span>
                            <span
                                class="h-5.5 rounded-sm border"
                                :style="{ borderColor: theme.line }"
                            />
                        </span>
                    </span>
                    <span
                        v-if="theme.split"
                        class="flex w-1/2 flex-col gap-1.5 bg-[#121214] p-2.5"
                    >
                        <span class="h-1.75 w-[55%] rounded-xs bg-[#2C2C31]" />
                        <span
                            class="h-6.5 rounded-sm border border-[#2C2C31]"
                        />
                        <span
                            class="h-5.5 rounded-sm border border-[#2C2C31]"
                        />
                    </span>
                </span>
                <span
                    class="flex items-center gap-2.5 border-t border-border px-3.5 py-3"
                >
                    <span
                        :class="
                            cn(
                                'size-4.5 shrink-0 rounded-full',
                                appearance.theme === theme.value
                                    ? 'border-5 border-primary'
                                    : 'border-[1.5px] border-border-strong',
                            )
                        "
                        aria-hidden="true"
                    />
                    <span class="text-sm font-medium">{{ theme.label }}</span>
                </span>
            </label>
        </div>
    </XSettingsSection>

    <XSettingsSection
        title="Accent colour"
        description="Used for buttons, links, charts and focus rings."
    >
        <template #actions>
            <div class="flex items-center gap-2.5">
                <div
                    role="radiogroup"
                    aria-label="Accent colour"
                    class="flex gap-2.5"
                >
                    <label
                        v-for="accent in accents"
                        :key="accent.name"
                        :title="accent.name"
                        :class="
                            cn(
                                'grid size-8 cursor-pointer place-items-center rounded-full text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring',
                                appearance.accent === accent.value &&
                                    'ring-2 ring-current ring-offset-2 ring-offset-card',
                            )
                        "
                        :style="{
                            background: accent.colour,
                            color: accent.colour,
                        }"
                    >
                        <input
                            type="radio"
                            name="accent"
                            class="sr-only"
                            :aria-label="accent.name"
                            :checked="appearance.accent === accent.value"
                            @change="save({ accent: accent.value })"
                        />
                        <Check
                            v-if="appearance.accent === accent.value"
                            class="size-3.5 text-white"
                            aria-hidden="true"
                        />
                    </label>
                </div>
                <XColorPicker
                    v-model="draft"
                    label="Custom accent colour"
                    :swatches="[]"
                >
                    <template #trigger>
                        <button
                            type="button"
                            @click="startCustom"
                            :title="
                                customChosen
                                    ? `Custom, ${appearance.accent}`
                                    : 'Custom'
                            "
                            :aria-label="
                                customChosen
                                    ? `Custom accent colour, ${appearance.accent}, chosen`
                                    : 'Custom accent colour'
                            "
                            :class="
                                cn(
                                    'grid size-8 place-items-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
                                    customChosen &&
                                        'ring-2 ring-current ring-offset-2 ring-offset-card',
                                )
                            "
                            :style="customStyle"
                        >
                            <Check
                                v-if="customChosen"
                                class="size-3.5 text-white"
                                aria-hidden="true"
                            />
                            <Plus
                                v-else
                                class="size-3.5 text-white drop-shadow-[0_0_1px_rgb(0_0_0/0.6)]"
                                aria-hidden="true"
                            />
                        </button>
                    </template>
                </XColorPicker>
            </div>
        </template>
    </XSettingsSection>

    <XSettingsSection
        title="Motion"
        description="How much the interface moves. Your device's reduced motion setting always wins."
    >
        <div
            role="radiogroup"
            aria-label="Motion"
            class="grid gap-2.5 @lg:grid-cols-3"
        >
            <label
                v-for="motion in motions"
                :key="motion.value"
                :class="
                    cn(
                        'flex cursor-pointer items-start gap-3 rounded-xl p-3.5 transition-shadow has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
                        cardRing(appearance.motion === motion.value),
                        appearance.motion === motion.value
                            ? 'bg-primary/8'
                            : 'bg-card',
                    )
                "
            >
                <input
                    type="radio"
                    name="motion"
                    class="sr-only"
                    :checked="appearance.motion === motion.value"
                    @change="save({ motion: motion.value })"
                />
                <span
                    class="relative size-10 shrink-0 overflow-hidden rounded-[0.625rem] bg-muted"
                    aria-hidden="true"
                >
                    <span
                        class="absolute top-3.75 left-2 size-2.5 rounded-full bg-primary opacity-35"
                    />
                    <span
                        :class="[
                            'absolute top-3.75 size-2.5 rounded-full bg-primary',
                            motion.dot,
                        ]"
                    />
                </span>
                <span class="flex flex-col gap-0.5">
                    <span class="text-sm font-medium">{{ motion.label }}</span>
                    <span
                        class="text-[0.78125rem] leading-snug text-muted-foreground"
                    >
                        {{ motion.note }}
                    </span>
                </span>
            </label>
        </div>
    </XSettingsSection>

    <XSettingsSection
        title="Density"
        description="Compact fits more rows in lists and tables."
    >
        <template #actions>
            <XSelectButton
                v-model="density"
                aria-label="Density"
                :options="densities"
            />
        </template>
    </XSettingsSection>
</template>
