<script setup lang="ts">
import { Check, Mail } from '@dunarc/icons';
import { router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XAvatarField } from '@/components/x/avatar-field';
import { XButton } from '@/components/x/button';
import type { XForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XPhoneInput } from '@/components/x/phone-input';
import { XSelect } from '@/components/x/select';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { deviceTimeZone, timeZoneOptions } from '@/composables/useTimeZones';
import { destroy as cancelEmail, resend } from '@/routes/settings/email';
import {
    destroy as removePhoto,
    store as storePhoto,
} from '@/routes/settings/photo';
import type { ProfileFields, SettingsProps } from '@/types';
import EmailDialog from '../EmailDialog.vue';

/* Settings › Profile. The fields save together through the bar under the dialog; photo and email have steps of their own. */
const props = defineProps<{
    form: XForm<ProfileFields>;
    profile: SettingsProps['profile'];
    hasPassword: boolean;
}>();

const timeZones = timeZoneOptions();
const here = deviceTimeZone();

const photo = useForm<{ photo: File | null }>({ photo: null });
const changingEmail = ref(false);

function savePhoto(file: File): void {
    photo.photo = file;
    photo.post(storePhoto().url, {
        forceFormData: true,
        preserveScroll: true,
        preserveState: true,
    });
}

function removeOwnPhoto(): void {
    router.delete(removePhoto().url, {
        preserveScroll: true,
        preserveState: true,
    });
}

const sendingAgain = ref(false);

function sendAgain(): void {
    router.post(
        resend().url,
        {},
        {
            preserveScroll: true,
            preserveState: true,
            onStart: () => (sendingAgain.value = true),
            onFinish: () => (sendingAgain.value = false),
        },
    );
}

function cancelChange(): void {
    router.delete(cancelEmail().url, {
        preserveScroll: true,
        preserveState: true,
    });
}

const timeZoneHint = computed(() =>
    props.form.timezone || !here
        ? undefined
        : `Empty uses this device's: ${timeZones.find((zone) => zone.value === here)?.label ?? here}.`,
);
</script>

<template>
    <XSettingsSection>
        <!-- The server takes photos of 256 px and up, so the crop window never makes a smaller one. -->
        <XAvatarField
            variant="setting"
            crop-style="studio"
            :min-pixels="256"
            label="Profile photo"
            hint="PNG or JPG, at least 256 px square. Shown next to your name everywhere."
            :name="form.name || profile.name"
            :src="profile.avatar"
            :progress="photo.progress?.percentage"
            :saved="photo.recentlySuccessful"
            :error="photo.errors.photo"
            @upload="savePhoto"
            @remove="removeOwnPhoto"
        />
    </XSettingsSection>

    <XSettingsSection>
        <div class="grid gap-4 @xl:grid-cols-2">
            <XInput
                v-model="form.name"
                label="Full name"
                autocomplete="name"
                :error="form.errors.name"
            />
            <XInput
                v-model="form.job_title"
                label="Job title"
                autocomplete="organization-title"
                :error="form.errors.job_title"
            />
        </div>

        <div class="flex flex-col gap-2">
            <span id="profile-email" class="text-[0.84375rem] font-medium">
                Email
            </span>
            <div class="flex gap-2.5">
                <span
                    class="flex h-control min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-field-border bg-muted px-control-x text-base md:text-sm"
                    aria-labelledby="profile-email"
                    role="group"
                >
                    <span class="min-w-0 flex-1 truncate">{{
                        profile.email
                    }}</span>
                    <span
                        v-if="profile.verified"
                        class="inline-flex h-5.5 shrink-0 items-center gap-1 rounded-pill bg-success/12 px-2 text-xs font-medium text-success-ink"
                    >
                        <Check class="size-3" aria-hidden="true" />
                        Verified
                    </span>
                </span>
                <XButton
                    severity="neutral"
                    scheme="outline"
                    class="h-control"
                    @click="changingEmail = true"
                >
                    Change email
                </XButton>
            </div>
            <div
                v-if="profile.pendingEmail"
                class="flex flex-wrap items-center gap-2.5 rounded-xl bg-warning/15 px-3 py-2.5 text-[0.8125rem] text-warning-ink"
                role="status"
            >
                <Mail class="size-4 shrink-0" aria-hidden="true" />
                <span class="min-w-0 flex-1">
                    Waiting for you to open the link we sent to
                    <b class="font-medium">{{ profile.pendingEmail }}</b>
                </span>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="ghost"
                    class="text-warning-ink"
                    :loading="sendingAgain"
                    @click="sendAgain"
                >
                    Send again
                </XButton>
                <XButton
                    size="sm"
                    severity="neutral"
                    scheme="ghost"
                    class="text-warning-ink"
                    @click="cancelChange"
                >
                    Cancel
                </XButton>
            </div>
            <span v-else class="text-[0.78125rem] text-muted-foreground">
                A new address only takes over after you open the link we send to
                it.
            </span>
        </div>

        <div class="grid gap-4 @xl:grid-cols-2">
            <XPhoneInput
                v-model="form.phone"
                label="Phone (optional)"
                :error="form.errors.phone"
            />
            <XSelect
                v-model="form.timezone"
                label="Time zone"
                :options="timeZones"
                filter
                clearable
                placeholder="Same as this device"
                search-placeholder="Search for a city"
                :hint="timeZoneHint"
                :error="form.errors.timezone"
            />
        </div>
    </XSettingsSection>

    <EmailDialog
        v-model:open="changingEmail"
        :email="profile.email"
        :has-password="hasPassword"
    />
</template>
