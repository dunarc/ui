import { NAME } from './brand';
import { jsonIndent, read, readConfig, write } from './project';

export const clients = ['claude', 'cursor', 'vscode', 'codex'] as const;

export type Client = (typeof clients)[number];

export const clientNames: Record<Client, string> = { claude: 'Claude Code', cursor: 'Cursor', vscode: 'VS Code', codex: 'Codex' };

/** Without -y, npx waits for a yes that nobody can type. */
const start = { command: 'npx', args: ['-y', `${NAME}@latest`, 'mcp'] };

/**
 * Where each client keeps its servers. Cursor may start a server outside the project, so it is told the folder.
 * VS Code starts it in the workspace, and Claude Code says where the project is in CLAUDE_PROJECT_DIR.
 */
const files: Record<Exclude<Client, 'codex'>, { path: string; key: string; entry: { type?: string; command: string; args: string[] } }> = {
    claude: { path: '.mcp.json', key: 'mcpServers', entry: start },
    cursor: { path: '.cursor/mcp.json', key: 'mcpServers', entry: { type: 'stdio', ...start, args: [...start.args, '--cwd', '${workspaceFolder}'] } },
    vscode: { path: '.vscode/mcp.json', key: 'servers', entry: { type: 'stdio', ...start } },
};

export type Setup = {
    client: Client;
    /** The file that was looked at. Codex keeps its own outside the project. */
    path: string;
    /** 'paste' means you add the text yourself, because the file was left alone. */
    status: 'written' | 'unchanged' | 'paste';
    /** What to paste. */
    text?: string;
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Adds the server to one client's file, and leaves everything else in it as it was. */
export function setUpClient(cwd: string, client: Client, allowAdd = false): Setup {
    const extra = allowAdd ? ['--allow-add'] : [];
    if (client === 'codex') {
        return { client, path: '~/.codex/config.toml', status: 'paste', text: `[mcp_servers.${NAME}]\ncommand = "${start.command}"\nargs = ${JSON.stringify([...start.args, ...extra]).replaceAll(',', ', ')}` };
    }

    const { path, key, entry: usual } = files[client];
    // Straight after "mcp", before anything such as --cwd.
    const entry = { ...usual, args: usual.args.toSpliced(start.args.length, 0, ...extra) };
    const content = read(cwd, path);
    let json: unknown;

    try {
        json = content?.trim() ? JSON.parse(content) : {};
    } catch {
        // VS Code allows comments and trailing commas, which rewriting would lose.
        json = undefined;
    }

    if (!isObject(json) || !isObject(json[key] ?? {})) {
        return { client, path, status: 'paste', text: JSON.stringify({ [key]: { [NAME]: entry } }, null, 4) };
    }

    const servers = (json[key] ?? {}) as Record<string, unknown>;

    if (JSON.stringify(servers[NAME]) === JSON.stringify(entry)) {
        return { client, path, status: 'unchanged' };
    }

    const indent = /^([ \t]+)"/m.exec(content ?? '')?.[1] ?? jsonIndent(readConfig(cwd)?.indent);

    write(cwd, path, `${JSON.stringify({ ...json, [key]: { ...servers, [NAME]: entry } }, null, indent)}\n`);

    return { client, path, status: 'written' };
}
