<script setup lang="ts">
import { Check, ChevronsUpDown, Home, Plus, UserPlus } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XBottomSheet } from '@/components/x/bottom-sheet';
import {
    XDropdownMenu,
    XDropdownMenuItem,
    XDropdownMenuLabel,
    XDropdownMenuRadio,
    XDropdownMenuSeparator,
} from '@/components/x/dropdown-menu';
import { cn } from '@/components/x/lib/utils';
import { useSettings } from '@/composables/useSettings';
import { memberCount, useTeams } from '@/composables/useTeams';

/*
 * The team that is open, and the menu to open another, invite people or make a team. On computers it is a
 * dropdown under the logo; on phones (`sheet`) it sits in the header and opens a sheet from the bottom.
 */
const props = withDefaults(
    defineProps<{
        /** Only the logo, when the side menu is narrow. */
        collapsed?: boolean;
        sheet?: boolean;
    }>(),
    {
        collapsed: false,
        sheet: false,
    },
);

const teams = useTeams();
const settings = useSettings();
const sheetOpen = ref(false);

const current = computed(() => teams.current());
/** Under the team's name: "8 members", or "Pro plan · 8 members" with billing. Phones have room for the plan only. */
const subtitle = computed(() => {
    let text = memberCount(current.value?.members ?? 0);
    // @kit billing
    text = props.sheet
        ? `${current.value?.plan} plan`
        : `${current.value?.plan} plan · ${text}`;
    // @end

    return text;
});
const runs = computed(
    () => current.value?.role === 'owner' || current.value?.role === 'admin',
);
const options = computed(() =>
    teams.teams().map((team, index) => ({
        value: team.slug,
        label: team.name,
        description: `${team.role} · ${memberCount(team.members)}`,
        avatar: {
            name: team.name,
            src: team.logo,
        },
        shortcut:
            team.slug === current.value?.slug || index > 8
                ? undefined
                : `⌃${index + 1}`,
    })),
);

const slug = computed({
    get: () => current.value?.slug ?? '',
    set: (value: string) => teams.open(value),
});

function go(run: () => void): void {
    sheetOpen.value = false;
    run();
}
</script>

<template>
    <template v-if="current">
        <XBottomSheet
            v-if="props.sheet"
            v-model:open="sheetOpen"
            title="Your teams"
            size="sm"
        >
            <template #trigger>
                <button
                    type="button"
                    class="flex max-w-full min-w-0 items-center gap-2.5 rounded-xl py-1 pr-2 pl-1 text-left"
                    :aria-label="`${current.name}, ${subtitle}, switch team`"
                >
                    <XAvatar
                        decorative
                        shape="square"
                        size="sm"
                        :name="current.name"
                        :src="current.logo"
                    />
                    <span class="flex min-w-0 flex-col">
                        <span class="truncate text-sm font-semibold">{{
                            current.name
                        }}</span>
                        <span class="truncate text-xs text-muted-foreground">{{
                            subtitle
                        }}</span>
                    </span>
                    <ChevronsUpDown
                        class="size-4 shrink-0 text-muted-foreground"
                    />
                </button>
            </template>

            <div
                role="radiogroup"
                aria-label="Your teams"
                class="flex flex-col"
            >
                <button
                    v-for="option in options"
                    :key="option.value"
                    type="button"
                    role="radio"
                    :aria-checked="option.value === current.slug"
                    :class="
                        cn(
                            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-left',
                            option.value === current.slug && 'bg-muted',
                        )
                    "
                    @click="go(() => teams.open(option.value))"
                >
                    <XAvatar
                        decorative
                        shape="square"
                        :name="option.avatar.name"
                        :src="option.avatar.src"
                    />
                    <span class="flex min-w-0 flex-1 flex-col">
                        <span class="truncate text-[0.9375rem] font-medium">{{
                            option.label
                        }}</span>
                        <span
                            class="truncate text-[0.8125rem] text-muted-foreground"
                            >{{ option.description }}</span
                        >
                    </span>
                    <Check
                        v-if="option.value === current.slug"
                        class="size-4.5 text-primary"
                    />
                </button>
            </div>
            <div class="my-2 h-px bg-border" />
            <div class="flex flex-col">
                <button
                    v-if="runs"
                    type="button"
                    class="flex h-12 items-center gap-3 rounded-xl px-3 text-[0.9375rem]"
                    @click="go(() => settings.open('members'))"
                >
                    <UserPlus class="size-4.5 text-muted-foreground" />
                    Invite people
                </button>
                <button
                    type="button"
                    class="flex h-12 items-center gap-3 rounded-xl px-3 text-[0.9375rem]"
                    @click="go(() => settings.open('general'))"
                >
                    <Home class="size-4.5 text-muted-foreground" />
                    Team settings
                </button>
                <button
                    type="button"
                    class="flex h-12 items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-medium"
                    @click="go(teams.create)"
                >
                    <Plus class="size-4.5 text-muted-foreground" />
                    Create a team
                </button>
            </div>
        </XBottomSheet>

        <XDropdownMenu v-else align="start" class="w-79">
            <template #trigger>
                <button
                    type="button"
                    :class="
                        cn(
                            'flex items-center rounded-xl border border-border bg-background text-left transition-colors hover:bg-muted aria-expanded:bg-muted',
                            props.collapsed
                                ? 'size-11 justify-center'
                                : 'w-full gap-2.75 px-2.5 py-2.25',
                        )
                    "
                    :aria-label="`${current.name}, ${subtitle}, switch team`"
                >
                    <XAvatar
                        decorative
                        shape="square"
                        size="sm"
                        :name="current.name"
                        :src="current.logo"
                        class="size-8.5"
                    />
                    <template v-if="!props.collapsed">
                        <span class="flex min-w-0 flex-1 flex-col gap-px">
                            <span
                                class="truncate text-[0.84375rem] font-semibold"
                                >{{ current.name }}</span
                            >
                            <span
                                class="truncate text-xs text-muted-foreground"
                                >{{ subtitle }}</span
                            >
                        </span>
                        <ChevronsUpDown
                            class="size-4 shrink-0 text-muted-foreground"
                        />
                    </template>
                </button>
            </template>

            <XDropdownMenuLabel>Your teams</XDropdownMenuLabel>
            <XDropdownMenuRadio
                v-model="slug"
                label="Your teams"
                :options="options"
            />
            <XDropdownMenuSeparator />
            <XDropdownMenuItem
                v-if="runs"
                :icon="UserPlus"
                @select="settings.open('members')"
            >
                Invite people to {{ current.name }}
            </XDropdownMenuItem>
            <XDropdownMenuItem :icon="Home" @select="settings.open('general')">
                Team settings
            </XDropdownMenuItem>
            <XDropdownMenuSeparator />
            <XDropdownMenuItem :icon="Plus" @select="teams.create()">
                Create a team
            </XDropdownMenuItem>
        </XDropdownMenu>
    </template>
</template>
