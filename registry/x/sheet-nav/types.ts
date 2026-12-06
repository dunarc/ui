import type { Component } from 'vue';

export type XSheetNavItem = { value: string; label: string; icon?: Component; /** Opens a page instead of only changing the value. */ href?: string };
