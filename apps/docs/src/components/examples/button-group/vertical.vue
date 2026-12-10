<script setup lang="ts">
import { Minus, Plus } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XButtonGroup } from '@/components/x/button-group';
</script>

<template>
    <XButtonGroup orientation="vertical" aria-label="Zoom">
        <XButton icon severity="secondary" aria-label="Zoom in">
            <Plus class="size-4" :stroke-width="1.5" />
        </XButton>
        <XButton icon severity="secondary" aria-label="Zoom out">
            <Minus class="size-4" :stroke-width="1.5" />
        </XButton>
    </XButtonGroup>
</template>
