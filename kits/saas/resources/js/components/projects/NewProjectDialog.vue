<script setup lang="ts">
import { Calendar, Tag } from '@dunarc/icons';
// @kit teams
import { Users } from '@dunarc/icons';
import { XAvatarGroup } from '@/components/x/avatar';
import { XUserSelect } from '@/components/x/user-select';
// @end
import { usePage } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { z } from 'zod';
import { XAutocomplete } from '@/components/x/autocomplete';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { useModifierKey, useShortcut } from '@/components/x/command';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';
import { XDialog } from '@/components/x/dialog';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XKbd } from '@/components/x/kbd';
import { XPopover } from '@/components/x/popover';
import { XSwitch } from '@/components/x/switch';
import { XTextarea } from '@/components/x/textarea';
import { useNewProject } from '@/composables/useNewProject';
import { next, store } from '@/routes/projects';
import type { NextProject, ProjectStage } from '@/types/projects';
import { statusDot } from './status';

/* The New project dialog, in the app shell. useNewProject() opens it from any page. */
const page = usePage();
const mod = useModifierKey();
const { open, stage } = useNewProject();

const upcoming = ref<NextProject | null>(null);
const another = ref(false);

const form = useXForm(
    z.object({
        name: z
            .string()
            .trim()
            .min(1, 'Give the project a name.')
            .max(120, 'Keep the name under 120 characters.'),
    }),
    {
        name: '',
        description: '',
        status: 'planned' as ProjectStage,
        area: '',
        due_on: null as string | null,
        another: false,
        // @kit teams
        owner_id: page.props.auth.user?.id ?? null,
        members: [] as number[],
        // @end
    },
);

const user = computed(() => page.props.auth.user);
/** The chip at the top: the app's name, or the team the project goes into. */
const home = computed(() => {
    let name = page.props.name;
    // @kit teams
    name = page.props.team?.current.name ?? name;
    // @end

    return name;
});

// @kit teams
/* The owner and members chips: anyone in the team. */
const people = computed(() =>
    (upcoming.value?.people ?? []).map((person) => ({
        value: person.id,
        label:
            person.id === user.value?.id ? `${person.name} (you)` : person.name,
        description: person.jobTitle ?? person.email,
        image: person.avatar ?? undefined,
    })),
);
const owner = computed({
    get: () => form.owner_id,
    set: (value) => {
        if (typeof value === 'number') {
            form.owner_id = value;
            form.members = form.members.filter((id) => id !== value);
        }
    },
});
const ownerPerson = computed(() =>
    upcoming.value?.people.find((person) => person.id === form.owner_id),
);
const members = computed({
    get: () => form.members,
    set: (value) =>
        (form.members = (Array.isArray(value) ? value : []).filter(
            (id): id is number => typeof id === 'number',
        )),
});
const memberPeople = computed(() =>
    (upcoming.value?.people ?? [])
        .filter((person) => form.members.includes(person.id))
        .map((person) => ({
            name: person.name,
            src: person.avatar,
        })),
);
// @end

/** In a team of more than one person, the owner and members chips take the place of the plain "You" chip. */
let teamChips = computed(() => false);
// @kit teams
teamChips = computed(() => people.value.length > 1);
// @end
const status = computed(() =>
    upcoming.value?.statuses.find((option) => option.value === form.status),
);
const due = computed<XDateValue>({
    get: () => form.due_on,
    set: (value) => (form.due_on = typeof value === 'string' ? value : null),
});

/** The next key, colour and areas, fetched each time it opens so they are never stale. */
async function load(): Promise<void> {
    const response = await fetch(next().url, {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
    });

    if (response.ok) {
        upcoming.value = (await response.json()) as NextProject;
    }
}

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.clearErrors();
        form.status = stage.value;
        void load();
    }
});

function create(): void {
    if (form.processing || !form.name.trim()) {
        return;
    }

    form.another = another.value;
    form.post(store().url, {
        preserveScroll: true,
        onSuccess: () => {
            if (!another.value) {
                open.value = false;

                return;
            }

            // The chips stay as they were, for a run of similar projects.
            form.reset('name', 'description');
            void load();
        },
    });
}

useShortcut(
    () => open.value && 'enter',
    () => create(),
);
</script>

