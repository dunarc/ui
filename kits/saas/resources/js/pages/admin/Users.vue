<script setup lang="ts">
import {
    Ban,
    Download,
    KeyRound,
    Shield,
    ShieldOff,
    Trash,
    LogIn,
} from '@dunarc/icons';
import { Head, router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import SignInAsDialog from '@/components/admin/SignInAsDialog.vue';
import ReasonDialog from '@/components/admin/ReasonDialog.vue';
import UserCell from '@/components/admin/UserCell.vue';
import { useAdminAction } from '@/components/admin/useAdminAction';
import { lastSeen, shortDate } from '@/components/settings/sections/time';
import { XButton } from '@/components/x/button';
import {
    XDropdownMenuItem,
    XDropdownMenuSeparator,
} from '@/components/x/dropdown-menu';
import { XSelectButton } from '@/components/x/select-button';
import { useXTable, XTable, XTableRowMenu } from '@/components/x/table';
import {
    destroy as destroyUser,
    exportMethod as exportUsers,
    index as usersPage,
    passwordReset,
} from '@/routes/admin/users';
import {
    destroy as liftSuspension,
    store as suspend,
} from '@/routes/admin/users/suspension';
import { destroy as turnOffTwoFactor } from '@/routes/admin/users/two-factor';
import type { AdminTable, AdminUserRow } from '@/types/admin';

/* Users in the owner admin: everyone with an account, with search, tabs, filters and what an admin can do to each. */
defineOptions({ layout: { title: 'Users' } });

const props = defineProps<{
    users: AdminTable<AdminUserRow>;
    counts: Record<'everyone' | 'unconfirmed' | 'suspended' | 'admins', number>;
    tab: 'everyone' | 'unconfirmed' | 'suspended' | 'admins';
    ways: { value: string; label: string }[];
    query: Record<string, string>;
}>();

const act = useAdminAction();

const tabs = computed(() => [
    { value: 'everyone', label: 'Everyone', count: props.counts.everyone },
    {
        value: 'unconfirmed',
        label: 'Not confirmed',
        count: props.counts.unconfirmed,
    },
    { value: 'suspended', label: 'Suspended', count: props.counts.suspended },
    { value: 'admins', label: 'Admins', count: props.counts.admins },
]);

const show = computed({
    get: () => props.tab,
    set: (value) => {
        const { page: _page, show: _show, ...rest } = props.query;

        router.get(
            usersPage().url,
            value === 'everyone' ? rest : { ...rest, show: value },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['users', 'tab', 'query'],
            },
        );
    },
});

const table = useXTable<AdminUserRow>({
    id: 'admin-users',
    columns: [
        { key: 'name', label: 'User', sortable: true, hideable: false },
        // @kit teams
        { key: 'teams', label: 'Teams' },
        // @end
        { key: 'ways', label: 'Signs in with', width: '10rem' },
        { key: 'twoFactor', label: 'Two-factor', width: '8rem' },
        { key: 'joined', label: 'Joined', width: '8rem', sortable: true },
        { key: 'seen', label: 'Last seen', width: '8rem' },
    ],
    search: { placeholder: 'Name or email' },
    filters: [
        {
            key: 'via',
            label: 'Signed up with',
            type: 'select',
            options: props.ways,
        },
        {
            key: 'two_factor',
            label: 'Two-factor',
            type: 'select',
            options: [
                { value: 'on', label: 'On' },
                { value: 'off', label: 'Off' },
            ],
        },
    ],
    sort: { key: 'joined', direction: 'desc' },
    rowHref: (user) => user.url,
    query: props.query,
    onQuery: (query, visit) =>
        router.get(
            usersPage().url,
            props.tab === 'everyone' ? query : { ...query, show: props.tab },
            {
                ...visit,
                only: ['users', 'query'],
            },
        ),
});

/** The CSV of the list as it is filtered now. */
const csv = computed(() => exportUsers({ query: props.query }).url);

/* Sign in as asks why and for how long. */
const signingIn = ref<AdminUserRow | null>(null);
const signingInOpen = ref(false);

function signInAs(user: AdminUserRow): void {
    signingIn.value = user;
    signingInOpen.value = true;
}

/* The actions that ask why first, for one person at a time. */
type Asking = { kind: 'suspend' | 'two-factor' | 'delete'; user: AdminUserRow };
const asking = ref<Asking | null>(null);
const askingOpen = computed({
    get: () => asking.value !== null,
    set: (open) => !open && (asking.value = null),
});

const dialog = computed(() => {
    const user = asking.value?.user;

    if (!asking.value || !user) {
        return null;
    }

    return {
        suspend: {
            title: `Suspend ${user.name}?`,
            icon: Ban,
            outcomes: [
                `${user.name} is signed out everywhere and can't sign in.`,
                'Nothing of theirs is deleted. Lift the suspension any time.',
            ],
            action: suspend({ user: user.id }),
            button: 'Suspend',
            placeholder: 'Such as: payment dispute, waiting on the bank',
        },
        'two-factor': {
            title: `Turn off two-factor for ${user.name}?`,
            icon: ShieldOff,
            outcomes: [
                'Signing in needs only their password until they turn it on again.',
                `${user.name} gets an email saying so.`,
            ],
            action: turnOffTwoFactor({ user: user.id }),
            button: 'Turn off two-factor',
            placeholder: 'Such as: lost their phone, checked ID on a call',
        },
        delete: {
            title: `Delete ${user.name}'s account?`,
            icon: Trash,
            outcomes: [
                'Their profile, photo and settings go straight away, and every device is signed out.',
                // @kit billing
                'A plan they alone pay for is cancelled first, so nothing is charged again. Nothing is refunded.',
                // @end
                `They get one email at ${user.email} saying it is done.`,
            ],
            action: destroyUser({ user: user.id }),
            button: 'Delete account',
            placeholder: 'Such as: asked us to, ticket 1042',
        },
    }[asking.value.kind];
});

