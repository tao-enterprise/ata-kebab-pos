-- ATA Kebab POS — PostgreSQL Schema
-- Run this on your Neon database (Singapore region) before running migrate.py
-- Safe to re-run: uses CREATE TABLE IF NOT EXISTS and CREATE INDEX IF NOT EXISTS

-- ── Products ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS products (
    id           TEXT PRIMARY KEY,
    name         TEXT NOT NULL,
    name_km      TEXT,
    name_tr      TEXT,
    name_ar      TEXT,
    name_ru      TEXT,
    price        NUMERIC(10,2) NOT NULL DEFAULT 0,
    price_khr    INTEGER,
    cost         NUMERIC(10,2) DEFAULT 0,
    stock        INTEGER DEFAULT 0,
    category     TEXT,
    description  TEXT,
    image_url    TEXT,
    created_at   TIMESTAMPTZ DEFAULT NOW(),
    updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_modifiers (
    id          SERIAL PRIMARY KEY,
    product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    label       TEXT,
    type        TEXT CHECK (type IN ('choice', 'multiple'))
);

CREATE TABLE IF NOT EXISTS modifier_options (
    id          SERIAL PRIMARY KEY,
    modifier_id INTEGER NOT NULL REFERENCES product_modifiers(id) ON DELETE CASCADE,
    name        TEXT,
    price       NUMERIC(10,2) DEFAULT 0
);

-- ── Users / Auth ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    username      TEXT PRIMARY KEY,
    role          TEXT NOT NULL DEFAULT 'cashier' CHECK (role IN ('manager', 'cashier')),
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_login_history (
    id       SERIAL PRIMARY KEY,
    username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
    ts       TIMESTAMPTZ,
    ip       TEXT
);

-- ── Active Tabs (parked orders) ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS active_tabs (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name       TEXT,
    branch_id  TEXT,
    note       TEXT DEFAULT '',
    items      JSONB NOT NULL DEFAULT '[]',
    timestamp  TIMESTAMPTZ DEFAULT NOW()
);

-- ── Purchase Catalogue ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS purchase_catalogue (
    id               TEXT PRIMARY KEY,
    name             TEXT,
    category         TEXT,
    standard_qty     NUMERIC,
    unit             TEXT,
    is_fixed         BOOLEAN DEFAULT FALSE,
    fixed_currency   TEXT,
    fixed_amount_khr NUMERIC,
    fixed_amount_usd NUMERIC,
    notes            TEXT DEFAULT ''
);

-- ── Purchase Ledger ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS purchase_days (
    id         SERIAL PRIMARY KEY,
    date       DATE NOT NULL,
    branch_id  TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'unpaid',
    closed_at  TIMESTAMPTZ,
    UNIQUE (date, branch_id)
);

CREATE TABLE IF NOT EXISTS purchase_entries (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_day_id  INTEGER NOT NULL REFERENCES purchase_days(id) ON DELETE CASCADE,
    timestamp        TIMESTAMPTZ DEFAULT NOW(),
    item_name        TEXT,
    category         TEXT,
    quantity         NUMERIC,
    unit             TEXT,
    currency         TEXT,
    amount_usd       NUMERIC,
    amount_khr       NUMERIC,
    staff_name       TEXT DEFAULT '',
    notes            TEXT DEFAULT '',
    pnl_line         TEXT
);

-- ── Sales Log (replaces CSV files) ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS sales_log (
    id               SERIAL PRIMARY KEY,
    receipt_id       TEXT NOT NULL,
    timestamp        TIMESTAMPTZ,
    cashier          TEXT,
    branch           TEXT,
    customer_name    TEXT DEFAULT '',
    product_name     TEXT,
    product_id       TEXT,
    quantity         NUMERIC,
    price_per_item   NUMERIC,
    line_total       NUMERIC,
    payment_method   TEXT,
    discount_percent NUMERIC DEFAULT 0,
    final_total      NUMERIC,
    cogs             NUMERIC DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_sales_receipt ON sales_log(receipt_id);
CREATE INDEX IF NOT EXISTS idx_sales_date    ON sales_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_sales_branch  ON sales_log(branch);

-- ── Theme ─────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS theme (
    key   TEXT PRIMARY KEY,
    value TEXT
);

-- ── Notifications ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS notifications (
    id         TEXT PRIMARY KEY,
    type       TEXT,
    message    TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    dismissed  BOOLEAN DEFAULT FALSE
);

-- ── Seed default theme if empty ───────────────────────────────────────────────
INSERT INTO theme (key, value) VALUES
    ('primaryColor',     '#C0392B'),
    ('backgroundColor',  '#1A1A1A')
ON CONFLICT (key) DO NOTHING;
