<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XInput } from '@/components/x/input';
import { XKbd, XKbdGroup } from '@/components/x/kbd';
import { XProgress } from '@/components/x/progress';
import { XSwitch } from '@/components/x/switch';
import HomeCard from './HomeCard.vue';
import MiniCalendar from './MiniCalendar.vue';
import MiniLine from './MiniLine.vue';
import { people as cast } from '../components/media';

/** Enough copies to fill the height, twice, for a loop without a gap. */
const COPIES = 4;
</script>

<template>
    <div inert class="relative h-155 overflow-hidden border-y border-border bg-card/50 text-sm select-none">
        <div class="absolute -top-60 left-1/2 -ml-212.5 grid w-425 -rotate-14 -skew-x-8 grid-cols-5 items-start gap-7 *:flex *:animate-climb *:flex-col *:items-start *:even:direction-reverse **:data-set:flex **:data-set:w-full **:data-set:flex-col **:data-set:items-start **:data-set:gap-6.5 **:data-set:pb-6.5">
            <div>
                <div v-for="copy in COPIES" :key="copy" data-set>
                    <XButton>Save changes</XButton><XBadge tone="success">Paid</XBadge><XCheckbox :model-value="true" label="I agree" /><XButton severity="danger">Delete</XButton>
                    <span class="flex items-center gap-2.5"><XAvatar size="sm" colorful decorative name="Ada Okafor" :src="cast.ada.src" />Ada Okafor</span><XSwitch :model-value="true" aria-label="Example" /><XInput label="Name" model-value="Acme Ltd" autocomplete="off" />
                </div>
            </div>
            <div>
                <div v-for="copy in COPIES" :key="copy" data-set>
                    <HomeCard class="w-full" title="526 sessions"><MiniLine class="h-15!" /></HomeCard><XKbdGroup><XKbd>⌘</XKbd><XKbd>K</XKbd></XKbdGroup><XButton severity="secondary">Cancel</XButton><XBadge tone="danger">Overdue</XBadge><XSwitch :model-value="false" label="Emails" /><XButton size="sm">Add customer</XButton><XButton loading>Saving</XButton>
                </div>
            </div>
            <div>
                <div v-for="copy in COPIES" :key="copy" data-set>
                    <XInput label="Amount" model-value="$1,250.00" autocomplete="off" /><XBadge tone="info">Sent</XBadge><XButton severity="secondary">Next</XButton><span class="flex items-center gap-2.5"><XAvatar size="sm" colorful decorative name="Grace Nwosu" :src="cast.grace.src" />Grace Nwosu</span>
                    <HomeCard class="w-full" title="Saved"><p class="text-[0.8125rem] text-muted-foreground">Invoice sent to Acme Ltd.</p></HomeCard><XInput label="Email" model-value="ada@example" autocomplete="off" error="Enter a valid email address." />
                </div>
            </div>
            <div>
                <div v-for="copy in COPIES" :key="copy" data-set>
                    <XCheckbox :model-value="true" label="Remember me" /><XButton>Get started</XButton><XBadge>Draft</XBadge><HomeCard class="w-full"><MiniCalendar /></HomeCard><XSwitch :model-value="true" aria-label="Example" /><XBadge tone="warning">Late</XBadge>
                </div>
            </div>
            <div>
                <div v-for="copy in COPIES" :key="copy" data-set>
                    <XButton severity="secondary">Export</XButton><XInput label="Search" placeholder="Search customers" autocomplete="off"><template #leading><Search :stroke-width="1.5" /></template></XInput><XBadge tone="success">Live</XBadge><XButton disabled>Publish</XButton>
                    <HomeCard class="w-full" title="Storage"><XProgress label="Storage" :value="70" /></HomeCard><span class="flex items-center gap-2.5"><XAvatar size="sm" colorful decorative name="Chioma Eze" :src="cast.chioma.src" />Chioma</span>
                </div>
            </div>
        </div>
    </div>
</template>
