<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XLink } from '@/components/x/link';

const code = ref('');
</script>

<template>
    <div class="w-full max-w-xs">
        <XInput v-model="code" label="Promo code">
            <template #label-aside>
                <XLink href="/help/promo-codes" underline class="text-sm">Where do I find it?</XLink>
            </template>
        </XInput>
    </div>
</template>
