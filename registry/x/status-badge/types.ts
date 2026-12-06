export type XStatusColour = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/** What the backend sends for a status. */
export type XStatus = { label: string; colour: XStatusColour; value?: string | number };
