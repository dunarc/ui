<script setup lang="ts">
import XHeading from './XHeading.vue';
import type { XTypeProps } from './variants';

withDefaults(defineProps<XTypeProps>(), { size: 'body', as: 'p' });
</script>

<template>
    <XHeading :size="size" :tone="tone" :weight="weight" :as="as"><slot /></XHeading>
</template>
