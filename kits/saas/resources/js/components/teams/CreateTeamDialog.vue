<script setup lang="ts">
import { useForm } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { XAvatarField } from '@/components/x/avatar-field';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';
import { useTeams } from '@/composables/useTeams';
import { slugFor, useTeamAddress } from '@/composables/useTeamAddress';
import { store } from '@/routes/teams';

/* Create a team, from the switcher. The address follows the name until someone types their own. */
const { creating } = useTeams();

const form = useForm<{ name: string; slug: string; logo: File | null }>({
    name: '',
    slug: '',
    logo: null,
});
const ownAddress = ref(false);
const preview = ref<string | null>(null);
const host = typeof window === 'undefined' ? '' : `${window.location.host}/`;
const address = useTeamAddress(() => form.slug);

watch(
    () => form.name,
    (name) => {
        if (!ownAddress.value) {
            form.slug = slugFor(name);
        }
    },
);

watch(creating, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.clearErrors();
        ownAddress.value = false;
        setPreview(null);
    }
});

function typeAddress(value: string | number | null | undefined): void {
    ownAddress.value = true;
    form.slug = String(value ?? '').toLowerCase();
}

function setPreview(file: File | null): void {
    if (preview.value) {
        URL.revokeObjectURL(preview.value);
    }

    form.logo = file;
    preview.value = file ? URL.createObjectURL(file) : null;
}

onBeforeUnmount(() => setPreview(null));

const addressError = computed(
    () => form.errors.slug ?? address.problem.value ?? undefined,
);

function create(): void {
    if (form.processing || !form.name.trim() || address.problem.value) {
        return;
    }

    form.post(store().url, {
        forceFormData: true,
        onSuccess: () => (creating.value = false),
    });
}
</script>

<template>
    <XDialog
        v-model:open="creating"
        title="Create a team"
        description="A team has its own projects, members and plan. You are its owner, and you can switch to it from the menu."
        :persistent="form.processing"
    >
        <form class="flex flex-col gap-5.5" @submit.prevent="create">
            <XAvatarField
                variant="setting"
                shape="square"
                label="Team logo"
                hint="Optional. Until you add one, the team shows its initials."
                :name="form.name || 'New team'"
                :src="preview"
                :min-pixels="128"
                :error="form.errors.logo"
                @upload="setPreview"
                @remove="setPreview(null)"
            />
            <XInput
                v-model="form.name"
                label="Team name"
                maxlength="60"
                autofocus
                :error="form.errors.name"
            />
            <XInput
                :model-value="form.slug"
                label="Team address"
                :prefix="host"
                class="font-mono"
                maxlength="40"
                hint="Made from the name as you type. Every link to the team starts with it, and you can change it later in Settings."
                :loading="address.checking.value"
                :status="address.status.value"
                :error="addressError"
                @update:model-value="typeAddress"
            />
            <button type="submit" hidden />
        </form>

        <template #footer>
            <span class="mr-auto text-[0.8125rem] text-muted-foreground"
                >Invite people once it is made.</span
            >
            <XButton
                severity="secondary"
                scheme="ghost"
                :disabled="form.processing"
                @click="creating = false"
            >
                Cancel
            </XButton>
            <XButton
                :loading="form.processing"
                :disabled="!form.name.trim() || Boolean(address.problem.value)"
                @click="create"
            >
                Create team
            </XButton>
        </template>
    </XDialog>
</template>
