<script setup lang="ts">
import { reactive, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('review');
const answers = reactive({ company: 'Kola Foods Ltd', team: 'ada@example.com', plan: 'Business, yearly' });
const steps = [
    { value: 'company', title: 'Company' },
    { value: 'team', title: 'Team' },
    { value: 'plan', title: 'Plan' },
    { value: 'review', title: 'Check and finish' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" submit-label="Create account">
        <template #company><XInput v-model="answers.company" label="Company name" /></template>
        <template #team><XInput v-model="answers.team" label="Email of a teammate" type="email" /></template>
        <template #plan><XInput v-model="answers.plan" label="Plan" /></template>
        <template #review>
            <dl class="divide-y divide-border rounded-lg border border-border text-sm">
                <div v-for="item in steps.slice(0, -1)" :key="item.value" class="flex items-center gap-3 px-4 py-2">
                    <dt class="w-20 shrink-0 text-muted-foreground">{{ item.title }}</dt>
                    <dd class="flex min-w-0 flex-1 items-center justify-between gap-3">
                        <span class="truncate">{{ answers[item.value as keyof typeof answers] }}</span>
                        <XButton scheme="link" :aria-label="`Edit ${item.title}`" @click="step = item.value">Edit</XButton>
                    </dd>
                </div>
            </dl>
        </template>
    </XWizard>
</template>
