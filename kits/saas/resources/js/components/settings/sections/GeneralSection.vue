<script setup lang="ts">
import { Info } from '@dunarc/icons';
import { router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import DeleteTeamDialog from '@/components/teams/DeleteTeamDialog.vue';
import LeaveTeamDialog from '@/components/teams/LeaveTeamDialog.vue';
import TransferOwnershipDialog from '@/components/teams/TransferOwnershipDialog.vue';
import { XAvatar } from '@/components/x/avatar';
import { XAvatarField } from '@/components/x/avatar-field';
import { XButton } from '@/components/x/button';
import type { XForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { useTeamAddress } from '@/composables/useTeamAddress';
import {
    destroy as removeLogo,
    store as storeLogo,
} from '@/routes/settings/team/logo';
import type { TeamGeneral, TeamMembers } from '@/types';

/*
 * Settings › General: the team's logo, name and address, its owner, and deleting or leaving it.
 * Name and address save together through the bar under the dialog; the logo saves on its own.
 * Members see it all, but only owners and admins change it.
 */
const props = defineProps<{
    team: TeamGeneral;
    members: TeamMembers | null;
    form: XForm<{ name: string; slug: string }>;
}>();

const runs = computed(
    () => props.team.role === 'owner' || props.team.role === 'admin',
);
const owns = computed(() => props.team.role === 'owner');
const host = typeof window === 'undefined' ? '' : `${window.location.host}/`;
const address = useTeamAddress(
    () => props.form.slug,
    () => props.team.slug,
);

const logo = useForm<{ logo: File | null }>({ logo: null });
const transferring = ref(false);
const deleting = ref(false);
const leaving = ref(false);

function saveLogo(file: File): void {
    logo.logo = file;
    logo.post(storeLogo().url, {
        forceFormData: true,
        preserveScroll: true,
        preserveState: true,
    });
}

function dropLogo(): void {
    router.delete(removeLogo().url, {
        preserveScroll: true,
        preserveState: true,
    });
}

const projects = (count: number) =>
    `${count} ${count === 1 ? 'project' : 'projects'}`;
const everyone = computed(() =>
    props.team.members === 1
        ? 'for you'
        : `for all ${props.team.members} members`,
);
</script>

<template>
    <XSettingsSection v-if="!runs">
        <p
            class="flex items-center gap-2.5 rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground"
        >
            <Info class="size-4.5 shrink-0" aria-hidden="true" />
            Only owners and admins can change these. You are a member.
        </p>
    </XSettingsSection>

    <XSettingsSection>
        <XAvatarField
            v-if="runs"
            variant="setting"
            shape="square"
            label="Team logo"
            hint="Shown in the menu, emails and invites. Square, at least 256 px."
            :min-pixels="256"
            :name="team.name"
            :src="team.logo"
            :progress="logo.progress?.percentage"
            :saved="logo.recentlySuccessful"
            :error="logo.errors.logo"
            @upload="saveLogo"
            @remove="dropLogo"
        />
        <div v-else class="flex items-center gap-4.5">
            <XAvatar
                decorative
                shape="square"
                :name="team.name"
                :src="team.logo"
                class="size-18 rounded-[1.125rem] text-2xl"
            />
            <div class="flex flex-col gap-1">
                <span class="font-semibold">Team logo</span>
                <span class="text-sm text-muted-foreground"
                    >Shown in the menu, emails and invites.</span
                >
            </div>
        </div>
    </XSettingsSection>

    <XSettingsSection>
        <XInput
            v-model="form.name"
            label="Team name"
            maxlength="60"
            :readonly="!runs"
            :error="form.errors.name"
        />
        <XInput
            v-model="form.slug"
            label="Team address"
            :prefix="host"
            class="font-mono"
            maxlength="40"
            :readonly="!runs"
            :hint="
                runs
                    ? `Old links keep working for ${team.oldDays} days after a change.`
                    : undefined
            "
            :loading="runs && address.checking.value"
            :status="runs ? address.status.value : null"
            :error="form.errors.slug ?? address.problem.value ?? undefined"
        />
        <div v-if="team.owner" class="flex flex-wrap items-center gap-3.5">
            <XAvatar
                decorative
                :name="team.owner.name"
                :src="team.owner.avatar"
            />
            <div class="flex min-w-48 flex-1 flex-col gap-0.5">
                <span class="text-sm font-medium"
                    >Owner: {{ team.owner.name
                    }}{{ owns ? ' (you)' : '' }}</span
                >
                <span class="text-[0.8125rem] text-muted-foreground">{{
                    owns
                        ? 'Owners manage billing and can delete the team.'
                        : 'Ask them about billing or deleting the team.'
                }}</span>
            </div>
            <XButton
                v-if="owns && team.members > 1"
                severity="neutral"
                scheme="outline"
                @click="transferring = true"
            >
                Transfer ownership
            </XButton>
        </div>
    </XSettingsSection>

    <XSettingsSection :title="owns ? 'Danger zone' : 'Leave the team'">
        <div
            class="flex flex-wrap items-center gap-4 rounded-xl border border-destructive/30 px-4.5 py-4"
        >
            <div class="flex min-w-48 flex-1 flex-col gap-1">
                <span class="text-sm font-medium"
                    >{{ owns ? 'Delete' : 'Leave' }} {{ team.name }}</span
                >
                <span class="text-[0.8125rem] text-muted-foreground">{{
                    owns
                        ? `Removes ${projects(team.projects)}, their files and the plan, ${everyone}.`
                        : "You can't open its projects after this. An owner or admin can invite you again."
                }}</span>
            </div>
            <XButton
                severity="neutral"
                scheme="outline"
                class="text-destructive-ink"
                @click="owns ? (deleting = true) : (leaving = true)"
            >
                {{ owns ? 'Delete team…' : 'Leave team…' }}
            </XButton>
        </div>
    </XSettingsSection>

    <TransferOwnershipDialog
        v-if="owns && members"
        v-model:open="transferring"
        :team="team"
        :members="members.members"
    />
    <DeleteTeamDialog v-if="owns" v-model:open="deleting" :team="team" />
    <LeaveTeamDialog v-else v-model:open="leaving" :team="team" />
</template>
