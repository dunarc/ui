<script setup lang="ts">
import { Crown, MoreHorizontal, UserMinus } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { XRadioCards } from '@/components/x/radio-cards';
import { XUserSelect } from '@/components/x/user-select';
import {
    destroy as removeMember,
    store as addMember,
} from '@/routes/projects/members';
import {
    owner as changeOwner,
    visibility as changeVisibility,
} from '@/routes/projects';
import {
    destroy as declineRequest,
    update as acceptRequest,
} from '@/routes/projects/requests';
import type { ProjectMembers, ProjectPerson } from '@/types/projects';
import { lastSeen } from '@/components/settings/sections/time';

/* A project's Members tab: who asked to join, who is on it, who can see it, and who always can. */
const props = defineProps<{ project: string; members: ProjectMembers }>();

const visit = {
    preserveScroll: true,
    preserveState: true,
};
const adding = ref<number | null>(null);

const others = computed(() =>
    props.members.team
        .filter(
            (person) => !props.members.people.some((on) => on.id === person.id),
        )
        .map((person) => ({
            value: person.id,
            label: person.name,
            description: person.jobTitle ?? person.email,
            image: person.avatar ?? undefined,
        })),
);

const add = computed({
    get: () => adding.value,
    set: (value) => {
        if (typeof value === 'number') {
            router.post(
                addMember({ project: props.project }).url,
                { user_id: value },
                {
                    ...visit,
                    onFinish: () => (adding.value = null),
                },
            );
        }
    },
});

const visibility = computed({
    get: () => props.members.visibility,
    set: (value: string) =>
        router.patch(
            changeVisibility({ project: props.project }).url,
            { visibility: value },
            visit,
        ),
});
const visibilities = computed(() => [
    {
        value: 'team',
        label: 'Everyone in the team',
        description: `All ${props.members.teamSize} members can open it`,
    },
    {
        value: 'members',
        label: 'Only its members',
        description: 'Owners and admins always can',
    },
]);

const meta = (person: ProjectPerson) =>
    [person.jobTitle, person.role].filter(Boolean).join(' · ');

function asked(at: string | null): string {
    return at ? `asked ${lastSeen(at).replace('active now', 'just now')}` : '';
}

function makeOwner(person: ProjectPerson): void {
    router.patch(
        changeOwner({ project: props.project }).url,
        { user_id: person.id },
        visit,
    );
}

