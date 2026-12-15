import { spawn } from 'node:child_process';
import { add, commandsFor, type AddResult } from './commands';
import { publishedFile } from './merge';
import { NAME } from './brand';
import { readConfig } from './project';
import { resolveItems } from './registry';

/** Runs an installer and gives back what it printed. Rejects when it fails. */
export type Runner = (cwd: string, command: string[]) => Promise<string>;

/** Long enough for Composer on a slow connection, and not forever. */
const timeout = 5 * 60 * 1000;

/**
 * The installer must not touch the server's own input and output, which carry the protocol.
 * So it gets no input, and what it prints is collected.
 */
export const runQuietly: Runner = (cwd, [command, ...args]) =>
    new Promise((resolve, reject) => {
        const windows = process.platform === 'win32';
        const child = spawn(command!, windows ? args.map((arg) => `"${arg}"`) : args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], shell: windows, timeout, env: { ...process.env, COMPOSER_NO_INTERACTION: '1' } });
        let output = '';
        const collect = (chunk: Buffer) => (output = `${output}${chunk}`.slice(-2000));

        child.stdout.on('data', collect);
        child.stderr.on('data', collect);
        child.on('error', (error) => reject(new Error(error.message)));
        child.on('close', (status) => (status === 0 ? resolve(output) : reject(new Error(output.trim() || `It stopped with ${status ?? 'a timeout'}.`))));
    });

const list = (title: string, lines: string[]): string[] => (lines.length > 0 ? [`${title}:\n${lines.join('\n')}`] : []);

/** What `add` does, without ever replacing a file you edited, and reported as text. */
export async function addComponents(cwd: string, names: string[], version: string, run: Runner): Promise<{ text: string; failed: boolean }> {
    const result: AddResult = await add(cwd, names, {
        install: false,
        version,
        original: (source, from) => publishedFile(`${NAME}@${from}`, source),
        replace: () => false,
    });
    const installed: string[] = [];
    const failures: string[] = [];

    for (const command of commandsFor(cwd, readConfig(cwd)!, resolveItems(['core', ...names]))) {
        try {
            await run(cwd, command);
            installed.push(command.join(' '));
        } catch (error) {
            failures.push(`${command.join(' ')}\n${(error as Error).message}`);
        }
    }

    return {
        failed: failures.length > 0,
        text: [
            result.added.length > 0 ? `Added: ${result.added.join(', ')}` : 'Everything asked for was already in the project.',
            ...list('Files written', result.written),
            ...list('Merged with the edits made in this project', result.merged),
            ...list('Left as they are, because they were edited here', result.kept),
            ...list('Removed, because the library no longer uses them', result.removed),
            ...list('Ran', installed),
            ...list('Warnings', result.warnings),
            ...list('The files are in place, but this failed. Run it in the terminal', failures),
        ].join('\n\n'),
    };
}
