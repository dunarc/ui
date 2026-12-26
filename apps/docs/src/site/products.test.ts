import { describe, expect, it } from 'vitest';
import { icons } from '../icons/data';
import { routes } from '../routes';
import { iconCount, latest, products } from './products';

describe('the Products menu', () => {
    it('gives the real number of icons', () => {
        expect(iconCount).toBe(icons.length);
    });

    it('only links to pages that exist', () => {
        const paths = routes.flatMap((route) => [route, ...(route.children ?? [])]).map((route) => route.path);

        for (const { href } of [...Object.values(products), latest]) {
            expect(paths).toContain(href);
        }
    });
});
