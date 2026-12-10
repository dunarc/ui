// Every file in the project is indented with 4 spaces. ESLint and Pint check the structure of the code;
// this checks everything they skip: JSON, CSS, HTML, Markdown, code samples inside strings,
// and the built files the packages ship. YAML keeps 2 spaces, as .editorconfig says.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const text = /\.(?:[cm]?js|[cm]?ts|vue|json|css|html|md|php|sh|svg)$/;

/** Every file in a built folder, such as packages/icons/dist. */
const walk = (folder) => readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(folder, entry.name)) : [join(folder, entry.name)]));

const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n');
const built = readdirSync('packages').map((name) => join('packages', name, 'dist')).filter(existsSync).flatMap(walk);
const files = [...tracked, ...built].filter((file) => text.test(file) && existsSync(file));

const problems = [];

for (const file of files) {
    readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, index) => {
            const indent = /^[ \t]*/.exec(line)[0];

            if (indent.includes('\t')) {
                problems.push(`${file}:${index + 1}  tab in the indent`);
            } else if (indent.length % 4 > 1 && line.trim() !== '') {
                // One space over is allowed: the stars of a /** */ comment, and the first column of a diff.
                problems.push(`${file}:${index + 1}  ${indent.length} spaces`);
            }
        });
}

if (problems.length > 0) {
    console.error(`These lines are not indented with 4 spaces:\n\n${problems.join('\n')}`);
    process.exit(1);
}

console.log(`Indentation: ${files.length} files use 4 spaces.`);
