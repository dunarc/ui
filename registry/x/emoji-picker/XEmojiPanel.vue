<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue';
import { xConfig } from '@/components/x/config';
import { XInput } from '@/components/x/input';
import XIcon from '@/components/x/lib/XIcon.vue';
import { XPopover } from '@/components/x/popover';
import { deviceEmojis, emojiKinds, emojiPickerLabels, findEmojis, inTone, readRecent, readTone, saveRecent, saveTone } from './emojis';
import type { XEmoji, XEmojiGroup, XEmojiKind, XEmojiPickerLabels, XEmojiPickerOptions } from './types';
import XEmojiList from './XEmojiList.vue';

const props = defineProps<Required<Omit<XEmojiPickerOptions, 'groups' | 'labels'>> & Pick<XEmojiPickerOptions, 'groups' | 'labels'>>();

const emit = defineEmits<{ pick: [emoji: XEmoji] }>();

const text = computed<XEmojiPickerLabels>(() => ({
    ...emojiPickerLabels,
    ...xConfig.components.emojiPicker?.labels,
    ...props.labels,
}));

const field = useTemplateRef<{ focus: () => void }>('field');
const list = useTemplateRef<InstanceType<typeof XEmojiList>>('list');
const query = ref('');
const tone = ref(0);
const toneOpen = ref(false);
const active = ref(0);
/** The one whose name is at the bottom. */
const seen = shallowRef<XEmoji>();
/** What was used before the picker opened, so nothing moves while someone picks a few. */
const recent = shallowRef<XEmoji[]>([]);
const byKind = shallowRef<Partial<Record<XEmojiKind, XEmoji[]>>>({});

const kindIcons = {
    smileys: 'emojiSmileys',
    people: 'emojiPeople',
    nature: 'emojiNature',
    food: 'emojiFood',
    travel: 'emojiTravel',
    activities: 'emojiActivities',
    objects: 'emojiObjects',
    symbols: 'emojiSymbols',
    flags: 'emojiFlags',
} as const;

const dye = (item: XEmoji): XEmoji => (item.tones && tone.value ? { ...item, emoji: inTone(item.emoji, tone.value) } : item);

const all = computed<(XEmojiGroup & { icon?: (typeof kindIcons)[XEmojiKind] | 'emojiRecent' })[]>(() => {
    const kinds = emojiKinds.map((kind) => ({
        title: text.value[kind],
        icon: kindIcons[kind],
        emojis: byKind.value[kind] ?? [],
    }));
    const used = {
        title: text.value.recent,
        icon: 'emojiRecent' as const,
        emojis: recent.value,
    };
    const groups = [...props.custom, used, ...(props.groups ?? kinds)];

    return groups.filter(({ emojis }) => emojis.length > 0).map((group) => ({ ...group, emojis: group.emojis.map(dye) }));
});

const searching = computed(() => query.value.trim() !== '');

const shown = computed<XEmojiGroup[]>(() => {
    if (!searching.value) {
        return all.value;
    }

    const emojis = findEmojis(all.value.filter(({ icon }) => icon !== 'emojiRecent').flatMap((group) => group.emojis), query.value);
    const title = emojis.length === 1 ? text.value.foundOne : text.value.found.replace('{count}', String(emojis.length));

    return emojis.length ? [{ title, emojis }] : [];
});

/** A short list of your own is as tall as it needs to be. It keeps that height during a search. */
const height = computed(() => {
    const rows = all.value.reduce((sum, { emojis }) => sum + 2.125 + Math.ceil(emojis.length / props.columns) * 2.5, 0.625);

    return props.groups ? `${Math.min(15.75, Math.max(props.search ? 8 : 0, rows))}rem` : '15.75rem';
});

const named = computed(() => seen.value ?? shown.value[0]?.emojis[0]);

async function load(): Promise<void> {
    if (props.groups) {
        return;
    }

    const { emojiByKind } = await import('./emoji');
    const samples = new Map(emojiKinds.flatMap((kind) => emojiByKind[kind].flatMap(([emoji, , , , since]) => (since ? [[since, emoji] as const] : []))));
    const device = deviceEmojis(samples);
    const kinds = emojiKinds.filter((kind) => kind !== 'flags' || device.flags);

    byKind.value = Object.fromEntries(
        kinds.map((kind) => {
            const rows = emojiByKind[kind].filter(([, , , , since = 0]) => since <= device.newest);

            return [kind, rows.map(([emoji, name, words, tones]) => ({ emoji, name, words, tones }))];
        }),
    );
}

function pick(item: XEmoji): void {
    if (props.recent > 0 && !props.groups) {
        saveRecent(item, props.recent);
    }

    emit('pick', item);
}

function pickFirst(): void {
    const first = shown.value[0]?.emojis[0];

    if (searching.value && first) {
        pick(first);
    }
}

async function goTo(group: number): Promise<void> {
    query.value = '';
    await nextTick();
    list.value?.goTo(group);
    active.value = group;
}

