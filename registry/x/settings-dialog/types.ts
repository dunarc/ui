import type { Component } from 'vue';
import type { XTone } from '@/components/x/lib/tone';

export type XSettingsItem = {
    /** Names the section. It is the value of v-model:section, and the name of the slot that draws it. */
    id: string;
    label: string;
    /** One line under the section's title. */
    description?: string;
    icon?: Component;
    /** The section's own address. The link opens in a new tab with ⌘ or Ctrl, and a plain click only changes the section. */
    href?: string;
    /** Small number or word after the label, such as a member count or the plan. */
    badge?: string | number;
    badgeTone?: XTone;
    /** More words that find this section in the search, such as "password" for Security. */
    keywords?: string[];
};

export type XSettingsGroup = { label?: string; items: XSettingsItem[] };
