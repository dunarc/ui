<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { target: '#team-invite', title: 'Invite your team', text: 'Click Invite to carry on.', advanceOn: 'click' },
    { target: '#team-roles', title: 'Roles', text: 'Choose what each person can see.' },
];

const { start } = useXTour();
</script>

<template>
    <div class="flex flex-wrap gap-2">
        <XButton id="team-invite">Invite</XButton>
        <XButton id="team-roles" severity="secondary">Roles</XButton>
        <XButton severity="secondary" @click="start('team')">Start this tour</XButton>
    </div>
    <XTour id="team" :steps="steps" />
</template>
