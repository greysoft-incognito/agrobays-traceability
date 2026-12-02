export const migrations: string[] = [
  `
  CREATE TABLE events (
    id TEXT PRIMARY KEY NOT NULL,
    type TEXT NOT NULL,
    stage TEXT NOT NULL,
    occurred_at TEXT NOT NULL,
    recorded_at TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    site_id TEXT,
    payload TEXT NOT NULL,
    supersedes TEXT,
    schema_version INTEGER NOT NULL,
    sync_state TEXT NOT NULL DEFAULT 'queued',
    flags TEXT NOT NULL DEFAULT '[]',
    attempts INTEGER NOT NULL DEFAULT 0,
    synced_at TEXT,
    resolution TEXT
  );
  CREATE INDEX events_sync_state ON events (sync_state, recorded_at);
  CREATE INDEX events_supersedes ON events (supersedes);

  CREATE TABLE batches (
    code TEXT PRIMARY KEY NOT NULL,
    kind TEXT NOT NULL,
    commodity TEXT NOT NULL,
    quantity REAL NOT NULL,
    unit TEXT NOT NULL,
    stage TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    origin_id TEXT,
    custody TEXT,
    grade TEXT,
    parents TEXT NOT NULL DEFAULT '[]',
    meta TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX batches_kind_status ON batches (kind, status);

  CREATE TABLE origins (
    id TEXT PRIMARY KEY NOT NULL,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    actor_name TEXT,
    kind TEXT NOT NULL,
    geometry TEXT NOT NULL DEFAULT '[]',
    accuracy_m REAL,
    area_ha REAL,
    facts TEXT NOT NULL DEFAULT '{}'
  );

  CREATE TABLE tasks (
    id TEXT PRIMARY KEY NOT NULL,
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT,
    batch_code TEXT,
    due_label TEXT,
    position INTEGER NOT NULL DEFAULT 0,
    done INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE code_ranges (
    prefix TEXT PRIMARY KEY NOT NULL,
    next INTEGER NOT NULL,
    last INTEGER NOT NULL,
    width INTEGER NOT NULL
  );

  CREATE TABLE kv (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  `,
  `
  CREATE TABLE attachments (
    id TEXT PRIMARY KEY NOT NULL,
    event_id TEXT NOT NULL,
    uri TEXT NOT NULL,
    mime TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'queued',
    attempts INTEGER NOT NULL DEFAULT 0,
    error TEXT,
    created_at TEXT NOT NULL,
    uploaded_at TEXT
  );
  CREATE INDEX attachments_state ON attachments (state, created_at);
  CREATE INDEX attachments_event ON attachments (event_id);
  `,
];
