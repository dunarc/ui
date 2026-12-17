<script setup lang="ts">
import { ChevronDown } from '@dunarc/icons';
import { computed, reactive, watch } from 'vue';
import { XButton } from '@/components/x/button';
import {
    XDropdownMenu,
    XDropdownMenuRadio,
} from '@/components/x/dropdown-menu';
import { XSettingsSection } from '@/components/x/settings-dialog';
import { XSwitch } from '@/components/x/switch';
import { track } from '@/composables/useAutosave';
import { json } from '@/lib/json';
import { update } from '@/routes/settings/notifications';
import type { SettingsProps } from '@/types';

/* Settings › Notifications. Each switch saves as it changes. Security emails always go out, so they are not listed. */
const props = defineProps<{ notifications: SettingsProps['notifications'] }>();

type Choices = {
    topics: Record<string, { email: boolean; app: boolean }>;
    summary: string;
    quiet: boolean;
};

const read = (from: SettingsProps['notifications']): Choices => ({
    topics: Object.fromEntries(
        from.topics.map((topic) => [
            topic.value,
            { email: topic.email, app: topic.app },
        ]),
    ),
    summary: from.summary,
    quiet: from.quiet,
});

const choices = reactive<Choices>(read(props.notifications));

watch(
    () => props.notifications,
    (fresh) => Object.assign(choices, read(fresh)),
);

function save(changes: Partial<Choices>): void {
    void track(async () => (await json('patch', update().url, changes)).ok);
}

function toggle(topic: string, channel: 'email' | 'app', on: boolean): void {
    choices.topics[topic]![channel] = on;
    save({ topics: { [topic]: { [channel]: on } } as Choices['topics'] });
}

const summary = computed({
    get: () => choices.summary,
    set: (value: string) => {
        choices.summary = value;
        save({ summary: value });
    },
});

const quiet = computed({
    get: () => choices.quiet,
    set: (on: boolean) => {
        choices.quiet = on;
        save({ quiet: on });
    },
});

const summaryLabel = computed(
    () =>
        props.notifications.summaries.find(
            (option) => option.value === summary.value,
        )?.label ?? 'Off',
);

/** "Reset to default" in the bar under the dialog. */
function reset(): void {
    const defaults: Choices = {
        topics: Object.fromEntries(
            props.notifications.topics.map((topic) => [
                topic.value,
                { ...topic.defaults },
            ]),
        ),
        summary: 'off',
        quiet: false,
    };

    Object.assign(choices, defaults);
    save(defaults);
}

const isDefault = computed(
    () =>
        !choices.quiet &&
        choices.summary === 'off' &&
        props.notifications.topics.every(
            (topic) =>
                choices.topics[topic.value]?.email === topic.defaults.email &&
                choices.topics[topic.value]?.app === topic.defaults.app,
        ),
);

defineExpose({ reset, isDefault });

const cell = 'px-4 py-3.5 border-b border-border';
</script>

<template>
    <XSettingsSection>
        <div class="overflow-x-auto rounded-xl border border-border">
            <table
                class="w-full min-w-[30rem] border-separate border-spacing-0"
            >
                <thead>
                    <tr
                        class="bg-muted/40 text-xs font-medium text-muted-foreground"
                    >
                        <th
                            scope="col"
                            :class="[
                                cell,
                                'w-[64%] py-2.75 text-start font-medium',
                            ]"
                        >
                            Tell me when
                        </th>
                        <th
                            scope="col"
                            :class="[
                                cell,
                                'w-[18%] py-2.75 text-center font-medium',
                            ]"
                        >
                            Email
                        </th>
                        <th
                            scope="col"
                            :class="[
                                cell,
                                'w-[18%] py-2.75 text-center font-medium',
                            ]"
                        >
                            In the app
                        </th>
                    </tr>
                </thead>
                <tbody class="[&_tr:last-child>*]:border-b-0">
                    <tr
                        v-for="topic in notifications.topics"
                        :key="topic.value"
                    >
                        <th
                            scope="row"
                            :class="[cell, 'text-start font-normal']"
                        >
                            <span class="flex flex-col gap-0.5">
                                <span class="text-sm font-medium">{{
                                    topic.label
                                }}</span>
                                <span
                                    class="text-[0.78125rem] text-muted-foreground"
                                >
                                    {{ topic.note }}
                                </span>
                            </span>
                        </th>
                        <td :class="[cell, 'text-center']">
                            <XSwitch
                                :model-value="
                                    choices.topics[topic.value]?.email
                                "
                                :aria-label="`Email: ${topic.label}`"
                                class="inline-flex"
                                @update:model-value="
                                    toggle(topic.value, 'email', $event)
                                "
                            />
                        </td>
                        <td :class="[cell, 'text-center']">
                            <XSwitch
                                :model-value="choices.topics[topic.value]?.app"
                                :aria-label="`In the app: ${topic.label}`"
                                class="inline-flex"
                                @update:model-value="
                                    toggle(topic.value, 'app', $event)
                                "
                            />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </XSettingsSection>

    <XSettingsSection>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-3">
            <div class="flex min-w-0 flex-[1_1_16rem] flex-col gap-1">
                <h4 class="text-[0.9375rem] leading-6 font-semibold">
                    Daily summary
                </h4>
                <p class="text-sm text-muted-foreground">
                    One email with what changed, instead of one per event.
                </p>
            </div>
            <XDropdownMenu align="end">
                <template #trigger>
                    <XButton severity="neutral" scheme="outline">
                        {{ summaryLabel }}
                        <ChevronDown class="size-3.5 text-muted-foreground" />
                    </XButton>
                </template>
                <XDropdownMenuRadio
                    v-model="summary"
                    :options="notifications.summaries"
                    label="Daily summary"
                />
            </XDropdownMenu>
        </div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-3">
            <div class="flex min-w-0 flex-[1_1_16rem] flex-col gap-1">
                <h4
                    id="quiet-hours"
                    class="text-[0.9375rem] leading-6 font-semibold"
                >
                    Quiet hours
                </h4>
                <p class="text-sm text-muted-foreground">
                    No emails or sounds between 20:00 and 07:00. Mentions still
                    show in the app.
                </p>
            </div>
            <XSwitch v-model="quiet" aria-labelledby="quiet-hours" />
        </div>
    </XSettingsSection>
</template>
