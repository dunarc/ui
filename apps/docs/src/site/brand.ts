import { ref, watch } from 'vue';
import { brandVars } from '../../../../packages/cli/src/theme';

export const brandColours = [
    { name: 'Black and white', value: '' },
    { name: 'Blue', value: '#4f8cff' },
    { name: 'Green', value: '#2fbf71' },
    { name: 'Orange', value: '#ff7a33' },
    { name: 'Pink', value: '#f06aa6' },
    { name: 'Gold', value: '#c9a66b' },
];

/** The colour a visitor picked for the whole site. Blank is the site's own black and white. */
export const brand = ref('');

const rules = (selector: string, vars: Record<string, string>) => `${selector}{${Object.entries(vars).map(([name, value]) => `--${name}:${value}`).join(';')}}`;

let style: HTMLStyleElement | undefined;

watch(brand, (colour) => {
    style ??= document.head.appendChild(document.createElement('style'));

    const { light, dark } = brandVars(colour || '#000000');

    // The extra :root wins over theme.css, wherever the bundler puts it.
    style.textContent = colour ? rules(':root:root:root', { ...light, glow: colour }) + rules(':root:root.dark', dark) : '';
});
