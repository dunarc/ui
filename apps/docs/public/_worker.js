// The only code on ui.dunarc.com that runs on a server. Cloudflare Pages calls it for the paths in _routes.json.
// POST /api/pro-list saves an email address in the D1 database bound as LEADS. See RELEASING.md for the setup.

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"'.]{2,}$/;
const PLANS = ['developer', 'team'];
/** More than this in an hour is a script and not people, so the form waits. */
const HOURLY_LIMIT = 300;

const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function join(request, env) {
    if (request.method !== 'POST') {
        return reply(405, { error: 'method' });
    }

    // Asking for JSON makes a browser refuse this request from any other site.
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) {
        return reply(415, { error: 'type' });
    }

    const text = await request.text();
    let input;

    try {
        input = text.length <= 1000 ? JSON.parse(text) : null;
    } catch {
        input = null;
    }

    const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';

    if (email.length > 254 || !EMAIL.test(email)) {
        return reply(422, { error: 'email' });
    }

    // People cannot see this field, so only a script fills it in. It is told that all went well.
    if (input.website) {
        return reply(200, { ok: true });
    }

    const plan = PLANS.includes(input.plan) ? input.plan : null;

    try {
        const recent = await env.LEADS.prepare("SELECT COUNT(*) AS total FROM pro_list WHERE created_at > datetime('now', '-1 hour')").first('total');

        if (recent >= HOURLY_LIMIT) {
            return reply(429, { error: 'busy' });
        }

        // The answer is the same for an address that is on the list already, so nobody can look up who joined.
        await env.LEADS.prepare('INSERT INTO pro_list (email, plan) VALUES (?, ?) ON CONFLICT (email) DO NOTHING').bind(email, plan).run();
    } catch (error) {
        console.error('Could not save to the Pro list', error);

        return reply(503, { error: 'unavailable' });
    }

    return reply(200, { ok: true });
}

export default {
    async fetch(request, env) {
        return new URL(request.url).pathname === '/api/pro-list' ? join(request, env) : env.ASSETS.fetch(request);
    },
};
