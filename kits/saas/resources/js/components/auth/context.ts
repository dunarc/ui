import { inject, provide, type InjectionKey } from 'vue';

/** Whether a sign-in layout lines its headings up at the start or in the middle. */
export type AuthAlign = 'start' | 'center';

const alignKey: InjectionKey<AuthAlign> = Symbol('auth-align');

/** Called by each sign-in layout. */
export function provideAuthAlign(align: AuthAlign): void {
    provide(alignKey, align);
}

/** Used by the headings and notes on the sign-in pages. */
export function useAuthAlign(): AuthAlign {
    return inject(alignKey, 'start');
}
