<script setup lang="ts">
import { CircleAlert, UserClock, UserX } from '@dunarc/icons';
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import { computed, type Component } from 'vue';
import { z } from 'zod';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import AuthNote from '@/components/auth/AuthNote.vue';
import { XAvatar, XAvatarGroup } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XLink } from '@/components/x/link';
import { XPassword } from '@/components/x/password';
import { login, logout, overview, register } from '@/routes';
import { accept, show } from '@/routes/invites';
import { store as signIn } from '@/routes/login';
import { request } from '@/routes/password';
import type { Invite } from '@/types';

/*
 * The page an invite's link opens. What it offers depends on who opens it: the person it was sent to,
 * signed in or not, with an account or not; someone else; or an invite that can no longer be taken.
 */
const props = defineProps<{
    state:
        | 'join'
        | 'other'
        | 'sign-in'
        | 'sign-up'
        | 'used'
        | 'expired'
        | 'cancelled'
        | 'unknown';
    token: string;
    invite: Invite | null;
    signedInAs: string | null;
    hasAccount: boolean;
}>();

const page = usePage();

const others = computed(() => {
    const count = (props.invite?.members ?? 1) - 1;

    return count === 1 ? '1 other' : `${count} others`;
});
const inviter = computed(() => props.invite?.inviter?.name ?? 'Someone');
const expiresIn = computed(() => {
    if (!props.invite) {
        return '';
    }

    const days = Math.max(
        1,
        Math.ceil(
            (new Date(props.invite.expires).getTime() - Date.now()) /
                86_400_000,
        ),
    );

    return `expires in ${days} ${days === 1 ? 'day' : 'days'}`;
});

/** The pages for an invite that can no longer be taken. */
const ended = computed<{
    icon: Component;
    title: string;
    text: string;
} | null>(() => {
    const team = props.invite?.team.name ?? 'the team';

    switch (props.state) {
        case 'expired':
            return {
                icon: UserClock,
                title: 'This invite has expired',
                text: `Invites work for a few days. Ask ${inviter.value} to send you a new one, and use the newest email.`,
            };
        case 'cancelled':
            return {
                icon: UserX,
                title: 'This invite was cancelled',
                text: 'Ask the team for a new one.',
            };
        case 'used':
            return {
                icon: UserClock,
                title: `You're already in ${team}`,
                text: 'This invite has been used.',
            };
        case 'unknown':
            return {
                icon: CircleAlert,
                title: 'This invite link does not work',
                text: 'It may have been sent again since, which makes the older link stop. Use the newest email, or ask the team for a new invite.',
            };
        default:
            return null;
    }
});

/* Signed in with the invited email. */
function join(): void {
    router.post(accept({ token: props.token }).url);
}

/* Signed in as someone else. */
function signOut(): void {
    router.post(
        logout().url,
        {},
        { onFinish: () => router.visit(show({ token: props.token }).url) },
    );
}

/* Has an account: sign in, and the invite is taken once they are in. */
const form = useXForm(
    z.object({ password: z.string().min(1, 'Enter your password.') }),
    {
        email: props.invite?.email ?? '',
        password: '',
        remember: true,
    },
);

const submit = () =>
    form.submit(signIn(), { onFinish: () => form.reset('password') });
</script>