function takeOff(person: ProjectPerson): void {
    router.delete(
        removeMember({
            project: props.project,
            member: person.id,
        }).url,
        visit,
    );
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-4.5">
        <div class="flex min-w-0 flex-[2_1_35rem] flex-col gap-4">
            <section
                v-if="members.requests.length"
                class="flex flex-col gap-3 rounded-card border border-card-border bg-card p-5"
                aria-labelledby="asked-title"
            >
                <div class="flex items-center gap-2">
                    <h2 id="asked-title" class="text-[0.9375rem] font-semibold">
                        Asked to join
                    </h2>
                    <span
                        class="font-mono text-[0.8125rem] text-muted-foreground"
                        >{{ members.requests.length }}</span
                    >
                </div>
                <div
                    v-for="request in members.requests"
                    :key="request.id"
                    class="flex flex-wrap items-start gap-3 rounded-xl bg-muted/50 p-3.5"
                >
                    <XAvatar
                        decorative
                        :name="request.person.name"
                        :src="request.person.avatar"
                    />
                    <div class="flex min-w-48 flex-1 flex-col gap-1">
                        <span class="text-sm"
                            ><b class="font-medium">{{
                                request.person.name
                            }}</b>
                            <span class="text-muted-foreground">
                                {{ asked(request.at) }}</span
                            ></span
                        >
                        <span
                            v-if="request.note"
                            class="text-sm text-muted-foreground"
                            >{{ request.note }}</span
                        >
                    </div>
                    <div class="flex gap-2">
                        <XButton
                            size="sm"
                            severity="neutral"
                            scheme="outline"
                            @click="
                                router.delete(
                                    declineRequest({
                                        project,
                                        access: request.id,
                                    }).url,
                                    visit,
                                )
                            "
                        >
                            Decline
                        </XButton>
                        <XButton
                            size="sm"
                            @click="
                                router.post(
                                    acceptRequest({
                                        project,
                                        access: request.id,
                                    }).url,
                                    {},
                                    visit,
                                )
                            "
                        >
                            Add to project
                        </XButton>
                    </div>
                </div>
            </section>

            <section
                class="flex flex-col gap-3 rounded-card border border-card-border bg-card p-5"
                aria-labelledby="people-on-title"
            >
                <div class="flex items-center gap-2">
                    <h2
                        id="people-on-title"
                        class="text-[0.9375rem] font-semibold"
                    >
                        People on this project
                    </h2>
                    <span
                        class="font-mono text-[0.8125rem] text-muted-foreground"
                        >{{ members.people.length }}</span
                    >
                </div>
                <XUserSelect
                    v-if="members.canManage && others.length"
                    v-model="add"
                    aria-label="Add someone"
                    :placeholder="`Add someone from ${members.teamName}`"
                    :options="others"
                />
                <ul class="flex flex-col">
                    <li
                        v-for="person in members.people"
                        :key="person.id"
                        class="flex items-center gap-3 border-t border-border py-3 first:border-t-0"
                    >
                        <XAvatar
                            decorative
                            :name="person.name"
                            :src="person.avatar"
                        />
                        <span class="flex min-w-0 flex-1 flex-col">
                            <span class="truncate text-sm font-medium">{{
                                person.name
                            }}</span>
                            <span
                                class="truncate text-[0.8125rem] text-muted-foreground"
                                >{{ meta(person) }}</span
                            >
                        </span>
                        <XBadge v-if="person.owner" tone="info"
                            >Project owner</XBadge
                        >
                        <XDropdownMenu
                            v-if="
                                !person.owner &&
                                (members.canOwn || members.canManage)
                            "
                            align="end"
                        >
                            <template #trigger>
                                <XButton
                                    icon
                                    size="sm"
                                    severity="neutral"
                                    scheme="ghost"
                                    :aria-label="`Actions for ${person.name}`"
                                >
                                    <MoreHorizontal class="size-4" />
                                </XButton>
                            </template>
                            <XDropdownMenuItem
                                v-if="members.canOwn"
                                :icon="Crown"
                                @select="makeOwner(person)"
                            >
                                Make project owner
                            </XDropdownMenuItem>
                            <XDropdownMenuItem
                                v-if="members.canManage"
                                :icon="UserMinus"
                                danger
                                @select="takeOff(person)"
                            >
                                Take off the project
                            </XDropdownMenuItem>
                        </XDropdownMenu>
                    </li>
                </ul>
            </section>
        </div>

        <aside class="flex min-w-0 flex-[1_1_18rem] flex-col gap-4">
            <section
                class="flex flex-col gap-3 rounded-card border border-card-border bg-card p-4"
                aria-labelledby="who-title"
            >
                <h2
                    id="who-title"
                    class="text-[0.8125rem] font-medium text-muted-foreground"
                >
                    Who can see it
                </h2>
                <XRadioCards
                    v-if="members.canManage"
                    v-model="visibility"
                    aria-labelledby="who-title"
                    :options="visibilities"
                    :columns="1"
                />
                <p v-else class="text-sm">
                    {{
                        visibilities.find(
                            (option) => option.value === visibility,
                        )?.label
                    }}
                </p>
                <p class="text-[0.8125rem] text-muted-foreground">
                    Others who open its link can ask to join. The project owner
                    decides.
                </p>
            </section>
            <section
                class="flex flex-col gap-3 rounded-card border border-card-border bg-card p-4"
                aria-labelledby="always-title"
            >
                <h2
                    id="always-title"
                    class="text-[0.8125rem] font-medium text-muted-foreground"
                >
                    Can always open it
                </h2>
                <ul class="flex flex-col gap-2.5">
                    <li
                        v-for="runner in members.runners"
                        :key="runner.name"
                        class="flex items-center gap-2.5 text-sm"
                    >
                        <XAvatar
                            decorative
                            size="xs"
                            :name="runner.name"
                            :src="runner.avatar"
                        />
                        <span class="min-w-0 flex-1 truncate">{{
                            runner.name
                        }}</span>
                        <span class="text-[0.8125rem] text-muted-foreground">{{
                            runner.role
                        }}</span>
                    </li>
                </ul>
            </section>
        </aside>
    </div>
</template>
