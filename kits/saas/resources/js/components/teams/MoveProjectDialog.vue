<script setup lang="ts">
import { ArrowLeftRight, Info, Link as LinkIcon } from '@dunarc/icons';
import { useForm } from '@inertiajs/vue3';
import { computed, watch } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XRadioCards } from '@/components/x/radio-cards';
import { memberCount } from '@/composables/useTeams';
import { move } from '@/routes/projects';
import type { ProjectMembers } from '@/types/projects';

/*
 * Move to another team: pick one of the person's other teams. It gets that team's next key, and people who
 * are not in it come off. If its owner is not in it, the person moving it becomes the owner.
 */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    project: { key: string; name: string };
    members: ProjectMembers;
}>();

const form = useForm<{ team: string }>({ team: '' });
const host = typeof window === 'undefined' ? '' : window.location.host;

const options = computed(() =>
    props.members.moveTo.map((team) => ({
        value: team.slug,
        label: team.name,
        description: [
            team.role,
            memberCount(team.members),
            team.projects === 0
                ? 'No projects yet'
                : `${team.projects} ${team.projects === 1 ? 'project' : 'projects'}`,
        ].join(' · '),
    })),
);
const target = computed(() =>
    props.members.moveTo.find((team) => team.slug === form.team),
);

/** "Ifeoma Obi and Zainab Musa", the people who are not in the team it goes to. */
const leaving = computed(() => {
    const ids = target.value?.memberIds ?? [];

    return props.members.people.filter((person) => !ids.includes(person.id));
});
const ownerLeaves = computed(() =>
    leaving.value.some((person) => person.owner),
);
const names = (people: { name: string }[]) => {
    const list = people.map((person) => person.name);
    const last = list.pop();

    return list.length ? `${list.join(', ')} and ${last}` : (last ?? '');
};
const ownerFirst = computed(
    () =>
        props.members.people.find((person) => person.owner)?.name.split(' ')[0],
);

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.team = props.members.moveTo[0]?.slug ?? '';
    }
});

function submit(): void {
    if (form.team) {
        form.post(move({ project: props.project.key }).url, {
            onSuccess: () => (open.value = false),
        });
    }
}
</script>

<template>
    <XDialog
        v-model:open="open"
        :title="`Move ${project.name} to another team`"
        description="Its milestones, comments, files and history go with it."
        :persistent="form.processing"
    >
        <form class="flex flex-col gap-4.5" @submit.prevent="submit">
            <XRadioCards
                v-model="form.team"
                label="Move it to"
                hint="Only teams where you can make projects are listed."
                :options="options"
                :columns="1"
            >
                <template #option="{ option }">
                    <XAvatar
                        decorative
                        shape="square"
                        :name="option.label"
                        :src="
                            members.moveTo.find(
                                (team) => team.slug === option.value,
                            )?.logo
                        "
                    />
                    <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span class="text-sm font-medium">{{
                            option.label
                        }}</span>
                        <span class="text-xs text-muted-foreground">{{
                            option.description
                        }}</span>
                    </span>
                </template>
            </XRadioCards>

            <div
                v-if="target"
                class="flex flex-col gap-3 rounded-xl bg-muted/60 p-4 text-sm"
            >
                <p class="flex gap-2.5">
                    <LinkIcon
                        class="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <span
                        >It becomes
                        <b class="font-mono font-medium">{{
                            target.nextKey
                        }}</b>
                        at
                        <span class="font-mono text-[0.8125rem]"
                            >{{ host }}/{{ target.slug }}/projects/{{
                                target.nextKey
                            }}</span
                        >. The old link shows where it went.</span
                    >
                </p>
                <p v-if="leaving.length" class="flex gap-2.5">
                    <Info
                        class="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <span
                        ><b class="font-medium">{{ names(leaving) }}</b>
                        {{ leaving.length === 1 ? 'is' : 'are' }} not in
                        {{ target.name }}, so they come off it.<template
                            v-if="ownerLeaves"
                        >
                            You become its owner, since {{ ownerFirst }} is
                            leaving it.</template
                        ></span
                    >
                </p>
            </div>
            <button type="submit" hidden />
        </form>

        <template #footer>
            <XButton
                severity="secondary"
                scheme="ghost"
                :disabled="form.processing"
                @click="open = false"
            >
                Cancel
            </XButton>
            <XButton
                :loading="form.processing"
                :disabled="!target"
                @click="submit"
            >
                <ArrowLeftRight class="size-4" />
                Move to {{ target?.name ?? 'the team' }}
            </XButton>
        </template>
    </XDialog>
</template>
