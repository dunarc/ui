<script setup lang="ts">
import { reactive, ref } from 'vue';
import { XCard } from '@/components/x/card';
import { XCheckbox } from '@/components/x/checkbox';
import { XSaveBar } from '@/components/x/save-bar';

const saved = ref({ comments: true, mentions: true, summary: false });
const emails = reactive({ ...saved.value });
const saving = ref(false);

const dirty = () => JSON.stringify(emails) !== JSON.stringify(saved.value);

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 800));
    saved.value = { ...emails };
    saving.value = false;
}
</script>

<template>
    <XCard title="Emails" description="What we send you, apart from security notices." class="w-full max-w-md">
        <div class="flex flex-col gap-3">
            <XCheckbox v-model="emails.comments" label="Comments on my projects" />
            <XCheckbox v-model="emails.mentions" label="When someone mentions me" />
            <XCheckbox v-model="emails.summary" label="A summary every morning" />
        </div>
        <template #footer>
            <XSaveBar position="inline" :dirty="dirty()" :saving="saving" :shortcut="false" save-text="Save" @save="save" @discard="Object.assign(emails, saved)">
                <template #idle>Saved to your account</template>
            </XSaveBar>
        </template>
    </XCard>
</template>
