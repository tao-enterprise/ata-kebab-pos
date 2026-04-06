"""
migrate.py — ATA Kebab POS: flat-file JSON/CSV → PostgreSQL

Usage:
    DATABASE_URL=postgresql+psycopg2://... python migrate.py

Safe to re-run: uses INSERT ... ON CONFLICT DO NOTHING / DO UPDATE.
Run schema.sql on Neon BEFORE running this script.
"""

import os
import sys
import json
import csv
import glob
import datetime
import uuid

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

try:
    import psycopg2
    from psycopg2.extras import execute_values
except ImportError:
    print("ERROR: psycopg2-binary not installed. Run: pip install psycopg2-binary")
    sys.exit(1)

DATABASE_URL = os.environ.get("DATABASE_URL", "")
if not DATABASE_URL:
    print("ERROR: DATABASE_URL environment variable not set.")
    print("  Set it in .env or export it before running this script.")
    sys.exit(1)

# Strip SQLAlchemy prefix if present
DB_URL = DATABASE_URL.replace("postgresql+psycopg2://", "postgresql://")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def connect():
    return psycopg2.connect(DB_URL)

def load_json(filename):
    path = os.path.join(BASE_DIR, filename)
    if not os.path.exists(path):
        print(f"  [skip] {filename} not found")
        return None
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)

# ── 1. Products ───────────────────────────────────────────────────────────────

def migrate_products(cur):
    data = load_json('products.json')
    if not data:
        return

    products_rows = []
    modifiers_rows = []    # (product_id, label, type)
    options_rows = []      # (tmp_mod_key, name, price)  — keyed by (product_id, mod_index)

    for pid, p in data.items():
        products_rows.append((
            pid,
            p.get('name', ''),
            p.get('name_km'),
            p.get('name_tr'),
            p.get('name_ar'),
            p.get('name_ru'),
            float(p.get('price', 0)),
            p.get('price_khr'),
            float(p.get('cost', 0)),
            int(p.get('stock', 0)),
            p.get('category'),
            p.get('description'),
            p.get('image_url'),
        ))
        for mod in p.get('modifiers', []):
            modifiers_rows.append((pid, mod.get('label', ''), mod.get('type', 'multiple'), mod.get('options', [])))

    # Insert products
    execute_values(cur,
        """INSERT INTO products
           (id, name, name_km, name_tr, name_ar, name_ru,
            price, price_khr, cost, stock, category, description, image_url)
           VALUES %s
           ON CONFLICT (id) DO UPDATE SET
             name=EXCLUDED.name, name_km=EXCLUDED.name_km, name_tr=EXCLUDED.name_tr,
             name_ar=EXCLUDED.name_ar, name_ru=EXCLUDED.name_ru,
             price=EXCLUDED.price, price_khr=EXCLUDED.price_khr,
             cost=EXCLUDED.cost, stock=EXCLUDED.stock,
             category=EXCLUDED.category, description=EXCLUDED.description,
             image_url=EXCLUDED.image_url, updated_at=NOW()
        """,
        products_rows
    )
    print(f"  [products] {len(products_rows)} upserted")

    # Insert modifiers and options
    mod_count = 0
    opt_count = 0
    for (pid, label, mtype, options) in modifiers_rows:
        cur.execute(
            """INSERT INTO product_modifiers (product_id, label, type)
               VALUES (%s, %s, %s)
               ON CONFLICT DO NOTHING
               RETURNING id""",
            (pid, label, mtype)
        )
        row = cur.fetchone()
        if row:
            mod_id = row[0]
            mod_count += 1
            for opt in options:
                cur.execute(
                    """INSERT INTO modifier_options (modifier_id, name, price)
                       VALUES (%s, %s, %s)""",
                    (mod_id, opt.get('name', ''), float(opt.get('price', 0)))
                )
                opt_count += 1

    print(f"  [modifiers] {mod_count} inserted, {opt_count} options")

# ── 2. Users ──────────────────────────────────────────────────────────────────

