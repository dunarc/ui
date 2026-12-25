import type { XOption } from '@/components/x/combobox';

let zones: XOption[] | null = null;

/** Writes an offset such as GMT+1 as UTC+1, with a real minus sign. */
function offset(zone: string, date: Date): string {
    const name =
        new Intl.DateTimeFormat('en-US', {
            timeZone: zone,
            timeZoneName: 'shortOffset',
        })
            .formatToParts(date)
            .find((part) => part.type === 'timeZoneName')?.value ?? 'GMT';

    return name === 'GMT'
        ? 'UTC'
        : name.replace('GMT', 'UTC').replace('-', '−');
}

/** A short name such as EST, where the browser has one. */
function abbreviation(zone: string, date: Date): string | null {
    const name = new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        timeZoneName: 'short',
    })
        .formatToParts(date)
        .find((part) => part.type === 'timeZoneName')?.value;

    return name && /^[A-Z]{2,5}$/.test(name) ? name : null;
}

/**
 * Every time zone the browser knows, as options such as "Lagos (WAT, UTC+1)", grouped by region.
 * The value is the IANA name, such as Africa/Lagos, which Laravel's `timezone` rule accepts.
 */
export function timeZoneOptions(): XOption[] {
    if (zones) {
        return zones;
    }

    const now = new Date();

    zones = Intl.supportedValuesOf('timeZone').map((zone) => {
        const [region, ...rest] = zone.split('/');
        const city = (rest.at(-1) ?? region).replaceAll('_', ' ');
        const short = abbreviation(zone, now);
        const utc = offset(zone, now);

        return {
            value: zone,
            label: `${city} (${short ? `${short}, ` : ''}${utc})`,
            group: rest.length > 0 ? region : 'Other',
            keywords: `${zone} ${short ?? ''} ${utc}`,
        };
    });

    return zones;
}

/** The time zone this device is set to, such as Africa/Lagos. */
export function deviceTimeZone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
