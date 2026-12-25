<script setup lang="ts">
import {
    Ban,
    KeyRound,
    Mail,
    MoreHorizontal,
    Shield,
    ShieldCheck,
    ShieldOff,
    LogIn,
    Trash,
} from '@dunarc/icons';
import { Head, setLayoutProps } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
// @kit billing
import { useTemplateRef } from 'vue';
// @end
import { z } from 'zod';
// @kit billing
import BillingPanel from '@/components/admin/BillingPanel.vue';
// @end
import SignInAsDialog from '@/components/admin/SignInAsDialog.vue';
import ReasonDialog from '@/components/admin/ReasonDialog.vue';
import { useAdminAction } from '@/components/admin/useAdminAction';
import { lastSeen, longDate } from '@/components/settings/sections/time';
import { XAlert } from '@/components/x/alert';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { useXForm } from '@/components/x/form';
import { XLink } from '@/components/x/link';
// @kit teams
import { XSimpleTable } from '@/components/x/simple-table';
// @end
import { XTextarea } from '@/components/x/textarea';
import { timeAgo } from '@/components/x/notifications';
import { audit } from '@/routes/admin';
import { destroy, index as users, passwordReset } from '@/routes/admin/users';
import {
    destroy as removeAdmin,
    store as makeAdmin,
} from '@/routes/admin/users/admin';
import { store as addNote } from '@/routes/admin/users/notes';
import {
    destroy as liftSuspension,
    store as suspend,
} from '@/routes/admin/users/suspension';
import { destroy as turnOffTwoFactor } from '@/routes/admin/users/two-factor';
import type { AdminUserPage } from '@/types/admin';

/* One person in the owner admin: who they are, their teams, what happened, the admins' notes, and Lock or remove. */
const props = defineProps<AdminUserPage>();

setLayoutProps({
    title: props.user.name,
    trail: [{ title: 'Users', href: users().url }],
});

const act = useAdminAction();
const first = computed(() => props.user.name.split(' ')[0] ?? props.user.name);

const details = computed(() => {
    const lines = [
        { label: 'User ID', value: String(props.user.id), mono: true },
        { label: 'Phone', value: props.user.phone ?? '—', mono: true },
        { label: 'Time zone', value: props.user.timezone ?? '—', mono: false },
        {
            label: 'Signs in with',
            value: props.user.ways.join(', ') || '—',
            mono: false,
        },
    ];

    if (props.user.devices !== null) {
        lines.push({
            label: 'Devices',
            value: `${props.user.devices} signed in`,
            mono: false,
        });
    }

    return lines;
});

// @kit teams
const teamColumns = [
    { key: 'name', label: 'Team' },
    { key: 'role', label: 'Role' },
    // @kit billing
    { key: 'plan', label: 'Plan' },
    { key: 'monthly', label: 'Team pays', align: 'end' as const },
    // @end
];
// @end

const signingIn = ref(false);
// @kit billing
const billingPanel = useTemplateRef('billingPanel');
// @end

/* Suspend, turn off two-factor and delete ask why first. */
type Asking = 'suspend' | 'two-factor' | 'delete';
const asking = ref<Asking | null>(null);
const askingOpen = computed({
    get: () => asking.value !== null,
    set: (open) => !open && (asking.value = null),
});

const dialog = computed(() => {
    const name = props.user.name;

    if (asking.value === 'suspend') {
        return {
            title: `Suspend ${name}?`,
            icon: Ban,
            outcomes: [
                `${first.value} is signed out everywhere and can't sign in.`,
                'Nothing is deleted. Lift the suspension any time.',
            ],
            action: suspend({ user: props.user.id }),
            button: 'Suspend',
            placeholder: 'Such as: payment dispute, waiting on the bank',
        };
    }

    if (asking.value === 'two-factor') {
        return {
            title: `Turn off two-factor for ${name}?`,
            icon: ShieldOff,
            outcomes: [
                'Signing in needs only their password until they turn it on again.',
                `${first.value} gets an email saying so.`,
            ],
            action: turnOffTwoFactor({ user: props.user.id }),
            button: 'Turn off two-factor',
            placeholder: 'Such as: lost their phone, checked ID on a call',
        };
    }

    return {
        title: `Delete ${name}'s account?`,
        icon: Trash,
        outcomes: [
            'Their profile, photo and settings go straight away, and every device is signed out.',
            // @kit billing
            'A plan they alone pay for is cancelled first, so nothing is charged again. Nothing is refunded.',
            // @end
            `They get one email at ${props.user.email} saying it is done.`,
        ],
        action: destroy({ user: props.user.id }),
        button: 'Delete account',
        placeholder: 'Such as: asked us to, ticket 1042',
    };
});

const note = useXForm(z.object({ body: z.string() }), { body: '' });

