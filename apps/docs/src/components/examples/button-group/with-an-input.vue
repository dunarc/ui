<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XButtonGroup } from '@/components/x/button-group';
import { XInput } from '@/components/x/input';

const search = ref('');
</script>

<template>
    <XButtonGroup class="max-w-xs">
        <XInput
            v-model="search"
            aria-label="Search customers"
            placeholder="Search customers"
        />
        <XButton icon severity="secondary" aria-label="Search">
            <Search class="size-4" :stroke-width="1.5" />
        </XButton>
    </XButtonGroup>
</template>
