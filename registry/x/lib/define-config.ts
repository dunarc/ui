import type { Component } from 'vue';
import type { XIconSet } from './icons';

type Side = 'top' | 'right' | 'bottom' | 'left';
type Align = 'start' | 'center' | 'end';
type Position = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** Default props for every use of a component. A prop on the component itself still wins. */
export type XComponentDefaults = {
    accordion?: { variant?: 'lines' | 'boxes' };
    avatar?: { size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' };
    badge?: { variant?: 'soft' | 'solid' | 'outline' };
    bottomSheet?: { size?: 'sm' | 'md' | 'lg' | 'full' };
    button?: { size?: 'xs' | 'sm' | 'md' | 'lg'; shape?: 'default' | 'pill' };
    code?: { lineNumbers?: boolean; /** Lines to show before a "Show all" button. */ collapse?: number };
    colorPicker?: { swatches?: string[]; placeholder?: string };
    confirm?: { confirmLabel?: string; cancelLabel?: string; position?: Position };
    confirmPopup?: { confirmLabel?: string; cancelLabel?: string; side?: Side; align?: Align };
    datePicker?: { hourCycle?: '12' | '24'; minuteStep?: number };
    dialog?: { size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' };
    drawer?: { side?: 'left' | 'right'; size?: 'sm' | 'md' | 'lg'; /** A gap around it, in place of filling the edge of the screen. */ floating?: boolean };
    dropdownMenu?: { side?: Side; align?: Align };
    emptyState?: {
        /** The box around the icon. */
        iconVariant?: 'box' | 'frame' | 'soft' | 'gradient' | 'solid' | 'ring';
        pattern?: 'none' | 'circle' | 'square' | 'grid' | 'grid-check';
    };
    filePicker?: { title?: string; /** Largest file, in megabytes. */ maxSize?: number };
    hoverCard?: { side?: Side; align?: Align; /** Milliseconds. */ delay?: number };
    imageMarkup?: { size?: 'md' | 'lg' | 'xl' | 'full' };
    /** Also the spinner inside buttons. */
    loader?: { variant?: 'dots' | 'ring' | 'spokes' | 'bars' | 'pulse' | 'bounce'; size?: 'sm' | 'md' | 'lg' };
    maskInput?: { /** Stands for each character still to type. */ slotChar?: string; /** Empties a half-filled field. */ clearIncomplete?: boolean };
    money?: { /** Shown when there is no amount. */ empty?: string };
    notifications?: {
        /** The sound for a new notification, until someone picks their own. */
        sound?: 'chime' | 'pop' | 'bell' | 'knock' | 'off';
        /** Where live alerts appear. */
        position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
        /** The look of the list. */
        list?: 'detailed' | 'compact' | 'minimal';
        /** The look of a live alert. */
        alert?: 'card' | 'compact' | 'accent';
        /** The bell's icon, such as BellRing from @dunarc/icons. */
        icon?: Component;
        /** Shown in place of the icon while the sound is off. Without it, the icon stays the same. */
        mutedIcon?: Component;
    };
    password?: { /** Where the rules for a new password show. */ requirements?: 'list' | 'popover' | 'none' };
    popover?: { side?: Side; align?: Align };
    progress?: { size?: 'sm' | 'md' };
    select?: { placeholder?: string };
    separator?: { variant?: 'solid' | 'dashed' | 'dotted' };
    slider?: { /** Writes the value opposite the label. */ showValue?: boolean };
    statusBadge?: { scheme?: 'light' | 'solid' | 'outline' | 'dot' | 'pulse'; size?: 'sm' | 'md' };
    tabs?: { variant?: 'pill' | 'underline' | 'ghost' };
    textarea?: { rows?: number };
    toast?: {
        position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
        /** Always a list, without hovering. */
        expand?: boolean;
        visibleToasts?: number;
        /** Milliseconds. */
        duration?: number;
        closeButton?: boolean;
    };
    tooltip?: { side?: Side; /** Milliseconds. */ delay?: number };
};

/** The icons inside the components. Each name, such as close or success, is one meaning; lib/icons.ts lists them all. */
export type XIconConfig = XIconSet & {
    /** 'duotone' adds a soft fill to the bigger icons, such as alerts, toasts and empty states. */
    style?: 'line' | 'duotone';
    strokeWidth?: number;
    /** A whole set, such as the Lucide map from npx dunarc add icons-lucide. Single icons above still win. */
    set?: XIconSet;
};

export type XConfig = {
    app?: {
        name?: string;
        /** Files for XAppLogo. Without them it writes the name. */
        logo?: { lightMode?: string; darkMode?: string };
        /** What links inside the app use: 'a', Inertia's Link or RouterLink. */
        linkComponent?: string | Component;
    };
    region?: {
        /** Two letters, such as NG. Phone inputs start here, and country lists show it first. */
        country?: string;
        /** Three letters, such as NGN. */
        currency?: string;
    };
    /** The layer behind dialogs, drawers and other panels. */
    backdrop?: { blur?: boolean };
    icons?: XIconConfig;
    components?: XComponentDefaults;
};

/** Checks your settings, and fills in the ones you leave out. */
export function defineXConfig({ app, region, backdrop, icons, components }: XConfig) {
    return {
        app: { name: 'Your app', linkComponent: 'a' as string | Component, ...app, logo: { lightMode: '', darkMode: '', ...app?.logo } },
        region: { country: 'US', currency: 'USD', ...region },
        backdrop: { blur: true, ...backdrop },
        icons: { style: 'line' as 'line' | 'duotone', strokeWidth: 1.5, ...icons },
        components: { ...components },
    };
}