def migrate_users(cur):
    data = load_json('users.json')
    if not data:
        return

    user_count = 0
    history_count = 0
    for username, u in data.items():
        cur.execute(
            """INSERT INTO users (username, role, password_hash)
               VALUES (%s, %s, %s)
               ON CONFLICT (username) DO UPDATE SET
                 role=EXCLUDED.role, password_hash=EXCLUDED.password_hash""",
            (username, u.get('role', 'cashier'), u.get('password', ''))
        )
        user_count += 1
        for entry in u.get('login_history', []):
            cur.execute(
                """INSERT INTO user_login_history (username, ts, ip) VALUES (%s, %s, %s)""",
                (username, entry.get('ts'), entry.get('ip', ''))
            )
            history_count += 1

    print(f"  [users] {user_count} upserted, {history_count} login history rows")

# ── 3. Active Tabs ────────────────────────────────────────────────────────────

def migrate_tabs(cur):
    data = load_json('active_tabs.json')
    if not data:
        return

    count = 0
    for tab_id, tab in data.items():
        cur.execute(
            """INSERT INTO active_tabs (id, name, branch_id, note, items, timestamp)
               VALUES (%s, %s, %s, %s, %s, %s)
               ON CONFLICT (id) DO UPDATE SET
                 name=EXCLUDED.name, branch_id=EXCLUDED.branch_id,
                 note=EXCLUDED.note, items=EXCLUDED.items, timestamp=EXCLUDED.timestamp""",
            (
                tab_id,
                tab.get('name', ''),
                tab.get('branch_id', ''),
                tab.get('note', ''),
                json.dumps(tab.get('items', [])),
                tab.get('timestamp'),
            )
        )
        count += 1
    print(f"  [active_tabs] {count} upserted")

# ── 4. Purchase Catalogue ─────────────────────────────────────────────────────

def migrate_catalogue(cur):
    data = load_json('purchases_catalogue.json')
    if not data:
        return

    count = 0
    for item in data:
        cur.execute(
            """INSERT INTO purchase_catalogue
               (id, name, category, standard_qty, unit,
                is_fixed, fixed_currency, fixed_amount_khr, fixed_amount_usd, notes)
               VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
               ON CONFLICT (id) DO UPDATE SET
                 name=EXCLUDED.name, category=EXCLUDED.category,
                 standard_qty=EXCLUDED.standard_qty, unit=EXCLUDED.unit,
                 is_fixed=EXCLUDED.is_fixed, fixed_currency=EXCLUDED.fixed_currency,
                 fixed_amount_khr=EXCLUDED.fixed_amount_khr,
                 fixed_amount_usd=EXCLUDED.fixed_amount_usd, notes=EXCLUDED.notes""",
            (
                item.get('id'), item.get('name'), item.get('category'),
                item.get('standard_qty'), item.get('unit'),
                bool(item.get('is_fixed', False)), item.get('fixed_currency'),
                item.get('fixed_amount_khr'), item.get('fixed_amount_usd'),
                item.get('notes', ''),
            )
        )
        count += 1
    print(f"  [purchase_catalogue] {count} upserted")

# ── 5. Purchase Days & Entries ────────────────────────────────────────────────

def migrate_purchases(cur):
    purchases_dir = os.path.join(BASE_DIR, 'purchases')
    if not os.path.isdir(purchases_dir):
        print("  [purchases] directory not found, skipping")
        return

    day_count = 0
    entry_count = 0

    for date_dir in sorted(os.listdir(purchases_dir)):
        date_path = os.path.join(purchases_dir, date_dir)
        if not os.path.isdir(date_path):
            continue
        for fname in os.listdir(date_path):
            if not fname.endswith('.json'):
                continue
            branch_id = fname[:-5]
            fpath = os.path.join(date_path, fname)
            try:
                with open(fpath, 'r', encoding='utf-8') as f:
                    day = json.load(f)
            except Exception as e:
                print(f"  [purchases] WARNING: could not read {fpath}: {e}")
                continue

            date_str  = day.get('date', date_dir)
            status    = day.get('status', 'unpaid')
            closed_at = day.get('closed_at')

            cur.execute(
                """INSERT INTO purchase_days (date, branch_id, status, closed_at)
                   VALUES (%s, %s, %s, %s)
                   ON CONFLICT (date, branch_id) DO UPDATE SET
                     status=EXCLUDED.status, closed_at=EXCLUDED.closed_at
                   RETURNING id""",
                (date_str, branch_id, status, closed_at)
            )
            day_id = cur.fetchone()[0]
            day_count += 1

            for entry in day.get('entries', []):
                entry_id = entry.get('id') or str(uuid.uuid4())
                cur.execute(
                    """INSERT INTO purchase_entries
                       (id, purchase_day_id, timestamp, item_name, category,
                        quantity, unit, currency, amount_usd, amount_khr,
                        staff_name, notes, pnl_line)
                       VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                       ON CONFLICT (id) DO NOTHING""",
                    (
                        entry_id, day_id,
                        entry.get('timestamp'), entry.get('item_name'), entry.get('category'),
                        entry.get('quantity'), entry.get('unit'), entry.get('currency'),
                        entry.get('amount_usd'), entry.get('amount_khr'),
                        entry.get('staff_name', ''), entry.get('notes', ''),
                        entry.get('pnl_line'),
                    )
                )
                entry_count += 1

    print(f"  [purchases] {day_count} days, {entry_count} entries migrated")

