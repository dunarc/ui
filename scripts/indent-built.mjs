// Built JavaScript comes out of esbuild with 2 spaces. This re-indents it with 4, the project's rule,
// using ESLint's indent rule, so text inside strings, such as the files the CLI writes, stays exactly as it was.
// node scripts/indent-built.mjs dist/index.js
import stylistic from '@stylistic/eslint-plugin';
import { ESLint } from 'eslint';

const eslint = new ESLint({
    overrideConfigFile: true,
    ignore: false,
    fix: true,
    overrideConfig: [{ files: ['**/*.js'], plugins: { '@stylistic': stylistic }, rules: { '@stylistic/indent': ['error', 4, { SwitchCase: 1 }] } }],
});

const results = await eslint.lintFiles(process.argv.slice(2));

await ESLint.outputFixes(results);

const left = results.flatMap((result) => result.messages.map((message) => `${result.filePath}:${message.line}  ${message.message}`));

if (left.length > 0) {
    console.error(left.join('\n'));
    process.exit(1);
}
