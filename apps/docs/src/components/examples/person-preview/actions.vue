<script setup lang="ts">
import { MessageCircle } from '@lucide/vue';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XPersonPreview, type XPerson } from '@/components/x/person-preview';

const ada: XPerson = { name: 'Ada Lovelace', role: 'Engineer', department: 'Research', email: 'ada@example.com', presence: 'online' };
const said = ref('');

function message(person: XPerson) {
    said.value = `A chat with ${person.name} would open here.`;
}
</script>

<template>
    <div class="flex flex-col items-center gap-4">
        <XPersonPreview :person="ada">
            <template #actions>
                <XButton size="sm" class="flex-1" @click="message(ada)">
                    <template #leading><MessageCircle class="size-4" :stroke-width="1.5" /></template>
                    Message
                </XButton>
                <XButton size="sm" scheme="outline" severity="secondary" as-child><a href="/team/1">View profile</a></XButton>
            </template>
        </XPersonPreview>
        <p role="status" class="text-sm text-muted-foreground">{{ said }}</p>
    </div>
</template>
