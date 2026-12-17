<script setup lang="ts">
import { useModifierKey } from '@/components/x/command';
import { XKbd } from '@/components/x/kbd';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { shortcutGroups } from './shortcuts';

/* Settings › Shortcuts: the keys that work on every page. */
const mod = useModifierKey();
</script>

<template>
    <XSettingsSection>
        <div class="grid gap-3.5 @xl:grid-cols-2">
            <div
                v-for="group in shortcutGroups"
                :key="group.group"
                class="self-start overflow-hidden rounded-xl border border-border"
            >
                <h4
                    class="border-b border-border bg-muted/40 px-4 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase"
                >
                    {{ group.group }}
                </h4>
                <ul>
                    <li
                        v-for="item in group.items"
                        :key="item.label"
                        class="flex items-center gap-3 border-t border-border px-4 py-2.75 first:border-t-0"
                    >
                        <span class="flex-1 text-[0.84375rem]">{{
                            item.label
                        }}</span>
                        <span class="flex items-center gap-1">
                            <template
                                v-for="(key, index) in item.keys"
                                :key="key"
                            >
                                <span
                                    v-if="item.sequence && index > 0"
                                    class="px-0.5 text-[0.71875rem] text-muted-foreground"
                                >
                                    then
                                </span>
                                <XKbd>{{ key === 'mod' ? mod : key }}</XKbd>
                            </template>
                        </span>
                    </li>
                </ul>
            </div>
        </div>
        <p class="text-[0.8125rem] text-muted-foreground">
            Press <XKbd>?</XKbd> anywhere to see these.
        </p>
    </XSettingsSection>
</template>
