<script setup lang="ts">
import { Crown, Search } from '@dunarc/icons';
import { useForm } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import SettingsModal from '@/components/settings/SettingsModal.vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { cn } from '@/components/x/lib/utils';
import { XPassword } from '@/components/x/password';
import { XRadioCards } from '@/components/x/radio-cards';
import { update } from '@/routes/settings/team/owner';
import type { TeamGeneral, TeamMember } from '@/types';

/* Transfer ownership: pick someone in the team, then the owner's password. The owner stays on as an admin. */
const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{ team: TeamGeneral; members: TeamMember[] }>();

const form = useForm<{ user_id: number | null; password: string }>({
    user_id: null,
    password: '',
});
const search = ref('');

const others = computed(() => props.members.filter((member) => !member.you));
const shown = computed(() => {
    const words = search.value.trim().toLowerCase();

    return others.value.filter(
        (member) =>
            !words ||
            member.name.toLowerCase().includes(words) ||
            member.email.toLowerCase().includes(words),
    );
});
const options = computed(() =>
    shown.value.map((member) => ({
        value: member.id,
        label: member.name,
        description: member.email,
    })),
);
const avatarOf = (id: string | number) =>
    others.value.find((member) => member.id === id)?.avatar;
const roleOf = (id: string | number) =>
    others.value.find((member) => member.id === id)?.roleLabel;
const picked = computed(() =>
    others.value.find((member) => member.id === form.user_id),
);
const first = (name: string) => name.split(' ')[0] ?? name;

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.clearErrors();
        search.value = '';
        // Admins first, as the list is, so the likeliest pick is ready.
        form.user_id = others.value[0]?.id ?? null;
    }
});

function submit(): void {
    if (!form.user_id || !form.password) {
        form.setError('password', 'Enter your password.');

        return;
    }

    form.submit(update(), {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => (open.value = false),
        onFinish: () => form.reset('password'),
    });
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        :title="`Transfer ownership of ${team.name}`"
        description="The new owner manages billing and is the only one who can delete the team. You stay on as an admin."
        :icon="Crown"
        :persistent="form.processing"
        width="lg"
    >
        <form
            id="transfer-team-form"
            class="flex flex-col gap-4.5"
            novalidate
            @submit.prevent="submit"
        >
            <fieldset class="flex flex-col gap-2">
                <legend class="mb-2 text-[0.84375rem] font-medium">
                    New owner
                </legend>
                <XInput
                    v-model="search"
                    aria-label="Find a member"
                    placeholder="Find a member"
                >
                    <template #leading>
                        <Search class="size-4" aria-hidden="true" />
                    </template>
                </XInput>
                <XRadioCards
                    v-model="form.user_id"
                    :options="options"
                    :columns="1"
                    aria-label="New owner"
                    class="max-h-72 gap-2 overflow-y-auto p-0.5"
                >
                    <template #option="{ option, selected }">
                        <XAvatar
                            decorative
                            size="sm"
                            :name="option.label"
                            :src="avatarOf(option.value)"
                        />
                        <span class="flex min-w-0 flex-1 flex-col">
                            <span class="truncate text-sm font-medium">{{
                                option.label
                            }}</span>
                            <span
                                class="truncate text-[0.8125rem] text-muted-foreground"
                                >{{ option.description }}</span
                            >
                        </span>
                        <span
                            :class="
                                cn(
                                    'text-[0.8125rem]',
                                    selected
                                        ? 'text-primary-ink'
                                        : 'text-muted-foreground',
                                )
                            "
                            >{{ roleOf(option.value) }}</span
                        >
                    </template>
                </XRadioCards>
                <p
                    v-if="!shown.length"
                    class="px-1 text-sm text-muted-foreground"
                >
                    Nobody in the team matches “{{ search }}”.
                </p>
            </fieldset>
            <XPassword
                v-model="form.password"
                label="Your password"
                autocomplete="current-password"
                :hint="
                    picked
                        ? `To make sure it is you. ${first(picked.name)} gets an email once it is done.`
                        : 'To make sure it is you.'
                "
                :error="form.errors.password ?? form.errors.user_id"
            />
        </form>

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
                type="submit"
                form="transfer-team-form"
                :disabled="!picked"
                :loading="form.processing"
            >
                {{
                    picked
                        ? `Make ${first(picked.name)} the owner`
                        : 'Make them the owner'
                }}
            </XButton>
        </template>
    </SettingsModal>
</template>
