<script setup lang="ts">
import { ChevronDown, Mail, MoreHorizontal } from '@dunarc/icons';
import { router, useForm } from '@inertiajs/vue3';
// @kit billing
import { usePage } from '@inertiajs/vue3';
import { XAlert } from '@/components/x/alert';
import { XLink } from '@/components/x/link';
import { plans } from '@/routes/billing';
import type { SharedProps } from '@/types';
// @end
import { computed, ref } from 'vue';
import RemoveMemberDialog from '@/components/teams/RemoveMemberDialog.vue';
import TransferOwnershipDialog from '@/components/teams/TransferOwnershipDialog.vue';
import { XAutocomplete } from '@/components/x/autocomplete';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import {
    XDropdownMenu,
    XDropdownMenuItem,
    XDropdownMenuRadio,
    XDropdownMenuSeparator,
} from '@/components/x/dropdown-menu';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { XSimpleTable } from '@/components/x/simple-table';
import { update as updateMember } from '@/routes/settings/members';
import {
    destroy as cancelInvite,
    resend as resendInvite,
    store as sendInvites,
} from '@/routes/settings/invitations';
import type { TeamGeneral, TeamMember, TeamMembers, TeamRole } from '@/types';
import { lastSeen, shortDate } from './time';

/*
 * Settings › Members: invite people by email, change roles, remove people, and the invites not yet taken.
 * Members see who is in the team; owners and admins change it.
 */
const props = defineProps<{ team: TeamGeneral; members: TeamMembers }>();

const runs = computed(
    () => props.team.role === 'owner' || props.team.role === 'admin',
);
const owns = computed(() => props.team.role === 'owner');
// @kit billing

/* A warning under the invite box once two seats or fewer are left. Invites still open take a seat. */
const page = usePage<SharedProps>();
const seatsNote = computed(() => {
    const seats = page.props.team?.current.seats;
    const plan = page.props.team?.current.plan;

    if (!seats || seats.left > 2) {
        return null;
    }

    const unit = seats.perSeat ? 'seat' : 'place';

    if (seats.left === 0) {
        return seats.perSeat
            ? `No seats left on ${plan}. Add seats to invite more people.`
            : `${plan} has room for ${seats.limit} members. Move to a bigger plan to invite more people.`;
    }

    return `${seats.left} ${seats.left === 1 ? unit : `${unit}s`} left on ${plan}.`;
});
// @end

/* Invite people. */
const invite = useForm<{ emails: string[]; role: Exclude<TeamRole, 'owner'> }>({
    emails: [],
    role: 'member',
});
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const roleLabel = computed(
    () =>
        props.members.roles.find((role) => role.value === invite.role)?.label ??
        'Member',
);
const inviteError = computed(() => {
    const key = Object.keys(invite.errors).find((field) =>
        field.startsWith('emails'),
    );

    return key ? invite.errors[key as 'emails'] : undefined;
});

function send(): void {
    if (!invite.emails.length || !invite.emails.every(isEmail)) {
        invite.setError(
            'emails',
            invite.emails.length
                ? 'Fix the addresses in red first.'
                : 'Add an email address.',
        );

        return;
    }

    invite.post(sendInvites().url, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => invite.reset('emails'),
    });
}

/* The people. */
const explaining = ref(false);
const removing = ref<TeamMember | null>(null);
const removeOpen = ref(false);
const transferring = ref(false);

const actionsColumn = {
    key: 'actions',
    label: 'Actions',
    class: 'w-12 [&]:text-[0px]',
};

const columns = computed(() => [
    { key: 'person', label: 'Person' },
    { key: 'role', label: 'Role' },
    { key: 'lastActive', label: 'Last active' },
    ...(runs.value ? [actionsColumn] : []),
]);

const yes = '✓';
const rights = [
    {
        what: 'Open projects the team can see',
        owner: yes,
        admin: yes,
        member: yes,
    },
    {
        what: 'Open projects for their members only',
        owner: yes,
        admin: yes,
        member: 'If on them',
    },
    {
        what: 'Make projects',
        owner: yes,
        admin: yes,
        member: yes,
    },
    {
        what: 'Edit a project',
        owner: yes,
        admin: yes,
        member: 'If on it',
    },
    {
        what: 'Delete or move a project',
        owner: yes,
        admin: yes,
        member: 'If they own it',
    },
    {
        what: 'Invite people and change roles',
        owner: yes,
        admin: yes,
        member: '–',
    },
    {
        what: "Change the team's name, logo and address",
        owner: yes,
        admin: yes,
        member: '–',
    },
    {
        what: 'Transfer ownership or delete the team',
        owner: yes,
        admin: '–',
        member: '–',
    },
];
const rightsColumns = [
    {
        key: 'what',
        label: 'Can',
    },
    {
        key: 'owner',
        label: 'Owner',
        align: 'center' as const,
    },
    {
        key: 'admin',
        label: 'Admin',
        align: 'center' as const,
    },
    {
        key: 'member',
        label: 'Member',
        align: 'center' as const,
    },
];

