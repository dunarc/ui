import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { toMarkdown } from './markdown';
import { parseGuide } from './parse';

const page = (name: string, links = {}) => toMarkdown({ title: 'Page', name, guide: parseGuide(readFileSync(`registry/x/${name}/${name}.md`, 'utf8'), { component: true, links }) });

it('writes a component page with its install command, code and tables', () => {
    const text = page('drawer', { XDialog: '/components/dialog' });

    expect(text.startsWith('# Page\n\nA panel that slides in from the side')).toBe(true);
    expect(text).toContain('## Install\n\n```bash\nnpx dunarc add drawer\n```\n\n## Use\n\n```vue\n<script setup');
    expect(text).toContain('## Props\n\n| Prop | Purpose | Default |\n| --- | --- | --- |\n| `title`, `description` |');
    expect(text).toContain('[XDialog](https://ui.dunarc.com/components/dialog.md)');
});

it('only adds .md to pages that have a Markdown version', () => {
    const guide = parseGuide('# A\n\nSee [a](/create), [b](/docs/themes), [c](/docs), [e](/starter-kits/saas), [f](/starter-kits/saas/docs/teams) and [d](https://example.com).');

    expect(toMarkdown({ title: 'A', guide })).toContain('See [a](https://ui.dunarc.com/create), [b](https://ui.dunarc.com/docs/themes.md), [c](https://ui.dunarc.com/docs.md), [e](https://ui.dunarc.com/starter-kits/saas), [f](https://ui.dunarc.com/starter-kits/saas/docs/teams.md) and [d](https://example.com).');
});