<template>
    <XDialog
        v-model:open="open"
        variant="compose"
        title="New project"
        description="Give it a name, a status and a due date."
        size="lg"
        :persistent="form.processing"
    >
        <template #context>
            <span
                class="inline-flex h-7 items-center gap-2 rounded-lg bg-muted pr-2.5 pl-1.5 text-[0.8125rem] text-muted-foreground"
            >
                <XAvatar
                    :name="home"
                    shape="square"
                    size="xs"
                    class="size-4.5 text-[0.5625rem]"
                    decorative
                />
                {{ home }}
            </span>
        </template>

        <form class="flex flex-col gap-1.5 pt-2" @submit.prevent="create">
            <div class="flex items-center gap-3.5">
                <XAvatar
                    :name="form.name || 'New project'"
                    shape="square"
                    size="md"
                    :color="upcoming?.colour"
                    class="size-12 shrink-0 text-base"
                    decorative
                />
                <XInput
                    v-model="form.name"
                    plain
                    aria-label="Project name"
                    placeholder="Project name"
                    maxlength="120"
                    :error="form.errors.name"
                    class="text-[1.625rem] font-semibold tracking-[-0.03em]"
                />
            </div>
            <XTextarea
                v-model="form.description"
                plain
                aria-label="Description"
                placeholder="Add a short description…"
                :rows="2"
                :error="form.errors.description"
                class="pl-15.5 text-[0.9375rem]/relaxed"
            />
            <button type="submit" hidden />
        </form>

        <div class="flex flex-wrap gap-2 pt-3">
            <XDropdownMenu align="start">
                <template #trigger>
                    <XButton size="sm" severity="secondary" scheme="outline">
                        <span
                            class="size-1.75 rounded-full"
                            :style="{ background: statusDot(form.status) }"
                        />
                        {{ status?.label ?? 'Planned' }}
                    </XButton>
                </template>
                <XDropdownMenuItem
                    v-for="option in upcoming?.statuses ?? []"
                    :key="option.value"
                    @select="form.status = option.value"
                >
                    <span
                        class="size-1.75 rounded-full"
                        :style="{ background: statusDot(option.value) }"
                    />
                    {{ option.label }}
                </XDropdownMenuItem>
            </XDropdownMenu>

            <!-- @kit teams -->
            <XPopover v-if="teamChips" label="Owner">
                <template #trigger>
                    <XButton
                        size="sm"
                        severity="secondary"
                        scheme="outline"
                        class="pl-1.5"
                        :aria-label="`Owner, ${ownerPerson?.name ?? 'you'}`"
                    >
                        <XAvatar
                            :name="ownerPerson?.name ?? user?.name ?? 'You'"
                            :src="ownerPerson?.avatar ?? user?.avatar"
                            size="xs"
                            class="size-5 text-[0.5rem]"
                            decorative
                        />
                        {{
                            !ownerPerson || ownerPerson.id === user?.id
                                ? 'You'
                                : ownerPerson.name.split(' ')[0]
                        }}
                    </XButton>
                </template>
                <XUserSelect
                    v-model="owner"
                    label="Owner"
                    :options="people"
                    class="w-64"
                />
            </XPopover>
            <XPopover v-if="teamChips" label="Members">
                <template #trigger>
                    <XButton
                        size="sm"
                        severity="secondary"
                        scheme="outline"
                        :class="
                            !form.members.length &&
                            'border-dashed text-muted-foreground'
                        "
                        :aria-label="
                            form.members.length
                                ? `Members, ${form.members.length}`
                                : 'Members'
                        "
                    >
                        <XAvatarGroup
                            v-if="memberPeople.length"
                            :people="memberPeople"
                            :max="3"
                            size="xs"
                        />
                        <Users v-else class="size-3.5" />
                        Members
                    </XButton>
                </template>
                <XUserSelect
                    v-model="members"
                    label="Members"
                    multiple
                    placeholder="Add people"
                    :options="
                        people.filter(
                            (person) => person.value !== form.owner_id,
                        )
                    "
                    class="w-72"
                />
            </XPopover>
            <!-- @end -->
            <span
                v-if="user && !teamChips"
                class="inline-flex h-control-sm items-center gap-2 rounded-button border border-border pr-3 pl-1.5 text-sm"
                title="The owner. You can hand it on later."
            >
                <XAvatar
                    :name="user.name"
                    :src="user.avatar"
                    size="xs"
                    class="size-5 text-[0.5rem]"
                    decorative
                />
                You
            </span>

            <XDatePicker
                v-model="due"
                :presets="['next-friday', 'in-2-weeks', 'end-of-month']"
                clearable
            >
                <template #trigger="{ display }">
                    <XButton
                        size="sm"
                        severity="secondary"
                        scheme="outline"
                        :class="
                            display
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-dashed text-muted-foreground'
                        "
                        :aria-label="
                            display ? `Due date, ${display}` : 'Due date'
                        "
                    >
                        <Calendar class="size-3.5" />
                        {{ display || 'Due date' }}
                    </XButton>
                </template>
            </XDatePicker>

            <XPopover label="Area">
                <template #trigger>
                    <XButton
                        size="sm"
                        severity="secondary"
                        scheme="outline"
                        :class="
                            !form.area && 'border-dashed text-muted-foreground'
                        "
                        :aria-label="form.area ? `Area, ${form.area}` : 'Area'"
                    >
                        <Tag class="size-3.5" />
                        {{ form.area || 'Area' }}
                    </XButton>
                </template>
                <template #default="{ close }">
                    <XAutocomplete
                        v-model="form.area"
                        label="Area"
                        placeholder="Design, Marketing…"
                        :options="upcoming?.areas ?? []"
                        open-on-focus
                        class="w-60"
                        @keydown.enter="close()"
                    />
                </template>
            </XPopover>
        </div>
        <p v-if="form.errors.due_on" class="pt-2 text-sm text-destructive-ink">
            {{ form.errors.due_on }}
        </p>

        <template #footer>
            <XSwitch v-model="another" label="Create another" />
            <span
                v-if="upcoming"
                class="ml-auto font-mono text-xs text-muted-foreground"
                >{{ upcoming.key }}</span
            >
            <XButton
                severity="secondary"
                scheme="ghost"
                :class="!upcoming && 'ml-auto'"
                :disabled="form.processing"
                @click="open = false"
            >
                Cancel
            </XButton>
            <XButton
                :loading="form.processing"
                :disabled="!form.name.trim()"
                @click="create"
            >
                Create project
                <XKbd>{{ mod }}↵</XKbd>
            </XButton>
        </template>
    </XDialog>
</template>
