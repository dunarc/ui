import { BookOpen, Inbox, Layers, Settings, Tag, Send, FileText } from '@dunarc/icons';
import type { XNavGroup, XNavItem } from '@/components/x/nav-menu';

/** The docs menu the examples share. Select, the current page, is not the first child, so the path to it shows. */
export const items: XNavItem[] = [
    { label: 'Introduction', href: '/docs', icon: BookOpen },
    {
        label: 'Components',
        icon: Layers,
        children: [
            { label: 'Button', href: '/docs/button' },
            { label: 'Dialog', href: '/docs/dialog' },
            { label: 'Select', href: '/docs/select' },
            { label: 'Tooltip', href: '/docs/tooltip' },
        ],
    },
    { label: 'Settings', href: '/docs/settings', icon: Settings },
];

export const groups: XNavGroup[] = [{ items }];

export const inbox: XNavItem[] = [
    { label: 'Inbox', href: '/mail/inbox', icon: Inbox, badge: 12, badgeTone: 'primary' },
    { label: 'Drafts', href: '/mail/drafts', icon: FileText, badge: 3 },
    { label: 'Sent', href: '/mail/sent', icon: Send },
    {
        label: 'Labels',
        icon: Tag,
        children: [
            { label: 'Clients', href: '/mail/labels/clients', badge: 'New', badgeTone: 'success' },
            { label: 'Invoices', href: '/mail/labels/invoices' },
        ],
    },
];
