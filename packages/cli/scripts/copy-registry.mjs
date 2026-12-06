import { cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

cpSync(path('../../../registry'), path('../dist/registry'), {
    recursive: true,
    filter: (source) => !source.endsWith('.test.ts'),
});
