// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { compileScript, compileTemplate, parse } from 'vue/compiler-sfc';

// Charts and a few others cannot be drawn in jsdom, and the type checker accepts templates that Vue cannot compile.
it('compiles every component', () => {
    const files = readdirSync(import.meta.dirname, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.vue'));

    const broken = files.filter((file) => {
        try {
            const { descriptor, errors } = parse(readFileSync(join(import.meta.dirname, file), 'utf8'), { filename: file });

            if (errors.length || !descriptor.template) {
                return errors.length > 0;
            }

            const bindings = descriptor.scriptSetup ? compileScript(descriptor, { id: file, fs: { fileExists: () => false, readFile: () => undefined } }).bindings : undefined;

            return compileTemplate({ id: file, filename: file, source: descriptor.template.content, compilerOptions: { bindingMetadata: bindings, expressionPlugins: ['typescript'] } }).errors.length > 0;
        } catch (error) {
            return !String(error).includes('Failed to resolve');
        }
    });

    expect(files.length).toBeGreaterThan(100);
    expect(broken).toEqual([]);
});
