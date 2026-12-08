<script setup lang="ts">
import { Trash2 } from '@lucide/vue';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { useXConfirmPopup, XConfirmPopupHost } from '@/components/x/confirm-popup';

const popup = useXConfirmPopup();
const items = ref(['Business cards', 'Letterheads', 'Window sticker']);

async function remove(event: MouseEvent, item: string): Promise<void> {
    if (await popup.require({ target: event, icon: Trash2, title: `Remove ${item.toLowerCase()}?`, description: 'It leaves this order only.', confirmLabel: 'Remove' })) {
        items.value = items.value.filter((name) => name !== item);
    }
}
</script>

<template>
    <div class="w-full max-w-sm">
        <ul v-if="items.length" class="overflow-hidden rounded-card border border-border bg-card text-sm">
            <li v-for="item in items" :key="item" class="flex items-center justify-between gap-3 border-border py-2 ps-4 pe-2 not-first:border-t">
                {{ item }}
                <XButton icon size="sm" severity="neutral" scheme="ghost" :aria-label="`Remove ${item.toLowerCase()}`" @click="remove($event, item)">
                    <Trash2 class="size-4" :stroke-width="1.5" />
                </XButton>
            </li>
        </ul>
        <p v-else role="status" class="text-center text-sm text-muted-foreground">The order is empty.</p>
    </div>
    <XConfirmPopupHost />
</template>
