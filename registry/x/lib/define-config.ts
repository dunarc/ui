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
    datePicker?: { hourCycle?: '12' | '24'; minuteStep?: number; /** Months shown side by side for a range on wide screens. */ months?: 1 | 2 };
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
    mediaLibrary?: {
        /** Files per page, and per "Load more". */
        perPage?: number;
        /** Largest upload, in megabytes. */
        maxSize?: number;
        /** Ratios for cropping a picture, such as ['free', '1:1', '4:5']. */
        ratios?: string[];
        /** Grid columns on the library page: one number, or one from each screen size up, such as { base: 2, md: 4, xl: 8 }. */
        columns?: number | { base?: number; sm?: number; md?: number; lg?: number; xl?: number };
    };
    money?: { /** Shown when there is no amount. */ empty?: string };
    navMenu?: {
        /** How children show they belong to their parent: a line, dots, curves, arrows, or a hooked arrow to the current page. */
        indicator?: 'line' | 'dots' | 'curve' | 'arrow' | 'hook';
        /** For curves and arrows: a branch to every child, or only the path to the current page. */
        branches?: 'all' | 'current';
    };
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
    themeToggle?: { /** How the new colours arrive: spreading from the button, sliding in from the left, fading, or at once. */ reveal?: 'circle' | 'slide' | 'fade' | 'none' };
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
    tour?: {
        /** 'dim' darkens the page round the element. 'none' only draws a ring and leaves the page usable. */
        spotlight?: 'dim' | 'none';
        /** How the card counts the steps: "2 of 5", dots or a thin bar. */
        progress?: 'text' | 'dots' | 'bar';
        /** Width of a card beside an element: pixels, or a CSS width such as '22rem'. */
        width?: number | string;
        /** Width of a card in the middle of the screen, such as a welcome step. */
        centerWidth?: number | string;
        /** Blurs the dimmed page as well. true blurs by 8 pixels, or give the pixels. */
        blur?: boolean | number;
    };
};

/** The icons inside the components. Each name, such as close or success, is one meaning; lib/icons.ts lists them all. */
export type XIconConfig = XIconSet & {
    /** 'duotone' adds a soft fill to the bigger icons, such as alerts, toasts and empty states. */
    style?: 'line' | 'duotone';
    strokeWidth?: number;
    /** A whole set, such as the Lucide map from npx dunarc add icons-lucide. Single icons above still win. */
    set?: XIconSet;
};

/** How much the components move. The visitor's reduced-motion setting always wins. */
export type XMotion = 'none' | 'subtle' | 'full';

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
    /** 'subtle' is calm and quick, 'full' is livelier, 'none' keeps only short fades. */
    motion?: XMotion;
    components?: XComponentDefaults;
};

/** Checks your settings, and fills in the ones you leave out. */
export function defineXConfig({ app, region, backdrop, icons, motion, components }: XConfig) {
    return {
        app: { name: 'Your app', linkComponent: 'a' as string | Component, ...app, logo: { lightMode: '', darkMode: '', ...app?.logo } },
        region: { country: 'US', currency: 'USD', ...region },
        backdrop: { blur: true, ...backdrop },
        icons: { style: 'line' as 'line' | 'duotone', strokeWidth: 1.5, ...icons },
        motion: motion ?? ('subtle' as XMotion),
        components: { ...components },
    };
}
