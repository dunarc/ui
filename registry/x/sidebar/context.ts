import { inject, type InjectionKey, type Ref } from 'vue';

export type XSidebarContext = { open: Ref<boolean>; mobileOpen: Ref<boolean>; toggle: () => void };

export const sidebarKey: InjectionKey<XSidebarContext> = Symbol('x-sidebar');

/** Open state of the sidebar around this component. */
export function useSidebar(): XSidebarContext {
    const context = inject(sidebarKey);

    if (!context) {
        throw new Error('useSidebar needs an XSidebar around it.');
    }

    return context;
}
