import { datePresetLabels, datePresetRange } from '@/components/x/date-picker';
import type { XTableDatePreset, XTableDateValue } from './types';

export const datePresets: Record<XTableDatePreset, string> = { ...datePresetLabels, custom: 'Custom dates' };

export const defaultPresets: XTableDatePreset[] = ['last-7-days', 'last-30-days', 'this-month', 'custom'];

/** First and last day of a preset. Weeks start on Monday. The date picker does the counting, so both agree. */
export function presetRange(preset: XTableDatePreset, now = new Date()): XTableDateValue {
    return { preset, ...datePresetRange(preset === 'custom' ? 'today' : preset, now) };
}
