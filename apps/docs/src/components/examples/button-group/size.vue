<script setup lang="ts">
import { Plus } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XButtonGroup } from '@/components/x/button-group';

const sizes = ['xs', 'sm', 'md', 'lg'] as const;
</script>

<template>
    <div class="flex flex-col items-center gap-5">
        <XButtonGroup v-for="size in sizes" :key="size" :aria-label="`Size ${size}`">
            <XButton severity="secondary" :size="size">Day</XButton>
            <XButton severity="secondary" :size="size">Week</XButton>
            <XButton icon severity="secondary" :size="size" aria-label="Add">
                <Plus class="size-4" :stroke-width="1.5" />
            </XButton>
        </XButtonGroup>
    </div>
</template>