const online = (member: TeamMember) =>
    member.lastActive !== null &&
    Date.now() - new Date(member.lastActive).getTime() < 5 * 60_000;

function seen(member: TeamMember): string {
    if (!member.lastActive) {
        return '—';
    }

    const text = lastSeen(member.lastActive);

    return text === 'active now'
        ? 'Now'
        : text.charAt(0).toUpperCase() + text.slice(1);
}

const canChange = (member: TeamMember) => runs.value && member.role !== 'owner';

function changeRole(member: TeamMember, role?: TeamRole): void {
    if (role && role !== member.role) {
        router.patch(
            updateMember({ member: member.id }).url,
            { role },
            {
                preserveScroll: true,
                preserveState: true,
            },
        );
    }
}

function remove(member: TeamMember): void {
    removing.value = member;
    removeOpen.value = true;
}

/* Invites not yet taken. */
function inviteMeta(invitation: TeamMembers['invitations'][number]): string {
    const parts = [invitation.role];

    if (invitation.by) {
        parts.push(`invited by ${invitation.by}`);
    }

    if (invitation.expired) {
        parts.push(`expired ${shortDate(invitation.expires)}`);
    } else {
        const days = Math.max(
            1,
            Math.ceil(
                (new Date(invitation.expires).getTime() - Date.now()) /
                    86_400_000,
            ),
        );
        parts.push(`expires in ${days} ${days === 1 ? 'day' : 'days'}`);
    }

    return parts.join(' · ');
}

const visit = {
    preserveScroll: true,
    preserveState: true,
};
</script>

