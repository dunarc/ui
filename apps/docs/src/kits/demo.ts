/** A place in a picture that opens another screen: left, top, width and height in the picture's own pixels. */
export type Spot = { to: string; label: string; box: [number, number, number, number] };
export type Screen = { name: string; title: string; label?: string; spots: Spot[]; /** Its places on a phone. Screens without them only have a desktop picture. */ phone?: Spot[] };

export const desktopSize = { width: 1440, height: 900 };
export const phoneSize = { width: 390, height: 844 };

const menu: Spot[] = [
    { to: 'overview', label: 'Overview', box: [12, 164, 231, 40] },
    { to: 'projects', label: 'Projects', box: [12, 208, 231, 40] },
    { to: 'members', label: 'Members', box: [12, 252, 231, 40] },
    { to: 'activity', label: 'Activity', box: [12, 296, 231, 40] },
    { to: 'plans', label: 'Billing', box: [12, 340, 231, 40] },
];
const tabs: Spot[] = [
    { to: 'overview', label: 'Overview', box: [10, 784, 76, 56] },
    { to: 'projects', label: 'Projects', box: [88, 784, 76, 56] },
];

/** The screens of the SaaS kit's demo, in order. */
export const demoScreens: Screen[] = [
    { name: 'overview', title: 'Overview', spots: menu, phone: tabs },
    { name: 'projects', title: 'Projects', spots: [...menu, { to: 'board', label: 'Show as a board', box: [1300, 247, 95, 34] }, { to: 'project', label: 'Open a project', box: [330, 330, 200, 48] }], phone: tabs },
    { name: 'board', title: 'Projects as a board', label: 'Board', spots: [...menu, { to: 'projects', label: 'Show as a list', box: [1205, 247, 90, 34] }, { to: 'project', label: 'Open Brand refresh', box: [585, 508, 255, 150] }] },
    { name: 'project', title: 'A project', spots: menu, phone: tabs },
    { name: 'activity', title: 'Activity', spots: menu },
    { name: 'members', title: 'Members', spots: [{ to: 'overview', label: 'Close settings', box: [1066, 46, 38, 38] }] },
    { name: 'plans', title: 'Plans', spots: menu, phone: tabs },
    { name: 'admin', title: 'Owner admin', spots: [{ to: 'overview', label: 'Back to the app', box: [12, 68, 231, 48] }] },
    { name: 'sign-in', title: 'Sign-in', spots: [{ to: 'overview', label: 'Sign in', box: [117, 634, 400, 44] }], phone: [{ to: 'overview', label: 'Sign in', box: [20, 600, 350, 50] }] },
];