# ── 6. Sales Logs (CSV) ───────────────────────────────────────────────────────

def migrate_sales_logs(cur):
    logs_dir = os.path.join(BASE_DIR, 'sales_logs')
    if not os.path.isdir(logs_dir):
        print("  [sales_logs] directory not found, skipping")
        return

    row_count = 0
    for date_dir in sorted(os.listdir(logs_dir)):
        csv_path = os.path.join(logs_dir, date_dir, 'sales.csv')
        if not os.path.isfile(csv_path):
            continue
        try:
            with open(csv_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                rows = []
                for row in reader:
                    # Parse discount_percent: strip trailing '%' if present
                    disc = row.get('discount_percent', '0').rstrip('%')
                    try:
                        disc = float(disc)
                    except ValueError:
                        disc = 0.0

                    rows.append((
                        row.get('receipt_id'),
                        row.get('timestamp'),
                        row.get('cashier'),
                        row.get('branch'),
                        row.get('customer_name', ''),
                        row.get('product_name'),
                        row.get('product_id'),
                        _safe_float(row.get('quantity')),
                        _safe_float(row.get('price_per_item')),
                        _safe_float(row.get('line_total')),
                        row.get('payment_method'),
                        disc,
                        _safe_float(row.get('final_total')),
                        _safe_float(row.get('cogs')),
                    ))

                if rows:
                    execute_values(cur,
                        """INSERT INTO sales_log
                           (receipt_id, timestamp, cashier, branch, customer_name,
                            product_name, product_id, quantity, price_per_item, line_total,
                            payment_method, discount_percent, final_total, cogs)
                           VALUES %s
                           ON CONFLICT DO NOTHING""",
                        rows
                    )
                    row_count += len(rows)
        except Exception as e:
            print(f"  [sales_logs] WARNING: could not read {csv_path}: {e}")

    print(f"  [sales_logs] {row_count} rows migrated")

# ── 7. Theme ──────────────────────────────────────────────────────────────────

def migrate_theme(cur):
    data = load_json('theme.json')
    if not data:
        return
    for key, value in data.items():
        cur.execute(
            "INSERT INTO theme (key, value) VALUES (%s, %s) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value",
            (key, str(value))
        )
    print(f"  [theme] {len(data)} keys upserted")

# ── Helpers ───────────────────────────────────────────────────────────────────

def _safe_float(val):
    try:
        return float(val) if val is not None and val != '' else 0.0
    except (TypeError, ValueError):
        return 0.0

# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    print("ATA Kebab POS — Data Migration")
    print(f"Target: {DB_URL[:40]}...")
    print()

    conn = connect()
    conn.autocommit = False
    cur = conn.cursor()

    try:
        print("Migrating products...")
        migrate_products(cur)

        print("Migrating users...")
        migrate_users(cur)

        print("Migrating active tabs...")
        migrate_tabs(cur)

        print("Migrating purchase catalogue...")
        migrate_catalogue(cur)

        print("Migrating purchase history...")
        migrate_purchases(cur)

        print("Migrating sales logs...")
        migrate_sales_logs(cur)

        print("Migrating theme...")
        migrate_theme(cur)

        conn.commit()
        print()
        print("Migration complete.")
    except Exception as e:
        conn.rollback()
        print(f"\nERROR: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    finally:
        cur.close()
        conn.close()

if __name__ == '__main__':
    main()
