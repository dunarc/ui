import {
    Apple,
    ArrowDown,
    ArrowLeft,
    ArrowsUpDown,
    ArrowUp,
    ArrowUpRight,
    AtSign,
    BadgeCheck,
    Ban,
    Bell,
    BellOff,
    BellRing,
    Bold,
    Brain,
    Building,
    Calendar,
    Camera,
    CapsLock,
    Captions,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeftRight,
    ChevronsRight,
    ChevronsUpDown,
    ChevronUp,
    Circle,
    CircleAlert,
    CircleCheck,
    CircleDashed,
    CircleHelp,
    CircleX,
    Clock,
    Close,
    Code,
    Columns,
    Copy,
    Crop,
    Download,
    Enter,
    Eraser,
    Eye,
    EyeOff,
    FileCode,
    FileIcon,
    FileImage,
    FileJson,
    FilePdf,
    FileSheet,
    FileText,
    FileWarning,
    Filter,
    Flag,
    FlipHorizontal,
    FlipVertical,
    Folder,
    FolderOpen,
    Globe,
    Hand,
    Heart,
    History,
    ImageIcon,
    ImagePlus,
    Images,
    Inbox,
    Info,
    Italic,
    LayoutGrid,
    LayoutList,
    Leaf,
    Lightbulb,
    Link,
    List,
    ListOrdered,
    Loader,
    Lock,
    Mail,
    MailOpen,
    Maximize,
    Menu,
    Mic,
    Minimize,
    Minus,
    Monitor,
    Moon,
    MoreHorizontal,
    MoreVertical,
    Music,
    PanelLeft,
    Paperclip,
    Pause,
    Pencil,
    PenLine,
    Phone,
    PictureInPicture,
    Pin,
    PinOff,
    Pipette,
    Plane,
    Play,
    Plus,
    Redo,
    Refresh,
    Replace,
    RotateBack,
    RotateForward,
    Search,
    SearchX,
    Settings,
    Share,
    ShieldQuestion,
    Shrink,
    SkipForward,
    Smile,
    SmilePlus,
    Sparkles,
    SpellCheck,
    Square,
    SquarePen,
    Star,
    Sun,
    Terminal,
    ThumbsDown,
    ThumbsUp,
    Translate,
    Trash,
    TrendingDown,
    TrendingUp,
    TriangleAlert,
    Trophy,
    Type,
    Undo,
    Upload,
    Volume,
    VolumeOff,
    Wand,
    Wrench,
    ZoomIn,
    ZoomOut,
} from '@dunarc/icons';
import type { Component } from 'vue';
import { xConfig } from '@/components/x/config';

/**
 * The icon each meaning draws. Components ask for a meaning, such as close or success,
 * and config.ts can point any of them at another icon, or all of them at another set.
 */
