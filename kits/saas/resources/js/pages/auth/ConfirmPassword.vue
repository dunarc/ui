<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { z } from 'zod';
import AuthHeading from '@/components/auth/AuthHeading.vue';
import AuthNote from '@/components/auth/AuthNote.vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XLink } from '@/components/x/link';
import { XPassword } from '@/components/x/password';
import { overview } from '@/routes';
import { store } from '@/routes/password/confirm';

const props = defineProps<{
    /** Seconds before the password is asked for again. */
    timeout: number;
}>();

const page = usePage();
const user = computed(() => page.props.auth.user);

const form = useXForm(
    z.object({ password: z.string().min(1, 'Enter your password.') }),
    { password: '' },
);

const submit = () =>
    form.submit(store(), { onFinish: () => form.reset('password') });

const wait = computed(() => {
    const hours = Math.round(props.timeout / 3600);

    return hours >= 1
        ? `${hours} ${hours === 1 ? 'hour' : 'hours'}`
        : `${Math.round(props.timeout / 60)} minutes`;
});
</script>

<template>
    <Head title="Confirm it is you" />

    <AuthHeading title="Confirm it is you">
        <template v-if="user" #media>
            <span
                class="mb-3 flex items-center gap-3 rounded-pill border border-border bg-card py-1.5 pr-3.5 pl-1.5 text-[0.84375rem]"
            >
                <XAvatar :name="user.name" size="sm" colorful decorative />
                {{ user.email }}
            </span>
        </template>
        This part of {{ page.props.name }} is protected. Enter your password to
        go on.
    </AuthHeading>

    <form class="flex flex-col gap-6" novalidate @submit.prevent="submit">
        <XPassword
            v-model="form.password"
            :error="form.errors.password"
            autofocus
        />
        <div class="grid grid-cols-[1fr_2fr] gap-2.5">
            <XButton as-child severity="secondary" scheme="outline">
                <XLink :href="overview().url">Cancel</XLink>
            </XButton>
            <XButton type="submit" :loading="form.processing">Confirm</XButton>
        </div>
    </form>

    <AuthNote>We will not ask again for {{ wait }} on this device.</AuthNote>
</template>
