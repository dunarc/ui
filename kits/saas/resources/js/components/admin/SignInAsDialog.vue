<script setup lang="ts">
import { Check, LogIn } from '@dunarc/icons';
import { usePage } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { z } from 'zod';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XSelectButton } from '@/components/x/select-button';
import { store } from '@/routes/admin/users/impersonation';

/*
 * Asks why before an admin signs in as someone, and for how long, and says what stays blocked.
 */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    user: { id: number; name: string; avatar: string | null } | null;
}>();

const page = usePage();
const me = computed(() => page.props.auth.user);
const first = computed(() => props.user?.name.split(' ')[0] ?? '');

const lengths = [
    { value: 15, label: '15 minutes' },
    { value: 30, label: '30 minutes' },
    { value: 60, label: '1 hour' },
];

const form = useXForm(z.object({ reason: z.string(), minutes: z.number() }), {
    reason: '',
    minutes: 30,
});

/** When it would end, if started now. Set as the dialog opens. */
const opened = ref(0);
const endsAt = computed(() =>
    new Date(opened.value + form.minutes * 60_000).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    }),
);

watch(open, (isOpen) => {
    if (isOpen) {
        opened.value = Date.now();
        form.reset();
        form.clearErrors();
    }
});

function submit(): void {
    if (!props.user) {
        return;
    }

    if (!form.reason.trim()) {
        form.setError('reason', 'Say why. The audit log keeps it.');

        return;
    }

    form.submit(store({ user: props.user.id }), { preserveScroll: true });
}
</script>

<template>
    <XDialog
        v-model:open="open"
        :title="`Sign in as ${user?.name ?? ''}?`"
        :description="`You see ${page.props.name} exactly as ${first} does. A bar at the top keeps you aware, and one click brings you back.`"
        :persistent="form.processing"
        class="[&>div:first-child]:items-center [&>div:first-child]:gap-3 [&>div:first-child]:px-7 [&>div:first-child]:pt-7.5 [&>div:first-child]:text-center"
    >
        <template #icon>
            <span class="flex items-center" aria-hidden="true">
                <XAvatar
                    :name="me?.name ?? ''"
                    :src="me?.avatar"
                    size="lg"
                    class="ring-4 ring-card"
                    decorative
                />
                <span
                    class="z-1 -mx-2 grid size-8.5 place-items-center rounded-full bg-primary text-primary-foreground ring-4 ring-card"
                >
                    <LogIn class="size-4" />
                </span>
                <XAvatar
                    :name="user?.name ?? ''"
                    :src="user?.avatar"
                    size="lg"
                    class="ring-4 ring-card"
                    decorative
                />
            </span>
        </template>

        <form
            id="sign-in-as-form"
            class="flex flex-col gap-4"
            novalidate
            @submit.prevent="submit"
        >
            <XInput
                v-model="form.reason"
                label="Why?"
                hint="Saved in the audit log"
                placeholder="Such as: checking why the CSV import failed"
                required
                :error="form.errors.reason"
            />
            <XSelectButton
                v-model="form.minutes"
                label="For how long"
                :options="lengths"
                size="sm"
                block
            />
            <ul
                class="flex flex-col gap-2.5 rounded-xl border border-border bg-background px-4 py-3.5 text-[0.8125rem] text-muted-foreground"
            >
                <li class="flex gap-2.5">
                    <Check class="size-4 shrink-0 text-primary-ink" />
                    You can't see or change their password or two-factor
                </li>
                <li class="flex gap-2.5">
                    <Check class="size-4 shrink-0 text-primary-ink" />
                    Payments and deleting things are blocked while you are
                    signed in as them
                </li>
                <li class="flex gap-2.5">
                    <Check class="size-4 shrink-0 text-primary-ink" />
                    {{ first }} gets an email saying you looked, and why
                </li>
            </ul>
        </form>

        <template #footer>
            <span
                class="text-[0.78125rem] text-muted-foreground sm:me-auto sm:self-center"
            >
                Ends on its own at
                <span class="font-mono tabular-nums">{{ endsAt }}</span>
            </span>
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
                form="sign-in-as-form"
                :loading="form.processing"
            >
                Sign in as {{ first }}
            </XButton>
        </template>
    </XDialog>
</template>
