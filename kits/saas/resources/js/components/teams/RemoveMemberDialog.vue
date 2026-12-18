<script setup lang="ts">
import { UserMinus } from '@dunarc/icons';
import { useForm } from '@inertiajs/vue3';
import { computed, watch } from 'vue';
import SettingsModal from '@/components/settings/SettingsModal.vue';
import { XButton } from '@/components/x/button';
import { XUserSelect } from '@/components/x/user-select';
import { destroy } from '@/routes/settings/members';
import type { TeamMember } from '@/types';

/* Remove from team: the projects they own go to someone who stays, the owner unless another is picked. */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    member: TeamMember | null;
    members: TeamMember[];
    team: string;
}>();

const form = useForm<{ give_to: number | null }>({ give_to: null });

const first = computed(() => props.member?.name.split(' ')[0] ?? '');
const heirs = computed(() =>
    props.members
        .filter((person) => person.id !== props.member?.id)
        .map((person) => ({
            value: person.id,
            label: person.you ? `${person.name} (you)` : person.name,
            description: person.roleLabel,
            image: person.avatar ?? undefined,
        })),
);
const owned = computed(() => props.member?.projects ?? []);

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.give_to =
            props.members.find((person) => person.role === 'owner')?.id ?? null;
    }
});

const giveTo = computed({
    get: () => form.give_to,
    set: (value) => (form.give_to = typeof value === 'number' ? value : null),
});

function submit(): void {
    if (!props.member) {
        return;
    }

    form.submit(destroy({ member: props.member.id }), {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => (open.value = false),
    });
}
</script>

<template>
    <SettingsModal
        v-if="member"
        v-model:open="open"
        :title="`Remove ${member.name} from ${team}?`"
        :description="`${first} can't open the team's projects from now on. Their comments, files and history stay where they are. You can invite them again later.`"
        :icon="UserMinus"
        tone="danger"
        :persistent="form.processing"
    >
        <div
            v-if="owned.length"
            class="flex flex-col gap-3.5 rounded-xl border border-border px-4 py-3.5"
        >
            <span class="text-sm font-medium"
                >{{ first }} owns
                {{
                    owned.length === 1
                        ? 'a project'
                        : `${owned.length} projects`
                }}</span
            >
            <div class="flex flex-wrap gap-2">
                <span
                    v-for="project in owned"
                    :key="project.key"
                    class="inline-flex h-7.5 items-center gap-2 rounded-lg bg-muted px-2.5 text-[0.8125rem]"
                >
                    <span
                        class="size-2.25 rounded-[0.1875rem]"
                        :style="{ background: project.colour }"
                        aria-hidden="true"
                    />
                    {{ project.name }}
                    <span class="font-mono text-xs text-muted-foreground">{{
                        project.key
                    }}</span>
                </span>
            </div>
            <XUserSelect
                v-model="giveTo"
                label="Give them to"
                :options="heirs"
            />
        </div>
        <p
            v-if="member.onProjects"
            class="text-[0.8125rem] text-muted-foreground"
        >
            {{ first }} also comes off the {{ member.onProjects }} other
            {{ member.onProjects === 1 ? 'project' : 'projects' }} they are on.
        </p>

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
                severity="danger"
                :loading="form.processing"
                @click="submit"
            >
                Remove {{ first }}
            </XButton>
        </template>
    </SettingsModal>
</template>
