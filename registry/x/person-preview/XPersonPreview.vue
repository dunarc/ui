<script setup lang="ts">
import { Building2, Check, Copy, Mail, Phone } from '@lucide/vue';
import { computed, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XHoverCard } from '@/components/x/hover-card';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { XSkeleton } from '@/components/x/skeleton';
import type { XPerson, XPersonDetail } from './types';
import XPersonLabel from './XPersonLabel.vue';

const props = withDefaults(
    defineProps<{
        person: XPerson;
        /** Their page. */
        href?: string;
        size?: 'xs' | 'sm' | 'md';
        avatarOnly?: boolean;
        /** No card on hover. */
        plain?: boolean;
        /** More lines in the card, under the built-in ones. */
        details?: XPersonDetail[];
        /** Shows placeholders for the details, while they are fetched. */
        loading?: boolean;
        /** Added to the card, such as `w-80`. */
        cardClass?: HTMLAttributes['class'];
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'sm', details: () => [] },
);

const emit = defineEmits<{ /** The card opened, which is the moment to fetch details. */ open: [] }>();

const slots = defineSlots<{
    /** Buttons under the details, such as Message. */
    actions?: (props: { person: XPerson }) => unknown;
    /** Replaces everything in the card. */
    card?: (props: { person: XPerson }) => unknown;
}>();

const phone = computed(() => {
    const value = props.person.phone;

    return typeof value === 'string' ? { formatted: value, e164: value.replace(/[^\d+]/g, '') } : value;
});

const copied = ref(false);

async function copyPhone(): Promise<void> {
    await navigator.clipboard.writeText(phone.value!.e164);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
}

const hasList = computed(() => Boolean(props.person.department || props.person.email || phone.value || props.details.length));

/** Only when there is something in the card to reach by keyboard. */
const hint = computed(() =>
    slots.actions || props.person.email || phone.value || props.details.some((detail) => detail.href) ? 'Press Down arrow to reach the details' : undefined,
);

function onOpen(value: boolean): void {
    if (value) emit('open');
}

const rootClass = computed(() => cn('x-person-preview inline-flex max-w-full min-w-0 items-center gap-2.5 rounded-lg text-left text-sm', props.class));
</script>

<template>
    <XLink v-if="plain" :href="href" :class="cn(rootClass, href && focusClass)"><XPersonLabel :person="person" :size="size" :avatar-only="avatarOnly" /></XLink>
    <XHoverCard v-else :hint="hint" :class="cardClass" @update:open="onOpen">
        <template #trigger>
            <XLink as="button" v-bind="href ? {} : { type: 'button' }" :href="href" data-x-table-ignore :class="cn(rootClass, focusClass)"><XPersonLabel :person="person" :size="size" :avatar-only="avatarOnly" /></XLink>
        </template>
        <slot v-if="slots.card" name="card" :person="person" />
        <template v-else>
            <div class="flex items-center gap-3"><XPersonLabel :person="person" size="md" /></div>
            <div v-if="loading" class="mt-4 flex flex-col gap-3">
                <span class="sr-only">Loading details</span>
                <XSkeleton class="h-3 w-3/5" />
                <XSkeleton class="h-3 w-4/5" />
            </div>
            <template v-else>
                <ul v-if="hasList" class="mt-4 flex flex-col gap-2 text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0">
                    <li v-if="person.department" class="flex items-center gap-2"><Building2 :stroke-width="1.5" aria-hidden="true" />{{ person.department }}</li>
                    <li v-if="person.email" class="flex items-center gap-2"><Mail :stroke-width="1.5" aria-hidden="true" /><a :href="`mailto:${person.email}`" :class="cn('min-w-0 truncate rounded-sm hover:text-foreground', focusClass)">{{ person.email }}</a></li>
                    <li v-if="phone" class="flex items-center gap-2">
                        <Phone :stroke-width="1.5" aria-hidden="true" /><a :href="`tel:${phone.e164}`" :class="cn('min-w-0 flex-1 truncate rounded-sm hover:text-foreground', focusClass)">{{ phone.formatted }}</a>
                        <XButton icon severity="neutral" scheme="ghost" class="-my-1.5 size-8" :aria-label="copied ? 'Copied' : 'Copy phone number'" @click="copyPhone"><Check v-if="copied" :stroke-width="1.5" /><Copy v-else :stroke-width="1.5" /></XButton>
                    </li>
                    <li v-for="detail in details" :key="detail.text" class="flex items-center gap-2">
                        <component :is="detail.icon" v-if="detail.icon" :stroke-width="1.5" aria-hidden="true" />
                        <a v-if="detail.href" :href="detail.href" :class="cn('min-w-0 truncate rounded-sm hover:text-foreground', focusClass)">{{ detail.text }}</a>
                        <span v-else class="min-w-0 truncate">{{ detail.text }}</span>
                    </li>
                </ul>
                <div v-if="slots.actions" class="mt-4 flex gap-2"><slot name="actions" :person="person" /></div>
            </template>
        </template>
    </XHoverCard>
</template>
