<script setup lang="ts">
import { XImageCompare } from '@/components/x/image-compare';
import { homePhotos } from '../../media';

const before = homePhotos.livingRoomBefore;
const after = homePhotos.livingRoom;
</script>

<template>
    <div class="w-full max-w-lg">
        <XImageCompare follow :before="before" :after="after" after-alt="The living room after editing" :labels="{ before: 'Raw', after: 'Edited' }" />
    </div>
</template>
