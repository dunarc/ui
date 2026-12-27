<script setup lang="ts">
import { ArrowRight, Check } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XLink } from '@/components/x/link';
import { EMAIL } from '../site/links';
import type { ProPlan } from './plans';

/** Puts an email address on the list for DunarcUI Pro. `public/_worker.js` saves it. */
const props = defineProps<{ plan?: ProPlan; /** The button sits beside the field when there is room. */ inline?: boolean }>();

const email = ref('');
/** Hidden from people. A script that fills in every field gives itself away. */
const website = ref('');
const error = ref('');
const state = ref<'ready' | 'sending' | 'done'>('ready');

const messages: Record<number, string> = {
    422: 'Check the email address and try again.',
    429: 'The form is very busy. Try again in an hour.',
};

async function send(): Promise<void> {
    error.value = '';
    state.value = 'sending';

    try {
        const response = await fetch('/api/pro-list', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email.value, plan: props.plan, website: website.value }),
        });

        if (response.ok) {
            state.value = 'done';

            return;
        }

        error.value = messages[response.status] ?? `We could not save your address. Try again, or write to ${EMAIL}.`;
    } catch {
        error.value = 'We could not reach the website. Check your connection and try again.';
    }

    state.value = 'ready';
}
</script>

<template>
    <div class="text-start">
        <form v-if="state !== 'done'" :class="['grid gap-3', inline && 'sm:grid-cols-[minmax(0,1fr)_auto]']" @submit.prevent="send">
            <XInput v-model="email" type="email" name="email" autocomplete="email" aria-label="Email address" placeholder="you@example.com" required :maxlength="254" :error="error" />
            <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />
            <XButton type="submit" :loading="state === 'sending'">Tell me when it is ready<ArrowRight class="size-4.5" aria-hidden="true" /></XButton>
        </form>
        <p role="status" :class="state === 'done' && 'flex min-h-control items-center gap-2.5 rounded-lg border border-success-ink/30 bg-success-ink/10 px-4 py-3 text-sm font-medium text-success-ink'">
            <template v-if="state === 'done'"><Check class="size-4.5 shrink-0" aria-hidden="true" />You are on the list. We will email you when Pro opens.</template>
        </p>
        <p :class="['mt-3 text-[0.8125rem] text-pretty text-muted-foreground', inline && 'text-center']">We only use your address to tell you about Pro. <XLink href="/privacy" underline class="text-foreground">Privacy policy</XLink></p>
    </div>
</template>