export const xDefaultIcons = {
    // Controls
    close: Close, // Dialog, Drawer, Alert, Toast, and more
    check: Check, // Checkbox, Combobox, Dropdown menu, Sheet nav, and more
    minus: Minus, // Checkbox (partly checked), Number field
    plus: Plus, // Number field, Autocomplete (create), Avatar field
    chevronDown: ChevronDown, // Accordion, Select, Phone input, Date picker, and more
    chevronUp: ChevronUp, // Audio player
    chevronLeft: ChevronLeft, // Pagination, Date picker, Value stepper, Asset gallery, and more
    chevronRight: ChevronRight, // Pagination, Date picker, Value stepper, Asset gallery, and more
    chevronsUpDown: ChevronsUpDown, // Sheet nav, Table (not sorted)
    slide: ChevronsRight, // Slide to confirm
    compare: ChevronsLeftRight, // Image compare
    compareVertical: ChevronsUpDown, // Image compare (up and down)
    arrowUp: ArrowUp, // Table (sorted up)
    arrowDown: ArrowDown, // Table (sorted down), Chat conversation (scroll down)
    arrowLeft: ArrowLeft, // Notifications (back from settings), Chat artifact (back to the chat)
    sort: ArrowsUpDown, // Table (sort button on phones)
    search: Search, // Combobox, Command palette, Search trigger, Table
    noResults: SearchX, // Table
    loading: Loader, // Input, Chat plan, Chat tool, Terminal
    more: MoreVertical, // Table row menu
    moreHorizontal: MoreHorizontal, // Breadcrumb (folded levels), Chat history
    filter: Filter, // Table
    columns: Columns, // Table
    menu: Menu, // Sidebar (phone)
    sidebar: PanelLeft, // Sidebar (collapse)
    list: LayoutList, // Sheet nav
    enter: Enter, // Command palette
    // Actions
    copy: Copy, // Code block, Terminal, Chat actions, Password, and more
    show: Eye, // Input, Password
    hide: EyeOff, // Input, Password
    locked: Lock, // Input (read only)
    delete: Trash, // Asset gallery, Avatar field, Media picker, Terminal
    upload: Upload, // File picker, Avatar field
    download: Download, // Asset gallery, Notifications
    refresh: Refresh, // AI summary, Chat actions, File picker (try again), Password (another)
    reset: RotateBack, // Image markup (start over), Terminal
    undo: Undo, // Image markup
    redo: Redo, // Image markup
    zoomIn: ZoomIn, // Asset gallery, Avatar field
    zoomOut: ZoomOut, // Asset gallery, Avatar field
    pickColor: Pipette, // Color picker
    capsLock: CapsLock, // Password
    primary: Star, // Media picker
    rename: Pencil, // Chat history, Chat message (edit)
    pin: Pin, // Chat history
    unpin: PinOff, // Chat history
    share: Share, // Chat history
    // Status
    info: Info, // Alert, Toast, Status badge
    success: CircleCheck, // Alert, Toast, Status badge, Password, and more
    verified: BadgeCheck, // Signature pad (signed)
    warning: TriangleAlert, // Alert, Toast, Status badge
    error: CircleAlert, // Alert, Toast, Input (status)
    blocked: Ban, // Status badge
    pending: CircleDashed, // Status badge
    waiting: Circle, // Chat plan, Terminal, Password
    failed: CircleX, // Chat plan, Terminal
    trendUp: TrendingUp, // KPI tile
    trendDown: TrendingDown, // KPI tile
    trendFlat: Minus, // KPI tile
    // Files and media
    file: FileIcon, // Asset gallery, Chat attachments, File picker
    fileText: FileText, // Asset gallery, Chat attachments, File picker
    fileSheet: FileSheet, // Chat attachments
    fileError: FileWarning, // File picker
    folder: Folder, // Empty state, Tree view
    folderOpen: FolderOpen, // Tree view
    fileCode: FileCode, // Tree view
    fileJson: FileJson, // Tree view
    fileImage: FileImage, // Tree view
    filePdf: FilePdf, // Tree view
    image: ImageIcon, // Empty state, File picker, Media picker, Avatar field
    images: Images, // Media picker
    addImage: ImagePlus, // Avatar field
    camera: Camera, // Avatar field
    video: Play, // Empty state
    play: Play, // Tour (clips), Step player, Video player, Audio player
    pause: Pause, // Tour (clips), Step player, Video player, Audio player
    audio: Music, // Empty state, Audio player
    skipBack: RotateBack, // Video player, Audio player
    skipForward: RotateForward, // Video player, Audio player
    volume: Volume, // Video player
    muted: VolumeOff, // Video player
    captions: Captions, // Video player
    pictureInPicture: PictureInPicture, // Video player
    fullScreen: Maximize, // Video player, Chat artifact
    exitFullScreen: Minimize, // Video player, Chat artifact
    code: Code, // Empty state, Chat artifact
    terminal: Terminal, // Code block, Terminal
    empty: Inbox, // Empty state, Table
    calendar: Calendar, // Date picker
    time: Clock, // Date picker
    grid: LayoutGrid, // Media library
    link: Link, // Media library
    replace: Replace, // Media library
    crop: Crop, // Media library
    rotate: RotateForward, // Media library
    flipHorizontal: FlipHorizontal, // Media library
    flipVertical: FlipVertical, // Media library
    // People and messages
    email: Mail, // Person preview, Notifications (mark unread)
    emailOpen: MailOpen, // Notifications (mark read)
    phone: Phone, // Person preview
    company: Building, // Person preview, Avatar field (logo)
    website: Globe, // Chat sources
    bell: Bell, // Notifications
    bellRing: BellRing, // Notifications (sound on)
    bellOff: BellOff, // Notifications (sound off)
    settings: Settings, // Notifications
    light: Sun, // Theme toggle
    dark: Moon, // Theme toggle
    system: Monitor, // Theme toggle
    // AI and drawing
    ai: Sparkles, // AI summary, AI writer
    improve: Wand, // AI writer
    spelling: SpellCheck, // AI writer
    shorter: Shrink, // AI writer
    translate: Translate, // AI writer
    reasoning: Brain, // Chat reasoning
    tool: Wrench, // Chat tool
    approval: ShieldQuestion, // Chat confirmation
    question: CircleHelp, // Chat question
    newChat: SquarePen, // Chat history
    addEmoji: SmilePlus, // Emoji reactions
    emojiRecent: History, // Emoji picker
    emojiSmileys: Smile, // Emoji picker
    emojiPeople: Hand, // Emoji picker
    emojiNature: Leaf, // Emoji picker
    emojiFood: Apple, // Emoji picker
    emojiTravel: Plane, // Emoji picker
    emojiActivities: Trophy, // Emoji picker
    emojiObjects: Lightbulb, // Emoji picker
    emojiSymbols: Heart, // Emoji picker
    emojiFlags: Flag, // Emoji picker
    skip: SkipForward, // Chat question
    good: ThumbsUp, // Chat actions
    bad: ThumbsDown, // Chat actions
    attach: Plus, // Chat prompt
    send: ArrowUp, // Chat prompt
    stop: Square, // Chat prompt
    microphone: Mic, // Voice input
    pen: PenLine, // Image markup
    erase: Eraser, // Signature pad
    arrow: ArrowUpRight, // Image markup
    box: Square, // Image markup
    circle: Circle, // Image markup
    text: Type, // Image markup
    mention: AtSign, // Comment box
    attachFile: Paperclip, // Comment box
    bold: Bold, // Textarea (toolbar)
    italic: Italic, // Textarea (toolbar)
    bulletList: List, // Textarea (toolbar)
    numberList: ListOrdered, // Textarea (toolbar)
} satisfies Record<string, Component>;

export type XIconName = keyof typeof xDefaultIcons;

/** Icons for some or all meanings, such as a whole set from another library. */
export type XIconSet = Partial<Record<XIconName, Component>>;

const { style: _style, strokeWidth: _strokeWidth, set, ...replaced } = xConfig.icons;

/** What each meaning draws in this project: the defaults, then the set, then single icons from config.ts. */
export const xIcons: Record<XIconName, Component> = { ...xDefaultIcons, ...set, ...replaced };
