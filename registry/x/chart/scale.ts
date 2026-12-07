import type { XChartItem, XChartSeries } from './types';

/** Round numbers that cover the data and always include zero, so heights stay honest. Whole data gets whole steps: there are no 2.5 customers. */
export function niceTicks(values: number[], count = 4): number[] {
    const [low, high] = [Math.min(0, ...values), Math.max(0, ...values)];
    const rough = (high - low || 1) / count;
    const whole = values.every(Number.isInteger);
    const power = Math.max(whole ? 1 : 0, 10 ** Math.floor(Math.log10(rough)));
    const step = power * ([1, 2, 2.5, 5, 10].find((size) => size * power >= rough * 0.999 && (!whole || Number.isInteger(size * power))) ?? 10);
    const first = Math.floor(low / step);
    const last = Math.max(first + 1, Math.ceil(high / step - 1e-9));

    return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)));
}

/** Evenly spaced labels that fit the width, always including the newest. */
export function labelTicks(length: number, width: number, room = 72): number[] {
    const step = Math.max(1, Math.ceil(length / Math.max(1, Math.floor(width / room))));

    return Array.from({ length }, (_, index) => index).filter((index) => (length - 1 - index) % step === 0);
}

const SERIES_COLORS = 8;

export function seriesColors(series: Pick<XChartSeries, 'color'>[]): string[] {
    return series.map((item, index) => item.color ?? (series.length === 1 ? 'var(--primary-ink)' : index < SERIES_COLORS ? `var(--chart-${index + 1})` : 'var(--muted-foreground)'));
}

/** Keeps the given order, and adds up what does not fit as "Other". */
export function foldItems(items: XChartItem[], max: number): XChartItem[] {
    if (items.length <= max) {
        return items;
    }

    const rest = items.slice(max - 1);

    return [...items.slice(0, max - 1), { label: 'Other', value: rest.reduce((total, item) => total + item.value, 0), color: 'var(--muted-foreground)' }];
}

const full = new Intl.NumberFormat('en');
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export const formatNumber = (value: number): string => full.format(value);
export const formatAxis = (value: number): string => (Math.abs(value) >= 10_000 ? compact : full).format(value);
