import { defineComponent, h, inject, type InjectionKey, type PropType, type VNodeChild } from 'vue';
import type { XNavIndicator, XNavItem } from './types';

export type XNavMenuContext = {
    indicator: () => XNavIndicator;
    /** Only the path to the current page gets a branch. */
    currentOnly: () => boolean;
    isActive: (item: XNavItem) => boolean;
    /** The item is the current page, or holds it somewhere below. */
    leadsToActive: (item: XNavItem) => boolean;
    isOpen: (key: string) => boolean;
    setOpen: (key: string, open: boolean) => void;
    navigate: (item: XNavItem) => void;
    /** The menu was given an action slot. */
    hasAction: () => boolean;
    action: (item: XNavItem) => VNodeChild;
};

export const navMenuKey: InjectionKey<XNavMenuContext> = Symbol('x-nav-menu');

export function useNavMenu(): XNavMenuContext {
    return inject(navMenuKey)!;
}

/** Draws the menu's action slot for one row, at any depth. */
export const RenderAction = defineComponent({
    inheritAttrs: false,
    props: { item: { type: Object as PropType<XNavItem>, required: true } },
    setup(props, { attrs }) {
        const menu = useNavMenu();

        return () => (menu.hasAction() ? h('div', attrs, [menu.action(props.item)]) : null);
    },
});