function saveNote(): void {
    if (!note.body.trim()) {
        note.setError('body', 'Write the note first.');

        return;
    }

    note.submit(addNote({ user: props.user.id }), {
        preserveScroll: true,
        onSuccess: () => note.reset(),
    });
}
</script>

<template>
    <Head :title="user.name" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-5 md:px-2 md:py-4">
        <XAlert
            v-if="suspension"
            tone="danger"
            :title="`Suspended${suspension.since ? ` since ${longDate(suspension.since)}` : ''}${suspension.by ? ` by ${suspension.by}` : ''}`"
        >
            “{{ suspension.reason }}”
            <template #actions>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="outline"
                    @click="act(liftSuspension({ user: user.id }))"
                >
                    Lift the suspension
                </XButton>
            </template>
        </XAlert>

        <header class="flex flex-wrap items-center gap-4">
            <XAvatar
                :name="user.name"
                :src="user.avatar"
                size="xl"
                colorful
                decorative
            />
            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                <h1
                    class="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]"
                >
                    {{ user.name }}
                </h1>
                <p
                    class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
                >
                    <span>{{ user.email }}</span>
                    <XBadge :tone="user.verified ? 'success' : 'warning'">{{
                        user.verified ? 'Email confirmed' : 'Not confirmed'
                    }}</XBadge>
                    <XBadge :tone="user.twoFactor ? 'success' : 'neutral'">{{
                        user.twoFactor ? 'Two-factor on' : 'Two-factor off'
                    }}</XBadge>
                    <XBadge v-if="adminRole.is" tone="primary">{{
                        adminRole.owner ? 'App owner' : 'App admin'
                    }}</XBadge>
                    <span v-if="user.joined"
                        >· Joined {{ longDate(user.joined) }}</span
                    >
                    <span v-if="user.seen"
                        >· Last seen {{ lastSeen(user.seen) }}</span
                    >
                </p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <XButton as-child severity="neutral" scheme="outline">
                    <a :href="`mailto:${user.email}`">
                        <Mail class="size-4" />
                        Email {{ first }}
                    </a>
                </XButton>
                <XButton v-if="canSignInAs" @click="signingIn = true">
                    <LogIn class="size-4" />
                    Sign in as
                </XButton>
                <XDropdownMenu align="end">
                    <template #trigger>
                        <XButton
                            icon
                            severity="neutral"
                            scheme="outline"
                            :aria-label="`More for ${user.name}`"
                        >
                            <MoreHorizontal class="size-4" />
                        </XButton>
                    </template>
                    <XDropdownMenuItem
                        :icon="KeyRound"
                        @select="act(passwordReset({ user: user.id }))"
                    >
                        Send a password reset link
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-if="user.twoFactor"
                        :icon="Shield"
                        @select="asking = 'two-factor'"
                    >
                        Turn off two-factor
                    </XDropdownMenuItem>
                    <template v-if="adminRole.canChange">
                        <XDropdownMenuItem
                            v-if="adminRole.is"
                            :icon="ShieldOff"
                            @select="act(removeAdmin({ user: user.id }))"
                        >
                            Remove as an admin
                        </XDropdownMenuItem>
                        <XDropdownMenuItem
                            v-else-if="!suspension"
                            :icon="ShieldCheck"
                            @select="act(makeAdmin({ user: user.id }))"
                        >
                            Make an admin
                        </XDropdownMenuItem>
                    </template>
                </XDropdownMenu>
            </div>
        </header>

        <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div class="flex min-w-0 flex-col gap-5">
                <!-- @kit teams -->
                <XCard title="Teams" flush>
                    <XSimpleTable
                        label="Their teams"
                        :columns="teamColumns"
                        :rows="teams"
                        empty-text="Not in any team."
                    >
                        <template #cell-name="{ row }">
                            <XLink
                                :href="row.url"
                                class="font-medium hover:underline"
                                >{{ row.name }}</XLink
                            >
                        </template>
                        <!-- @kit billing -->
                        <template #cell-plan="{ row }">
                            {{ row.plan
                            }}<span
                                v-if="row.period"
                                class="text-muted-foreground"
                            >
                                · {{ row.period }}</span
                            >
                        </template>
                        <template #cell-monthly="{ row }">
                            <span class="font-mono">{{
                                row.monthly ? `${row.monthly} / mo` : '—'
                            }}</span>
                        </template>
                        <!-- @end -->
                    </XSimpleTable>
                </XCard>

                <!-- @end -->
                <!-- @kit billing -->
                <XCard v-if="billing" title="Plan and payments">
                    <template #actions>
                        <span class="flex items-center gap-2">
                            <XButton
                                v-if="billing.can.includes('cancel')"
                                size="sm"
                                severity="danger"
                                scheme="ghost"
                                @click="billingPanel?.cancel()"
                            >
                                Cancel plan…
                            </XButton>
                        </span>
                    </template>
                    <BillingPanel
                        ref="billingPanel"
                        :billing="billing"
                        :name="user.name"
                    />
                </XCard>

                <!-- @end -->
                <XCard title="What happened">
                    <template #actions>
                        <XLink
                            :href="audit({ query: { user: user.id } }).url"
                            class="text-sm font-medium text-primary-ink hover:underline"
                            >Full audit log</XLink
                        >
                    </template>
                    <ol class="flex flex-col">
                        <li
                            v-for="(event, index) in history"
                            :key="`${event.at}-${index}`"
                            class="relative flex gap-3 pb-4 last:pb-0"
                        >
                            <span
                                :class="[
                                    'mt-1.5 size-2.5 shrink-0 rounded-full',
                                    event.kind === 'admin'
                                        ? 'bg-primary'
                                        : 'bg-border-strong',
                                ]"
                                aria-hidden="true"
                            />
                            <span class="flex min-w-0 flex-col gap-0.5">
                                <span class="text-sm">{{ event.text }}</span>
                                <span
                                    class="text-[0.78125rem] text-muted-foreground"
                                    >{{ timeAgo(event.at)
                                    }}<template v-if="event.meta">
                                        · “{{ event.meta }}”</template
                                    ></span
                                >
                            </span>
                        </li>
                    </ol>
                </XCard>
            </div>

            <div class="flex min-w-0 flex-col gap-5">
                <XCard title="Details">
                    <dl class="flex flex-col gap-3 text-sm">
                        <div
                            v-for="line in details"
                            :key="line.label"
                            class="flex justify-between gap-4"
                        >
                            <dt class="text-muted-foreground">
                                {{ line.label }}
                            </dt>
                            <dd
                                :class="[
                                    'text-right',
                                    line.mono && 'font-mono',
                                ]"
                            >
                                {{ line.value }}
                            </dd>
                        </div>
                    </dl>
                </XCard>

                <XCard title="Notes" description="Only admins see these">
                    <ul v-if="notes.length" class="mb-4 flex flex-col gap-3">
                        <li
                            v-for="item in notes"
                            :key="item.id"
                            class="rounded-xl bg-muted/50 px-3.5 py-3 text-sm"
                        >
                            <p class="whitespace-pre-line">{{ item.body }}</p>
                            <p
                                class="mt-1.5 text-[0.78125rem] text-muted-foreground"
                            >
                                {{ item.by ?? 'A former admin' }} ·
                                {{ longDate(item.at) }}
                            </p>
                        </li>
                    </ul>
                    <form
                        class="flex flex-col gap-2.5"
                        novalidate
                        @submit.prevent="saveNote"
                    >
                        <XTextarea
                            v-model="note.body"
                            label="Add a note"
                            :rows="2"
                            autosize
                            :error="note.errors.body"
                        />
                        <XButton
                            type="submit"
                            size="sm"
                            severity="neutral"
                            scheme="outline"
                            class="self-end"
                            :loading="note.processing"
                        >
                            Add a note
                        </XButton>
                    </form>
                </XCard>

                <XCard title="Lock or remove">
                    <div class="flex flex-col gap-4 text-sm">
                        <div
                            v-if="canSuspend && !suspension"
                            class="flex items-center gap-4"
                        >
                            <p class="flex-1">
                                <span class="font-medium">Suspend</span><br />
                                <span class="text-muted-foreground"
                                    >Signs {{ first }} out everywhere. Nothing
                                    is deleted.</span
                                >
                            </p>
                            <XButton
                                size="sm"
                                severity="neutral"
                                scheme="outline"
                                @click="asking = 'suspend'"
                            >
                                Suspend
                            </XButton>
                        </div>
                        <div class="flex items-center gap-4">
                            <p class="flex-1">
                                <span class="font-medium">Delete account</span
                                ><br />
                                <span class="text-muted-foreground">{{
                                    deleteBlocked ??
                                    'Removes their profile and signs them out. Teams with others in them stay.'
                                }}</span>
                            </p>
                            <XButton
                                size="sm"
                                severity="danger"
                                scheme="outline"
                                :disabled="deleteBlocked !== null"
                                @click="asking = 'delete'"
                            >
                                Delete…
                            </XButton>
                        </div>
                    </div>
                </XCard>
            </div>
        </div>
    </div>

    <SignInAsDialog v-model:open="signingIn" :user="user" />

    <ReasonDialog
        v-model:open="askingOpen"
        :title="dialog.title"
        :icon="dialog.icon"
        :outcomes="dialog.outcomes"
        :action="dialog.action"
        :button="dialog.button"
        :placeholder="dialog.placeholder"
    />
</template>
