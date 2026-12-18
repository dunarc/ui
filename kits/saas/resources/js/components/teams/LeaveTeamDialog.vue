<script setup lang="ts">
import { DoorOpen } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import SettingsModal from '@/components/settings/SettingsModal.vue';
import { XButton } from '@/components/x/button';
import { leave } from '@/routes/settings/team';
import type { TeamGeneral } from '@/types';

/* Leave the team. Projects of theirs go to the owner; the owner gives the team away instead. */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{ team: TeamGeneral }>();

const leaving = ref(false);

const text = computed(() => {
    const owner = props.team.owner?.name ?? "the team's owner";
    const count = props.team.mine.length;

    if (count === 0) {
        return 'Your comments and files stay.';
    }

    return `You own ${count === 1 ? 'a project' : `${count} projects`} here. ${count === 1 ? 'It goes' : 'They go'} to ${owner}, the team's owner. Your comments and files stay.`;
});

function submit(): void {
    router.delete(leave().url, {
        onStart: () => (leaving.value = true),
        onFinish: () => (leaving.value = false),
    });
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        :title="`Leave ${team.name}?`"
        :description="text"
        :icon="DoorOpen"
        tone="danger"
        :persistent="leaving"
    >
        <div v-if="team.mine.length" class="flex flex-wrap gap-2">
            <span
                v-for="project in team.mine"
                :key="project.key"
                class="inline-flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-[0.8125rem]"
            >
                <span
                    class="size-2.25 rounded-[0.1875rem]"
                    :style="{ background: project.colour }"
                    aria-hidden="true"
                />
                {{ project.name }}
            </span>
        </div>

        <template #footer>
            <XButton
                severity="neutral"
                scheme="ghost"
                :disabled="leaving"
                @click="open = false"
            >
                Stay
            </XButton>
            <XButton severity="danger" :loading="leaving" @click="submit">
                Leave team
            </XButton>
        </template>
    </SettingsModal>
</template>