<template>
    <Head :title="invite ? `Join ${invite.team.name}` : 'Team invite'" />

    <template v-if="ended">
        <AuthHeading :title="ended.title" :icon="ended.icon">
            {{ ended.text }}
        </AuthHeading>
        <XButton
            v-if="state === 'used' && invite && page.props.auth.user"
            as-child
            block
        >
            <Link :href="overview({ team: invite.team.slug }).url">
                Open {{ invite.team.name }}
            </Link>
        </XButton>
        <XButton v-else as-child block severity="neutral" scheme="outline">
            <Link :href="login().url">Go to sign in</Link>
        </XButton>
    </template>

    <template v-else-if="state === 'other' && invite">
        <AuthHeading title="This invite is for someone else" :icon="UserX">
            It was sent to
            <b class="font-mono font-medium text-foreground">{{
                invite.email
            }}</b
            >, but you are signed in as
            <b class="font-mono font-medium text-foreground">{{ signedInAs }}</b
            >.
        </AuthHeading>
        <div class="flex flex-col gap-2.5">
            <XButton block @click="signOut">Sign out and continue</XButton>
            <XButton as-child block severity="neutral" scheme="outline">
                <Link :href="overview().url">Stay signed in</Link>
            </XButton>
        </div>
        <AuthNote>
            Want to join with this account? Ask {{ inviter }} to invite
            {{ signedInAs }}.
        </AuthNote>
    </template>

    <template v-else-if="invite">
        <AuthHeading
            :title="
                state === 'sign-in'
                    ? `Sign in to join ${invite.team.name}`
                    : `Join ${invite.team.name}`
            "
        >
            <template #media>
                <span class="mb-2.5 flex items-end">
                    <XAvatar
                        decorative
                        shape="square"
                        size="lg"
                        :name="invite.team.name"
                        :src="invite.team.logo"
                        class="size-13"
                    />
                    <XAvatar
                        v-if="invite.inviter"
                        decorative
                        size="sm"
                        :name="invite.inviter.name"
                        :src="invite.inviter.avatar"
                        class="-ms-3 ring-3 ring-background"
                    />
                </span>
            </template>
            <template v-if="state === 'sign-in'">
                You already have an account. Sign in and you'll join as
                {{ invite.role === 'Admin' ? 'an' : 'a' }} {{ invite.role }}.
            </template>
            <template v-else>
                <b class="font-medium text-foreground">{{ inviter }}</b>
                invited you to work with {{ others }} as
                {{ invite.role === 'Admin' ? 'an' : 'a' }}
                <b class="font-medium text-foreground">{{ invite.role }}</b>.
            </template>
        </AuthHeading>

        <template v-if="state === 'join'">
            <div
                class="flex items-center gap-3 rounded-xl border border-border px-3.5 py-3"
            >
                <XAvatar
                    decorative
                    size="sm"
                    :name="page.props.auth.user?.name ?? invite.email"
                    :src="page.props.auth.user?.avatar"
                />
                <span class="flex min-w-0 flex-1 flex-col">
                    <span class="truncate text-sm font-medium">{{
                        page.props.auth.user?.name
                    }}</span>
                    <span
                        class="truncate text-[0.8125rem] text-muted-foreground"
                        >{{ invite.email }}</span
                    >
                </span>
                <span class="text-[0.8125rem] text-success-ink">Signed in</span>
            </div>
            <XButton block @click="join">Join {{ invite.team.name }}</XButton>
            <AuthNote>
                You'll switch to it now. Your other teams stay as they are.
            </AuthNote>
        </template>

        <form
            v-else-if="state === 'sign-in'"
            class="flex flex-col gap-6"
            novalidate
            @submit.prevent="submit"
        >
            <div class="flex flex-col gap-4">
                <XInput
                    :model-value="invite.email"
                    label="Email"
                    type="email"
                    readonly
                    :error="form.errors.email"
                />
                <XPassword
                    v-model="form.password"
                    autofocus
                    :error="form.errors.password"
                >
                    <template #label-aside>
                        <XLink
                            :href="request().url"
                            class="text-sm font-medium text-primary-ink hover:underline"
                        >
                            Forgot it?
                        </XLink>
                    </template>
                </XPassword>
            </div>
            <XButton type="submit" block :loading="form.processing">
                Sign in and join
            </XButton>
        </form>

        <template v-else>
            <div
                class="flex items-center gap-3 rounded-xl border border-border px-3.5 py-3"
            >
                <XAvatarGroup
                    :people="
                        invite.people.map((person) => ({
                            name: person.name,
                            src: person.avatar,
                        }))
                    "
                    :max="3"
                    size="sm"
                />
                <span
                    v-if="invite.members > invite.people.length"
                    class="text-[0.8125rem] text-muted-foreground"
                    >+{{ invite.members - invite.people.length }}</span
                >
                <span class="ms-auto text-[0.8125rem] text-muted-foreground"
                    >{{ invite.projects }}
                    {{ invite.projects === 1 ? 'project' : 'projects' }} ·
                    {{ expiresIn }}</span
                >
            </div>
            <XInput
                :model-value="invite.email"
                label="Your email"
                type="email"
                readonly
            />
            <XButton as-child block>
                <Link :href="register().url">Accept and create account</Link>
            </XButton>
            <AuthNote>
                Not you?
                <XLink
                    :href="login().url"
                    class="font-medium text-primary-ink hover:underline"
                >
                    Sign in with another account
                </XLink>
            </AuthNote>
        </template>
    </template>
</template>
