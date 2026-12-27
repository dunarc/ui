-- People who want to hear when DunarcUI Pro is ready. Run this once in the Cloudflare D1 console.
CREATE TABLE IF NOT EXISTS pro_list (
    email TEXT PRIMARY KEY,
    plan TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS pro_list_created_at ON pro_list (created_at);
