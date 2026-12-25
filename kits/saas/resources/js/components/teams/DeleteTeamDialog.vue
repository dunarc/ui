<script setup lang="ts">
import { Check, Trash } from '@dunarc/icons';
import { useForm } from '@inertiajs/vue3';
import { computed, watch } from 'vue';
import SettingsModal from '@/components/settings/SettingsModal.vue';
// @kit billing
import { XAlert } from '@/components/x/alert';
// @end
import { XButton } from '@/components/x/button';
import { formatFileSize } from '@/components/x/file-picker';
import { XInput } from '@/components/x/input';
import { destroy } from '@/routes/settings/team';
import type { TeamGeneral } from '@/types';

/* Delete team: what goes with it, then the team's name typed to be sure. Only the owner sees it. */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{ team: TeamGeneral }>();

const form = useForm({ name: '' });
const typed = computed(() => form.name === props.team.name);

const counts = computed(() => [
    {
        value: props.team.projects,
        label: props.team.projects === 1 ? 'project' : 'projects',
    },
    {
        value: props.team.files.count,
        label: `${props.team.files.count === 1 ? 'file' : 'files'}, ${formatFileSize(props.team.files.size)}`,
    },
    {
        value: props.team.members,
        label: props.team.members === 1 ? 'member' : 'members',
    },
]);

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.clearErrors();
    }
});

function submit(): void {
    if (typed.value) {
        form.submit(destroy());
    }
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        :title="`Delete ${team.name}?`"
        description="Everyone loses the team at once, with everything in it. This can't be undone. Each member gets an email saying it was deleted."
        :icon="Trash"
        tone="danger"
        :persistent="form.processing"
    >
        <form
            id="delete-team-form"
            class="flex flex-col gap-4.5"
            novalidate
            @submit.prevent="submit"
        >
            <ul class="grid grid-cols-3 gap-2.5">
                <li
                    v-for="count in counts"
                    :key="count.label"
                    class="flex flex-col gap-0.5 rounded-xl border border-border px-3.5 py-3"
                >
                    <span
                        class="font-mono text-lg font-semibold tabular-nums"
                        >{{ count.value }}</span
                    >
                    <span class="text-[0.8125rem] text-muted-foreground">{{
                        count.label
                    }}</span>
                </li>
            </ul>
            <!-- @kit billing -->

            <XAlert
                v-if="team.endsPlan"
                tone="warning"
                :title="`Your ${team.endsPlan} plan ends at once`"
            >
                It is cancelled now, so nothing is charged again. The days
                already paid for are not refunded.
            </XAlert>
            <!-- @end -->

            <div class="flex flex-col gap-2">
                <label
                    for="delete-team-name"
                    class="text-[0.84375rem] font-medium"
                >
                    To confirm, type
                    <b class="font-mono font-medium">{{ team.name }}</b>
                    below
                </label>
                <XInput
                    id="delete-team-name"
                    v-model="form.name"
                    autocomplete="off"
                    spellcheck="false"
                    :error="form.errors.name"
                >
                    <template v-if="typed" #trailing>
                        <Check
                            class="size-4 text-success-ink"
                            aria-hidden="true"
                        />
                    </template>
                </XInput>
            </div>
            <p class="text-[0.8125rem] text-muted-foreground">
                {{
                    team.next
                        ? `You'll go to ${team.next} next.`
                        : 'This is your only team, so a new empty one is made for you.'
                }}
            </p>
        </form>

        <template #footer>
            <XButton
                severity="neutral"
                scheme="ghost"
                :disabled="form.processing"
                @click="open = false"
            >
                Cancel
            </XButton>
            <XButton
                type="submit"
                form="delete-team-form"
                severity="danger"
                :disabled="!typed"
                :loading="form.processing"
            >
                Delete team
            </XButton>
        </template>
    </SettingsModal>
</template>