function setTone(next: number): void {
    tone.value = next;
    toneOpen.value = false;
    saveTone(next);
}

/** The arrow keys move along a row of buttons. */
function moveAlong(event: KeyboardEvent): void {
    const buttons = [...(event.currentTarget as HTMLElement).querySelectorAll('button')];
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    const direction = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl' ? -1 : 1;

    if (step) {
        event.preventDefault();
        buttons[buttons.indexOf(event.target as HTMLButtonElement) + step * direction]?.focus();
    }
}

watch(query, () => (seen.value = undefined));

onMounted(() => {
    tone.value = props.tones ? readTone() : 0;
    recent.value = props.recent > 0 && !props.groups ? readRecent().slice(0, props.recent) : [];
    load();
});
</script>

<template>
    <div class="flex w-full flex-col [&_.x-emoji]:font-[Apple_Color_Emoji,Segoe_UI_Emoji,Noto_Color_Emoji,sans-serif]">
        <div v-if="search || (tones && !groups)" class="flex items-center gap-2 px-3 pt-3 pb-2">
            <div v-if="search" class="min-w-0 flex-1">
                <XInput ref="field" v-model="query" role="searchbox" clearable size="sm" :aria-label="text.search" :placeholder="text.search" autocomplete="off" @keydown.down.prevent="list?.focus()" @keydown.enter.prevent="pickFirst">
                    <template #leading><XIcon name="search" class="size-4" aria-hidden="true" /></template>
                </XInput>
            </div>
            <XPopover v-if="tones && !groups" v-model:open="toneOpen" :label="text.tone" align="end" class="w-auto p-1">
                <template #trigger>
                    <button
                        type="button"
                        :aria-label="`${text.tone}: ${text.tones[tone]}`"
                        class="x-emoji flex size-control-sm shrink-0 items-center justify-center rounded-lg border border-border text-lg leading-none outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-muted"
                    >
                        {{ inTone('✋', tone) }}
                    </button>
                </template>
                <div class="flex gap-0.5" @keydown="moveAlong">
                    <button
                        v-for="(name, at) in text.tones"
                        :key="name"
                        type="button"
                        :aria-label="name"
                        :aria-pressed="at === tone"
                        :class="['flex size-8.5 items-center justify-center rounded-md font-[Apple_Color_Emoji,Segoe_UI_Emoji,Noto_Color_Emoji,sans-serif] text-xl leading-none outline-none hover:bg-muted focus-visible:inset-ring-2 focus-visible:inset-ring-ring', at === tone && 'bg-muted']"
                        @click="setTone(at)"
                    >
                        {{ inTone('✋', at) }}
                    </button>
                </div>
            </XPopover>
        </div>

        <div v-if="kinds && (!groups || all.length > 1)" role="group" :aria-label="text.kinds" class="flex h-9.5 shrink-0 border-b border-border px-2" @keydown="moveAlong">
            <button
                v-for="(group, at) in all"
                :key="group.title"
                type="button"
                :title="group.title"
                :aria-label="group.title"
                :aria-current="!searching && at === active ? 'true' : undefined"
                :tabindex="at === active ? 0 : -1"
                class="x-emoji relative flex min-w-0 flex-1 items-center justify-center rounded-sm text-base leading-none text-muted-foreground outline-none after:absolute after:inset-x-1.5 after:-bottom-px after:h-0.5 after:rounded-pill hover:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-ring aria-[current]:text-foreground aria-[current]:after:bg-foreground"
                @click="goTo(at)"
            >
                <XIcon v-if="group.icon" :name="group.icon" class="size-4.5" aria-hidden="true" />
                <img v-else-if="group.emojis[0]?.src" :src="group.emojis[0].src" alt="" class="size-4.5 rounded-xs object-contain" />
                <template v-else>{{ group.emojis[0]?.emoji }}</template>
            </button>
        </div>

        <XEmojiList ref="list" :groups="shown" :columns="columns" :mark-first="searching" :style="{ height }" @pick="pick" @look="seen = $event" @group="active = searching ? active : $event" @leave="field?.focus()">
            <div v-if="searching && !shown.length" role="status" class="flex h-full flex-col items-center justify-center px-4 text-center">
                <p class="font-medium wrap-anywhere">{{ text.none.replace('{query}', query.trim()) }}</p>
                <p class="text-sm text-muted-foreground">{{ text.noneHint }}</p>
            </div>
        </XEmojiList>

        <div v-if="preview" aria-hidden="true" class="flex h-13 shrink-0 items-center gap-2.5 border-t border-border px-3.5">
            <template v-if="named">
                <img v-if="named.src" :src="named.src" alt="" class="size-7 rounded-sm object-contain" />
                <span v-else class="x-emoji text-[1.625rem] leading-none">{{ named.emoji }}</span>
                <span class="truncate text-sm font-medium">{{ named.name }}</span>
            </template>
        </div>
    </div>
</template>
