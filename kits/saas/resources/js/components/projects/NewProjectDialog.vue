<script setup lang="ts">
import { Calendar, Tag } from '@dunarc/icons';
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
    },
);

const user = computed(() => page.props.auth.user);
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
                    :name="page.props.name"
                    shape="square"
                    size="xs"
                    class="size-4.5 text-[0.5625rem]"
                    decorative
                />
                {{ page.props.name }}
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

            <span
                v-if="user"
                class="inline-flex h-8 items-center gap-2 rounded-lg border border-border pr-3 pl-1.5 text-[0.8125rem]"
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
