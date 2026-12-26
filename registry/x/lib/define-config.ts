import type { Component } from 'vue';
import type { XBackgroundFade } from './background';
import type { XIconSet } from './icons';

type Side = 'top' | 'right' | 'bottom' | 'left';
type Align = 'start' | 'center' | 'end';
type Position = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** Default props for every use of a component. A prop on the component itself still wins. */
export type XComponentDefaults = {
    accordion?: { variant?: 'lines' | 'boxes' };
    activityFeed?: {
        emptyText?: string;
        /** A heading for each day, such as Today or Dec 5. */
        groupByDay?: boolean;
        /** Follows the name of the person reading. */
        youText?: string;
        /** `timeline` joins the pictures with a line. `compact` suits phones: no line, and the context beside the time. */
        variant?: 'timeline' | 'compact' | 'list';
    };
    avatar?: { size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'; shape?: 'circle' | 'square' };
    audioPlayer?: {
        variant?: 'card' | 'compact' | 'inline' | 'note' | 'bar';
        /** Shows the shape of the sound. Without it, a plain line. */
        wave?: boolean;
        /** A button that saves the file. */
        download?: boolean;
        autoplay?: boolean;
        loop?: boolean;
        /** What the browser reads before someone presses play. */
        preload?: 'none' | 'metadata' | 'auto';
        speeds?: number[];
        /** Keeps the speed for the next file, on this device. */
        rememberSpeed?: boolean;
        /** Seconds that the back and forward buttons move. */
        step?: number;
        /** The words on it, such as `{ download: 'Save' }`. See XAudioLabels. */
        labels?: Partial<
            Record<'play' | 'pause' | 'back' | 'forward' | 'seek' | 'position' | 'speed' | 'download' | 'more' | 'less' | 'close' | 'loading' | 'failed' | 'retry', string>
        >;
    };
    avatarField?: {
        variant?: 'row' | 'setting' | 'centered' | 'drop-zone' | 'logo' | 'cover' | 'presets';
        /** `studio` adds the picture at three sizes, a zoom slider and a quarter turn to the crop window. */
        cropStyle?: 'simple' | 'studio';
        /** The outline of the `setting` look: `circle` for a person, `square` for a team or a company. */
        shape?: 'circle' | 'square';
        /** Largest picture, in megabytes. */
        maxSize?: number;
        /** Smallest picture, in pixels across. */
        minPixels?: number;
    };
    badge?: { variant?: 'soft' | 'solid' | 'outline' };
    bottomSheet?: { size?: 'sm' | 'md' | 'lg' | 'full' };
    button?: { size?: 'xs' | 'sm' | 'md' | 'lg'; shape?: 'default' | 'pill' };
    chatActions?: {
        /** Shows "Try again". */
        retry?: boolean;
        /** Other ways to try again, such as `{ label: 'Shorter', value: 'shorter' }`. */
        retries?: { label: string; value: string; icon?: Component }[];
        /** Shows the thumbs. */
        rate?: boolean;
    };
    chatArtifact?: {
        /** Lets people pick words and ask for a change to them. */
        askable?: boolean;
        /** Shows "Use this one" on an older version. */
        restorable?: boolean;
        /** Shows "Ask to fix it" when a preview breaks. */
        fixable?: boolean;
        /** Marks the lines that are new since the version before. */
        changes?: boolean;
        download?: boolean;
        /** The button that fills the page. */
        expandable?: boolean;
        /** The words on it, such as `{ preview: 'Page' }`. See XChatArtifactLabels. */
        labels?: Partial<Record<'version' | 'open' | 'making' | 'lines' | 'line' | 'choose' | 'view' | 'preview' | 'code' | 'copy' | 'copied' | 'download' | 'expand' | 'shrink' | 'close' | 'back' | 'writing' | 'older' | 'newest' | 'restore' | 'ask' | 'send' | 'broken' | 'brokenAt' | 'fix' | 'seeCode', string>>;
    };
    chatHistory?: {
        /** What the menu of a chat offers. */
        actions?: ('rename' | 'pin' | 'share' | 'delete')[];
        /** The search field. */
        search?: boolean;
        /** The button for a new chat. */
        create?: boolean;
        /** Slides in from the side below 1024 pixels, in place of standing beside the chat. */
        drawer?: boolean;
        /** How long a deleted chat can be brought back, in milliseconds. 0 deletes at once. */
        undo?: number;
        /** The words on it, such as `{ create: 'New question' }`. See XChatHistoryLabels. */
        labels?: Partial<Record<'title' | 'create' | 'search' | 'clear' | 'pinned' | 'today' | 'yesterday' | 'week' | 'month' | 'options' | 'rename' | 'name' | 'pin' | 'unpin' | 'share' | 'delete' | 'deleted' | 'undo' | 'busy' | 'unread' | 'loading' | 'noResults' | 'emptyTitle' | 'emptyText' | 'failed' | 'retry', string>>;
    };
    chatMessage?: {
        /** Copy, try again and the thumbs under an answer. */
        actions?: boolean;
        /** Lets people change their question. */
        editable?: boolean;
    };
    chatQuestion?: {
        /** Adds "Something else" to every question. */
        other?: boolean;
        /** Shows Skip. */
        skippable?: boolean;
        /** The words on it, such as `{ skip: 'Not now' }`. See XChatQuestionLabels. */
        labels?: Partial<Record<'suggested' | 'other' | 'otherPlaceholder' | 'back' | 'skip' | 'next' | 'send' | 'sendCount' | 'sending' | 'progress' | 'answered' | 'skipped' | 'allSkipped', string>>;
    };
    chatVersions?: {
        /** The words on the arrows, such as `{ progress: '{current}/{total}' }`. See XChatVersionsLabels. */
        labels?: Partial<Record<'group' | 'previous' | 'next' | 'progress', string>>;
        /** The words on XChatChoice, such as `{ choose: 'Pick {letter}' }`. See XChatChoiceLabels. */
        choiceLabels?: Partial<Record<'group' | 'answer' | 'choose' | 'chosen', string>>;
    };
    code?: { lineNumbers?: boolean; /** Lines to show before a "Show all" button. */ collapse?: number };
    colorPicker?: { swatches?: string[]; placeholder?: string };
    commentBox?: { placeholder?: string; submitText?: string; /** Shows the paperclip for files. */ attach?: boolean };
    confirm?: { confirmLabel?: string; cancelLabel?: string; position?: Position };
    confirmPopup?: { confirmLabel?: string; cancelLabel?: string; side?: Side; align?: Align };
    datePicker?: { hourCycle?: '12' | '24'; minuteStep?: number; /** Months shown side by side for a range on wide screens. */ months?: 1 | 2 };
    dialog?: { size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'; /** `compose` puts the buttons in a bar along the bottom, for making something. */ variant?: 'default' | 'compose' };
    dotGrid?: {
        /** Space between the dots, in pixels. */
        gap?: number;
        /** Radius of each dot, in pixels. */
        size?: number;
        /** How strong the dots are, from 0 to 1. */
        opacity?: number;
        /** Some dots near the middle glow and slowly breathe. */
        glow?: boolean;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    drawer?: { side?: 'left' | 'right'; size?: 'sm' | 'md' | 'lg'; /** A gap around it, in place of filling the edge of the screen. */ floating?: boolean };
    dropdownMenu?: { side?: Side; align?: Align };
    emojiPicker?: {
        /** Groups of your own before the others, such as your logo and team faces. */
        custom?: { title: string; emojis: { emoji: string; name: string; words?: string; src?: string }[] }[];
        /** The search field. */
        search?: boolean;
        /** The row of kinds. */
        kinds?: boolean;
        /** The button for skin tones. */
        tones?: boolean;
        /** The name of the emoji under the pointer, at the bottom. */
        preview?: boolean;
        /** How many recently used ones to remember, or 0 for none. */
        recent?: number;
        /** How many are in a row. */
        columns?: number;
        /** Off, it stays open so people can pick a few. */
        closeOnPick?: boolean;
        side?: Side;
        align?: Align;
        /** The words on it, such as `{ search: 'Find' }`. See XEmojiPickerLabels. */
        labels?: Partial<Record<'title' | 'search' | 'kinds' | 'recent' | 'smileys' | 'people' | 'nature' | 'food' | 'travel' | 'activities' | 'objects' | 'symbols' | 'flags' | 'tone' | 'found' | 'foundOne' | 'none' | 'noneHint', string>> & { tones?: string[] };
    };
    emojiReactions?: {
        /** The emoji in the picker. */
        emojis?: { emoji: string; name: string }[];
        /** The plus in the picker, which opens every emoji. A list offers only those, and `false` takes it away. */
        more?: boolean | { emoji: string; name: string }[];
        /** One reaction each. */
        single?: boolean;
        /** How many show before the rest fold away. */
        max?: number;
        size?: 'sm' | 'md' | 'lg';
        /** The words on it, such as `{ add: 'React' }`. See XEmojiReactionsLabels. */
        labels?: Partial<Record<'reactions' | 'add' | 'pick' | 'more' | 'you' | 'others' | 'other' | 'show', string>>;
    };
    emptyState?: {
        /** The box around the icon. */
        iconVariant?: 'box' | 'frame' | 'soft' | 'gradient' | 'solid' | 'ring';
        pattern?: 'none' | 'circle' | 'square' | 'grid' | 'grid-check';
    };
    eyeTracker?: {
        shape?: 'square' | 'circle' | 'flower' | 'arch' | 'drop' | 'none';
        /** The color of the body. */
        color?: string;
        eyeColor?: string;
        /** The eyes go after the pointer. */
        follow?: boolean;
        /** Reads along in text fields, and shuts its eyes for a password. */
        fields?: boolean;
    };
    filePicker?: {
        title?: string;
        /** Largest file, in megabytes. */
        maxSize?: number;
        /** `large` is a bigger drop zone with a line to choose a file, for a page that is about one file, such as an import. */
        variant?: 'default' | 'large';
    };
    filterChips?: { addText?: string; clearText?: string; /** A filter's menu gets a search box from this many options. */ searchFrom?: number };
    flickerGrid?: {
        /** The width and height of each square, in pixels. */
        size?: number;
        /** Space between the squares, in pixels. */
        gap?: number;
        /** The share of squares that change each second, from 0 to 1. */
        chance?: number;
        /** The brightest a square gets, from 0 to 1. */
        opacity?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    glyphField?: {
        /** The size of the characters, in pixels. */
        fontSize?: number;
        /** The characters to pick from. */
        characters?: string;
        /** The colour of the characters, any CSS colour such as 'var(--primary)'. By default the text colour. */
        glow?: string;
        /** How much of the field shows where no light falls, from 0 to 1. */
        dim?: number;
        /** The pointer leaves a trail of light, and a click sends a ring out. */
        interactive?: boolean;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    horizonGrid?: {
        /** How far the grid is tilted back, in degrees. Higher lies flatter. */
        angle?: number;
        /** The width and height of each square, in pixels, before the tilt. */
        size?: number;
        /** How strong the lines are, from 0 to 1. */
        opacity?: number;
        /** Seconds for the grid to roll one square towards you. */
        speed?: number;
        /** Where it stays visible, besides the fade into the horizon it always has. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    hoverCard?: { side?: Side; align?: Align; /** Milliseconds. */ delay?: number };
    hoverGrid?: {
        /** The width and height of each square, in pixels. */
        size?: number;
        /** Milliseconds a square takes to fade after the pointer leaves it. */
        trail?: number;
        /** How strong the lines are, from 0 to 1. */
        opacity?: number;
        /** How strong the square under the pointer is, from 0 to 1. */
        squareOpacity?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    imageCompare?: {
        orientation?: 'horizontal' | 'vertical';
        /** The line follows the mouse, with no dragging. */
        follow?: boolean;
        /** The line moves a little when it first comes into view. */
        hint?: boolean;
        /** Width divided by height. */
        ratio?: number;
        /** Writes the two labels on the pictures. */
        showLabels?: boolean;
        /** The words on it, such as `{ before: 'Draft' }`. See XImageCompareLabels. */
        labels?: Partial<Record<'before' | 'after' | 'compare', string>>;
    };
    imageMarkup?: { size?: 'md' | 'lg' | 'xl' | 'full' };
    kpiTile?: {
        /** `default`, `hero` with the brand colour, or `inset` inside a card. */
        variant?: 'default' | 'hero' | 'inset';
        /** The number above the label. */
        valueFirst?: boolean;
        empty?: string;
    };
    kanban?: {
        /** The narrowest a column gets, in pixels. */
        columnWidth?: number;
        /** The number of cards beside each column's label. */
        counts?: boolean;
        /** A plus button on each column. */
        addable?: boolean;
    };
    lineGrid?: {
        /** The width and height of each square, in pixels. */
        size?: number;
        /** Squares to fill in, as [column, row] counted from 0 at the top left. */
        squares?: [number, number][];
        /** Dashed lines. true gives short dashes, or pass your own, such as '4 2'. */
        dashed?: boolean | string;
        /** How strong the lines are, from 0 to 1. Filled squares are half as strong. */
        opacity?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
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
        /** `page` has its own title above the grid. `panel` sits in one card with a sort menu and a footer. */
        variant?: 'page' | 'panel';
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
    playlist?: {
        variant?: 'list' | 'chips';
        labels?: Partial<Record<'list' | 'done' | 'locked', string>>;
    };
    popover?: { side?: Side; align?: Align };
    pricing?: {
        /** Three letters, such as NGN, in place of the region's currency. */
        currency?: string;
        /** The words on the plan cards, such as `{ upgrade: 'Go to {plan}' }`. See XPlanLabels. */
        labels?: Partial<
            Record<
                | 'current'
                | 'yours'
                | 'choose'
                | 'upgrade'
                | 'downgrade'
                | 'toMonthly'
                | 'toYearly'
                | 'perMonth'
                | 'perSeatMonth'
                | 'paidYearly'
                | 'free'
                | 'yearTotal'
                | 'monthTotal'
                | 'seatsYearTotal'
                | 'seatsMonthTotal',
                string
            >
        >;
        monthlyText?: string;
        yearlyText?: string;
        /** Beside Yearly. `{percent}` is filled in. */
        saveText?: string;
        /** The heading of the compare table's first column. */
        featureText?: string;
        includedText?: string;
        excludedText?: string;
    };
    progress?: { size?: 'sm' | 'md'; variant?: 'bar' | 'ring' | 'blocks' };
    pulseGrid?: {
        /** The width and height of each square, in pixels. */
        size?: number;
        /** How many squares are lit at a time. */
        count?: number;
        /** Seconds a square takes to light up and fade again. */
        duration?: number;
        /** Seconds before a square lights up again somewhere else. */
        pause?: number;
        /** How strong the lines are, from 0 to 1. */
        opacity?: number;
        /** How strong a lit square gets, from 0 to 1. */
        squareOpacity?: number;
        /** Dashed lines. true gives short dashes, or pass your own, such as '4 2'. */
        dashed?: boolean | string;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    saveBar?: {
        /** `sticky` floats at the bottom of the form it ends. `fixed` floats at the bottom of the window. `inline` is a plain row, such as a dialog footer. */
        position?: 'sticky' | 'fixed' | 'inline';
        /** ⌘S or Ctrl+S saves while there are changes. */
        shortcut?: boolean;
        /** The browser asks before leaving the page while there are changes. */
        guard?: boolean;
    };
    select?: { placeholder?: string };
    selectionBar?: {
        /** `fixed` floats at the bottom of the window. `sticky` floats at the bottom of the list it follows. */
        position?: 'fixed' | 'sticky';
    };
    separator?: { variant?: 'solid' | 'dashed' | 'dotted' };
    settingsDialog?: {
        title?: string;
        /** A search box above the menu. */
        search?: boolean;
        searchText?: string;
        emptyText?: string;
        closeText?: string;
        /** Names the button that goes back to the menu on phones. */
        backText?: string;
    };
    sidebar?: { /** `floating` puts the sidebar in a rounded panel on a tinted page, with no bar above the page. */ variant?: 'default' | 'floating' };
    signaturePad?: {
        /** People can type their name instead of drawing. */
        typing?: boolean;
        /** A drawing is saved as PNG or SVG. */
        format?: 'png' | 'svg';
        /** The inks to pick from. Dark colours, because the picture is made for white paper. */
        colors?: { value: string; label: string }[];
        /** The thickest the line gets, in pixels. */
        pen?: number;
        /** The font of a typed signature. */
        font?: string;
        /** The line to sign on. */
        guide?: boolean;
        /** Width divided by height. */
        ratio?: number;
        /** The words on it, such as `{ here: 'Sign here' }`. See XSignaturePadLabels. */
        labels?: Partial<Record<'draw' | 'type' | 'way' | 'here' | 'name' | 'undo' | 'clear' | 'ink' | 'signedBy' | 'signed' | 'empty', string>>;
    };
    slideConfirm?: {
        severity?: 'primary' | 'success' | 'danger';
        size?: 'sm' | 'md' | 'lg';
        /** The words besides the label, such as `{ done: 'Paid' }`. See XSlideConfirmLabels. */
        labels?: Partial<Record<'again' | 'loading' | 'done' | 'retry', string>>;
    };
    slider?: { /** Writes the value opposite the label. */ showValue?: boolean };
    starfield?: {
        /** Seconds for the nearest stars to rise across the sky once. The others take two and three times as long. */
        speed?: number;
        /** How far the sky shifts away from the pointer, per pixel the pointer moves. 0 turns it off. */
        parallax?: number;
        /** How strong the stars are, from 0 to 1. */
        opacity?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    starSwarm?: {
        /** How many stars. */
        count?: number;
        /** The largest star's extra radius, in pixels. Each is 1 pixel plus up to this. */
        size?: number;
        /** How strong the stars are, from 0 to 1. */
        opacity?: number;
        /** How far a star's glow spreads near the pointer, in pixels. */
        glow?: number;
        /** How fast the stars drift, in pixels per sixtieth of a second. */
        speed?: number;
        /** How close to the pointer a star feels it, in pixels. */
        reach?: number;
        /** attract pulls stars to the pointer, repel pushes them away. */
        pull?: 'attract' | 'repel';
        /** How strongly the pointer pulls or pushes. */
        strength?: number;
        /** What stars do when they touch: pass through, bounce apart, or merge into a bigger star. */
        collide?: 'none' | 'bounce' | 'merge';
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    statusBadge?: { scheme?: 'light' | 'solid' | 'outline' | 'dot' | 'pulse'; size?: 'sm' | 'md' };
    stepPlayer?: {
        variant?: 'dots' | 'bars' | 'list';
        /** Milliseconds for each step. */
        duration?: number;
        /** Plays once it is on the page. */
        autoplay?: boolean;
        /** Goes back to the first step after the last. */
        loop?: boolean;
        /** Waits while the pointer or the keyboard is on the content. */
        pauseOnHover?: boolean;
        /** The play button. */
        controls?: boolean;
        /** Back and next buttons. */
        arrows?: boolean;
        /** Writes "2 of 5" beside the dots. */
        showCount?: boolean;
        /** The most dots at once. */
        max?: number;
        size?: 'sm' | 'md' | 'lg';
        /** The words on it, such as `{ play: 'Start' }`. See XStepPlayerLabels. */
        labels?: Partial<Record<'player' | 'play' | 'pause' | 'again' | 'previous' | 'next' | 'step' | 'count', string>>;
    };
    stripes?: {
        /** Space between the lines, in pixels. */
        gap?: number;
        /** left leans the lines like \, right like /. */
        direction?: 'left' | 'right';
        /** Dashed lines. true gives long dashes, or pass your own, such as '8 4'. */
        dashed?: boolean | string;
        /** How strong the lines are, from 0 to 1. */
        opacity?: number;
        /** Line thickness, in pixels. */
        width?: number;
        /** Where it stays visible: everywhere, the middle, away from the edges, or the top or bottom. */
        fade?: XBackgroundFade;
        /** Clears a soft area in the middle, so text over the background stays easy to read. */
        scrim?: boolean;
    };
    table?: {
        /** Bulk actions in a floating XSelectionBar instead of the strip above the rows. */
        selectionBar?: boolean;
        /** Filters as chips beside the search instead of the Filters button and its panel. */
        filterChips?: boolean;
        /** Leaves out the row with the search, filters and column buttons. */
        hideToolbar?: boolean;
    };
    tabs?: { variant?: 'pill' | 'underline' | 'ghost' };
    textarea?: { rows?: number; /** The note at the end of the toolbar. */ toolbarHint?: string };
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
    videoPlayer?: {
        /** Seconds before the next video starts. 0 waits for a press. */
        nextDelay?: number;
        autoplay?: boolean;
        muted?: boolean;
        loop?: boolean;
        /** What the browser reads before someone presses play. */
        preload?: 'none' | 'metadata' | 'auto';
        speeds?: number[];
        /** Keeps the speed for the next video, on this device. */
        rememberSpeed?: boolean;
        /** Seconds that the back and forward buttons and the arrow keys move. */
        step?: number;
        /** Milliseconds before the controls leave. */
        hideAfter?: number;
        /** Shape of the player, such as `16 / 9`. */
        ratio?: string;
        crossorigin?: 'anonymous' | 'use-credentials';
        /** The words on it, such as `{ resume: 'Continue' }`. See XVideoLabels. */
        labels?: Partial<Record<string, string>>;
    };
    wizard?: { /** In XWizardSteps, done steps are buttons that go back to them. */ clickable?: boolean };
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
