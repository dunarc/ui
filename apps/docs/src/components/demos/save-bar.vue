<script setup lang="ts">
import { ArrowLeft } from '@dunarc/icons';
import { computed, ref, useTemplateRef } from 'vue';
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XDatePicker } from '@/components/x/date-picker';
import { XInput } from '@/components/x/input';
import { XRadioCards } from '@/components/x/radio-cards';
import { XSaveBar } from '@/components/x/save-bar';
import { XTextarea } from '@/components/x/textarea';

const schema = z.object({ name: z.string().trim().min(1, 'Enter a name.'), description: z.string(), status: z.string(), start: z.string(), due: z.string() });

const form = useXForm(schema, {
    name: 'Brand refresh',
    description: 'New logo, colours and type for the spring launch, with a handoff kit the product team can use.',
    status: 'track',
    start: '2027-01-05',
    due: '2027-02-12',
});

const statuses = [
    { value: 'planned', label: 'Planned', description: 'Not started yet' },
    { value: 'track', label: 'On track', description: 'Moving as planned' },
    { value: 'risk', label: 'At risk', description: 'Needs attention' },
    { value: 'done', label: 'Done', description: 'Finished and closed' },
];

const labels = { name: 'name', description: 'description', status: 'status', start: 'start date', due: 'due date' } as const;
type Field = keyof typeof labels;

/** The last saved values, to name what changed since. */
const saved = ref(form.data());
const bar = useTemplateRef('bar');
const note = ref('Change a field to see the bar.');

const late = computed(() => form.due < form.start);
const errors = computed(() => (late.value ? 1 : 0) + (form.errors.name ? 1 : 0));

const changed = computed(() => {
    const names = (Object.keys(labels) as Field[]).filter((field) => form[field] !== saved.value[field]).map((field) => labels[field]);
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : (names[0] ?? '');

    return list.charAt(0).toUpperCase() + list.slice(1);
});

const description = computed(() => (errors.value ? `${changed.value}. Fix ${errors.value} ${errors.value === 1 ? 'error' : 'errors'} to save.` : `${changed.value}.`));

// In an Inertia project this is form.put('/projects/142').
const save = () =>
    form.submit(async () => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        saved.value = form.data();
        note.value = `Saved at ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`;
    });

function discard() {
    form.reset().clearErrors();
    note.value = 'Changes discarded.';
}

function leave() {
    if (form.isDirty) {
        bar.value?.nudge();
        note.value = 'Save or discard first.';
    } else {
        note.value = 'Nothing to save, so the page would change here.';
    }
}
</script>

<template>
    <div class="w-full max-w-3xl">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
                <XButton scheme="link" severity="neutral" class="h-auto px-0 text-muted-foreground" @click="leave">
                    <ArrowLeft class="size-4" aria-hidden="true" />Projects
                </XButton>
                <h3 class="mt-1 text-xl font-semibold tracking-tight">Edit project</h3>
            </div>
            <p role="status" class="text-xs text-muted-foreground">{{ note }}</p>
        </div>

        <form class="flex flex-col" novalidate @submit.prevent="save">
            <section class="grid gap-x-10 gap-y-4 border-t border-border py-6 md:grid-cols-[14rem_1fr]">
                <div>
                    <h4 class="text-sm font-semibold">Basics</h4>
                    <p class="mt-1 text-sm text-muted-foreground">The name people see in lists, search and emails.</p>
                </div>
                <div class="flex flex-col gap-5">
                    <XInput v-model="form.name" label="Name" :error="form.errors.name" required />
                    <XTextarea v-model="form.description" label="Description" :rows="3" autosize />
                </div>
            </section>

            <section class="grid gap-x-10 gap-y-4 border-t border-border py-6 md:grid-cols-[14rem_1fr]">
                <div>
                    <h4 class="text-sm font-semibold">Status and dates</h4>
                    <p class="mt-1 text-sm text-muted-foreground">Projects past their due date show as overdue.</p>
                </div>
                <div class="flex flex-col gap-5">
                    <XRadioCards v-model="form.status" label="Status" :options="statuses" :columns="2" />
                    <div class="grid gap-5 sm:grid-cols-2">
                        <XDatePicker v-model="form.start" label="Start date" />
                        <XDatePicker v-model="form.due" label="Due date" :error="late ? 'The due date must be after the start date.' : undefined" />
                    </div>
                </div>
            </section>

            <XSaveBar
                ref="bar"
                :dirty="form.isDirty"
                :saving="form.processing"
                :disabled="errors > 0"
                :description="description"
                class="mt-36 sm:mt-20"
                @save="save"
                @discard="discard"
            />
        </form>
    </div>
</template>