function ask(kind: Asking['kind'], user: AdminUserRow): void {
    asking.value = { kind, user };
}
</script>

<template>
    <Head title="Users" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-5 md:px-2 md:py-4">
        <div class="flex flex-wrap items-end gap-4">
            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                <h1
                    class="text-[1.875rem] leading-tight font-semibold tracking-[-0.03em] md:text-[2rem]"
                >
                    Users
                </h1>
                <p class="text-sm text-muted-foreground">
                    {{ counts.everyone.toLocaleString() }}
                    {{ counts.everyone === 1 ? 'person has' : 'people have' }}
                    an account.
                    <template v-if="counts.unconfirmed">
                        {{ counts.unconfirmed.toLocaleString() }}
                        {{ counts.unconfirmed === 1 ? 'has' : 'have' }} not
                        confirmed their email yet.
                    </template>
                </p>
            </div>
            <XButton as-child severity="neutral" scheme="outline">
                <a :href="csv" download>
                    <Download class="size-4" />
                    Export CSV
                </a>
            </XButton>
        </div>

        <XSelectButton
            v-model="show"
            :options="tabs"
            size="sm"
            aria-label="Show"
        />

        <XTable
            :table
            :rows="users.data"
            :meta="users.meta"
            item-label="people"
            filter-chips
            empty-title="Nobody here"
            empty-description="No one matches this search and these filters."
        >
            <template #cell-name="{ row }">
                <UserCell :user="row" />
            </template>
            <template #cell-ways="{ row }">
                <span class="flex flex-wrap gap-1.5">
                    <span
                        v-for="way in row.ways"
                        :key="way"
                        class="inline-grid h-6 place-items-center rounded-md border border-border px-1.75 text-[0.71875rem] text-muted-foreground"
                        >{{ way }}</span
                    >
                </span>
            </template>
            <template #cell-twoFactor="{ row }">
                <span
                    :class="[
                        'inline-flex items-center gap-1.5 text-[0.8125rem]',
                        !row.twoFactor && 'text-muted-foreground',
                    ]"
                >
                    <span
                        :class="[
                            'size-1.75 rounded-full',
                            row.twoFactor ? 'bg-success' : 'bg-border-strong',
                        ]"
                        aria-hidden="true"
                    />
                    {{ row.twoFactor ? 'On' : 'Off' }}
                </span>
            </template>
            <template #cell-joined="{ row }">
                <span
                    class="font-mono text-[0.78125rem] text-muted-foreground"
                    >{{ row.joined ? shortDate(row.joined) : '—' }}</span
                >
            </template>
            <template #cell-seen="{ row }">
                <span
                    class="font-mono text-[0.78125rem] text-muted-foreground"
                    >{{ row.seen ? lastSeen(row.seen) : '—' }}</span
                >
            </template>
            <template #row-actions="{ row }">
                <XTableRowMenu :label="`Actions for ${row.name}`">
                    <XDropdownMenuItem :href="row.url">
                        Open profile
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-if="row.tag === null"
                        :icon="LogIn"
                        @select="signInAs(row)"
                    >
                        Sign in as…
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        :icon="KeyRound"
                        @select="act(passwordReset({ user: row.id }))"
                    >
                        Send a password reset link
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-if="row.twoFactor"
                        :icon="Shield"
                        @select="ask('two-factor', row)"
                    >
                        Turn off two-factor
                    </XDropdownMenuItem>
                    <XDropdownMenuSeparator v-if="row.tag !== 'admin'" />
                    <XDropdownMenuItem
                        v-if="row.tag === 'suspended'"
                        :icon="Ban"
                        @select="act(liftSuspension({ user: row.id }))"
                    >
                        Lift the suspension
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-else-if="row.tag !== 'admin'"
                        :icon="Ban"
                        danger
                        @select="ask('suspend', row)"
                    >
                        Suspend
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-if="row.tag !== 'admin'"
                        :icon="Trash"
                        danger
                        @select="ask('delete', row)"
                    >
                        Delete account…
                    </XDropdownMenuItem>
                </XTableRowMenu>
            </template>
        </XTable>
    </div>

    <SignInAsDialog v-model:open="signingInOpen" :user="signingIn" />

    <ReasonDialog
        v-if="dialog"
        v-model:open="askingOpen"
        :title="dialog.title"
        :icon="dialog.icon"
        :outcomes="dialog.outcomes"
        :action="dialog.action"
        :button="dialog.button"
        :placeholder="dialog.placeholder"
    />
</template>
