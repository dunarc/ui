import type { Component } from 'vue';

export type XTabsItem = { value: string; label: string; icon?: Component; /** Small number after the label. */ count?: number; disabled?: boolean };
