<script setup lang="ts">
import type { Component } from 'vue';
import { watch } from 'vue';
import { z } from 'zod';
import SettingsModal from '@/components/settings/SettingsModal.vue';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XTextarea } from '@/components/x/textarea';
import type { RouteDefinition } from '@/wayfinder';

/*
 * An admin action that needs a reason, such as Suspend or Turn off two-factor. What will happen is listed first;
 * the reason goes in the audit log.
 */
const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        icon: Component;
        tone?: 'primary' | 'danger';
        /** What will happen, one line each. */
        outcomes: string[];
        action: RouteDefinition<'post' | 'delete'>;
        button: string;
        placeholder?: string;
        /** Sent with the reason, such as the days of more time. */
        data?: Record<string, string | number>;
    }>(),
    {
        description: undefined,
        tone: 'danger',
        placeholder: undefined,
        data: undefined,
    },
);

defineSlots<{
    /** Something to pick before the reason. */
    default?: () => unknown;
}>();

const form = useXForm(z.object({ reason: z.string() }), { reason: '' });

watch(open, (isOpen) => {
    if (isOpen) {
        form.reset();
        form.clearErrors();
    }
});

function submit(): void {
    if (!form.reason.trim()) {
        form.setError('reason', 'Say why. The audit log keeps it.');

        return;
    }

    form.transform((fields) => ({ ...fields, ...props.data })).submit(
        props.action,
        {
            preserveScroll: true,
            onSuccess: () => (open.value = false),
        },
    );
}
</script>

<template>
    <SettingsModal
        v-model:open="open"
        :title
        :description
        :icon
        :tone
        :persistent="form.processing"
    >
        <form
            id="admin-reason-form"
            class="flex flex-col gap-4.5"
            novalidate
            @submit.prevent="submit"
        >
            <ul
                class="flex flex-col gap-2.5 rounded-xl border border-border bg-muted/40 px-4 py-3.5 text-sm text-muted-foreground"
            >
                <li v-for="line in outcomes" :key="line" class="flex gap-2.5">
                    <span
                        class="mt-2 size-1.25 shrink-0 rounded-full bg-muted-foreground"
                        aria-hidden="true"
                    />
                    {{ line }}
                </li>
            </ul>
            <slot />
            <XTextarea
                v-model="form.reason"
                label="Why?"
                hint="Saved in the audit log"
                :placeholder
                :rows="3"
                required
                :error="form.errors.reason"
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
                form="admin-reason-form"
                :severity="tone === 'danger' ? 'danger' : 'primary'"
                :loading="form.processing"
            >
                {{ button }}
            </XButton>
        </template>
    </SettingsModal>
</template>