<template>
    <XSettingsSection
        v-if="runs"
        title="Invite people"
        :description="`They get an email with a link that works for ${members.inviteDays} days.`"
    >
        <form class="flex flex-wrap items-start gap-2" @submit.prevent="send">
            <div class="min-w-60 flex-1">
                <XAutocomplete
                    v-model="invite.emails"
                    multiple
                    aria-label="Email addresses"
                    placeholder="name@example.com, another@example.com"
                    :check="isEmail"
                    :error="inviteError"
                />
            </div>
            <XDropdownMenu align="end" class="w-80">
                <template #trigger>
                    <XButton severity="neutral" scheme="outline">
                        {{ roleLabel }}
                        <ChevronDown class="size-4 text-muted-foreground" />
                    </XButton>
                </template>
                <XDropdownMenuRadio
                    v-model="invite.role"
                    label="Role for the people invited"
                    :options="members.roles"
                />
            </XDropdownMenu>
            <XButton type="submit" :loading="invite.processing">
                Send invites
            </XButton>
        </form>
        <!-- @kit billing -->
        <XAlert v-if="seatsNote" tone="warning">
            {{ seatsNote }}
            <XLink
                :href="plans().url"
                class="font-medium underline underline-offset-2"
                >{{
                    page.props.team?.current.seats?.perSeat
                        ? 'Add seats'
                        : 'See plans'
                }}</XLink
            >
        </XAlert>
        <!-- @end -->
    </XSettingsSection>

    <XSettingsSection>
        <div class="flex items-center gap-2.5">
            <span class="text-[0.9375rem] font-semibold">Members</span>
            <span class="font-mono text-[0.8125rem] text-muted-foreground">{{
                members.members.length
            }}</span>
            <XButton
                severity="primary"
                scheme="link"
                class="ms-auto"
                :aria-expanded="explaining"
                @click="explaining = !explaining"
            >
                {{
                    explaining
                        ? 'Hide what each role can do'
                        : 'What can each role do?'
                }}
            </XButton>
        </div>

        <XSimpleTable
            v-if="explaining"
            label="What each role can do"
            :columns="rightsColumns"
            :rows="rights"
            row-key="what"
            class="rounded-xl border border-border bg-muted/40"
        />

        <XSimpleTable
            label="Members"
            :columns="columns"
            :rows="members.members"
            row-key="id"
            class="rounded-xl border border-border"
        >
            <template #cell-person="{ row }">
                <span class="flex items-center gap-3">
                    <span class="relative shrink-0">
                        <XAvatar
                            decorative
                            size="sm"
                            :name="row.name"
                            :src="row.avatar"
                        />
                        <span
                            v-if="online(row)"
                            class="absolute -end-0.5 -bottom-0.5 size-2.75 rounded-full bg-success ring-2 ring-card"
                            aria-hidden="true"
                        />
                    </span>
                    <span class="flex min-w-0 flex-col">
                        <span class="truncate font-medium"
                            >{{ row.name }}{{ row.you ? ' (you)' : '' }}</span
                        >
                        <span
                            class="truncate text-[0.8125rem] text-muted-foreground"
                            >{{ row.email }}</span
                        >
                    </span>
                </span>
            </template>
            <template #cell-role="{ row }">
                <XDropdownMenu v-if="canChange(row)" align="start" class="w-80">
                    <template #trigger>
                        <XButton
                            size="sm"
                            severity="neutral"
                            scheme="outline"
                            class="w-max"
                            :aria-label="`Role for ${row.name}, ${row.roleLabel}`"
                        >
                            {{ row.roleLabel }}
                            <ChevronDown
                                class="size-3.5 text-muted-foreground"
                            />
                        </XButton>
                    </template>
                    <XDropdownMenuRadio
                        :model-value="row.role"
                        :label="`Role for ${row.name}`"
                        :options="members.roles"
                        @update:model-value="changeRole(row, $event)"
                    />
                    <template v-if="!row.you">
                        <XDropdownMenuSeparator />
                        <XDropdownMenuItem danger @select="remove(row)">
                            Remove from team…
                        </XDropdownMenuItem>
                    </template>
                </XDropdownMenu>
                <span v-else class="text-sm">{{ row.roleLabel }}</span>
            </template>
            <template #cell-lastActive="{ row }">
                <span class="text-muted-foreground">{{ seen(row) }}</span>
            </template>
            <template #cell-actions="{ row }">
                <XDropdownMenu
                    v-if="
                        (owns && row.you && members.members.length > 1) ||
                        (canChange(row) && !row.you)
                    "
                    align="end"
                >
                    <template #trigger>
                        <XButton
                            icon
                            size="sm"
                            severity="neutral"
                            scheme="ghost"
                            :aria-label="`Actions for ${row.name}`"
                        >
                            <MoreHorizontal class="size-4" />
                        </XButton>
                    </template>
                    <XDropdownMenuItem
                        v-if="row.you"
                        @select="transferring = true"
                    >
                        Transfer ownership…
                    </XDropdownMenuItem>
                    <XDropdownMenuItem v-else danger @select="remove(row)">
                        Remove from team…
                    </XDropdownMenuItem>
                </XDropdownMenu>
            </template>
        </XSimpleTable>
    </XSettingsSection>

    <XSettingsSection v-if="runs && members.invitations.length">
        <div class="flex items-center gap-2.5">
            <span class="text-[0.9375rem] font-semibold">Waiting to join</span>
            <span class="font-mono text-[0.8125rem] text-muted-foreground">{{
                members.invitations.length
            }}</span>
        </div>
        <div class="rounded-xl border border-border">
            <div
                v-for="invitation in members.invitations"
                :key="invitation.id"
                class="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-border px-4 py-3 first:border-t-0"
            >
                <span
                    class="grid size-9 shrink-0 place-items-center rounded-full border border-dashed border-border-strong text-muted-foreground"
                    aria-hidden="true"
                >
                    <Mail class="size-4" />
                </span>
                <span class="flex min-w-40 flex-1 flex-col">
                    <span class="truncate text-sm font-medium">{{
                        invitation.email
                    }}</span>
                    <span class="text-[0.8125rem] text-muted-foreground">{{
                        inviteMeta(invitation)
                    }}</span>
                </span>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="outline"
                    @click="
                        router.post(
                            resendInvite({ invitation: invitation.id }).url,
                            {},
                            visit,
                        )
                    "
                >
                    Resend
                </XButton>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="ghost"
                    @click="
                        router.delete(
                            cancelInvite({ invitation: invitation.id }).url,
                            visit,
                        )
                    "
                >
                    Cancel invite
                </XButton>
            </div>
        </div>
    </XSettingsSection>

    <RemoveMemberDialog
        v-model:open="removeOpen"
        :member="removing"
        :members="members.members"
        :team="team.name"
    />
    <TransferOwnershipDialog
        v-if="owns"
        v-model:open="transferring"
        :team="team"
        :members="members.members"
    />
</template>
