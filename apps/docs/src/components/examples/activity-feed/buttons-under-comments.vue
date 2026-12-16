<script setup lang="ts">
import { ref } from 'vue';
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';
import { XButton } from '@/components/x/button';

const items = ref<XActivity[]>([
    { id: 2, actor: { name: 'Ada Okafor' }, comment: 'Sent the files to @[Kelechi Obi](12).', at: new Date(Date.now() - 5 * 60_000) },
    { id: 1, actor: { name: 'Kelechi Obi' }, comment: 'Thanks, these look right.', edited: true, at: new Date(Date.now() - 90 * 60_000) },
]);

function remove(item: XActivity): void {
    items.value = items.value.filter((each) => each.id !== item.id);
}
</script>

<template>
    <XActivityFeed :items="items" class="w-full max-w-md">
        <template #actions="{ item }">
            <XButton v-if="item.actor?.name === 'Ada Okafor'" size="xs" severity="neutral" scheme="ghost" @click="remove(item)">Delete</XButton>
        </template>
    </XActivityFeed>
</template>
