// Checks a starter kit app's routes against kit.json: each picked feature and option has its routes,
// and one that was not picked has none of its own.
// Usage: node tests/kit-routes.mjs kits/saas/kit.json routes.json [create flags]
import { readFileSync } from 'node:fs';

const [kitFile, routesFile, ...flags] = process.argv.slice(2);
const kit = JSON.parse(readFileSync(kitFile, 'utf8'));
const routes = new Set(JSON.parse(readFileSync(routesFile, 'utf8')).map((route) => route.name).filter(Boolean));
const flag = (name) => (flags.includes(name) ? flags[flags.indexOf(name) + 1] : undefined);
const features = (flag('--with') ?? '').split(',').filter((name) => name && name !== 'none');
const picked = { billing: flag('--billing'), 'dashboard-layout': flag('--dashboard-layout'), 'auth-layout': flag('--auth-layout') };

if (picked.billing && !features.includes('billing')) {
    features.push('billing');
}

// A feature brings the ones it cannot work without. Billing brings webhooks.
features.forEach((name) => (kit.features[name]?.requires ?? []).forEach((other) => features.includes(other) || features.push(other)));

const parts = [
    ...Object.entries(kit.features).map(([name, part]) => ({ name, part, on: features.includes(name) })),
    ...Object.entries(kit.choices).flatMap(([choice, { feature, default: initial, options }]) =>
        Object.entries(options).map(([option, part]) => ({
            name: `${choice}:${option}`,
            part,
            on: (picked[choice] ?? initial) === option && (!feature || features.includes(feature)),
        })),
    ),
    // Routes that need two features, such as the admin's payments with billing.
    ...Object.entries(kit.features).flatMap(([name, part]) =>
        Object.entries(part.with ?? {}).map(([other, together]) => ({
            name: `${name} with ${other}`,
            part: together,
            on: features.includes(name) && features.includes(other),
        })),
    ),
];
const wanted = new Set(parts.filter(({ on }) => on).flatMap(({ part }) => part.routes ?? []));
const problems = parts.flatMap(({ name, part, on }) =>
    (part.routes ?? []).flatMap((route) => {
        if (on && !routes.has(route)) {
            return [`${route} is missing, though ${name} was picked.`];
        }

        return !on && !wanted.has(route) && routes.has(route) ? [`${route} is there, though ${name} was not picked.`] : [];
    }),
);

if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exit(1);
}

console.log(`Routes: ${wanted.size} from the picked features, none from the others.`);
