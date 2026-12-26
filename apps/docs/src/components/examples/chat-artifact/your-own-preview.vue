<script setup lang="ts">
import { ref } from 'vue';
import { XChatArtifact, type XArtifact } from '@/components/x/chat-artifact';
import { XSimpleTable } from '@/components/x/simple-table';

const open = ref<string | null>('visitors');

const artifacts: XArtifact[] = [
    {
        id: 'visitors',
        title: 'Visitors on Saturday',
        kind: 'table',
        lang: 'json',
        versions: ['[\n    { "name": "Amara Okafor", "time": "10:00" },\n    { "name": "Kwame Mensah", "time": "11:30" }\n]'],
    },
];
</script>

<template>
    <div class="@container relative flex h-80 w-full overflow-hidden rounded-card border border-border">
        <XChatArtifact v-model="open" wide :expandable="false" :artifacts="artifacts">
            <template #preview="{ content }">
                <div class="p-5">
                    <XSimpleTable label="Visitors" row-key="name" :columns="[{ key: 'name', label: 'Name' }, { key: 'time', label: 'Time' }]" :rows="JSON.parse(content)" />
                </div>
            </template>
        </XChatArtifact>
    </div>
</template>
