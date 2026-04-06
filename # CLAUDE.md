# CLAUDE.md — ATA Kebab POS Agent Instructions

This file is the authoritative guide for Claude Code (or any Claude agent) working on
the ATA Kebab POS system. Read this entire file before touching any code.

---

## 1. Project Identity

**Product:** ATA Kebab Point-of-Sale System
**Client:** ATA Kebab, Phnom Penh, Cambodia
**Operator:** [Your company / developer name here]
**Stage:** v2 — PostgreSQL + React + JWT auth + ESC/POS + AI assistant

This is a real business system used daily by staff. Stability and backwards
compatibility with existing data take priority over elegance.

---

## 2. Repository Layout

```
ata-kebab-pos/
│
├── CLAUDE.md                        ← you are here
├── app_server.py                    ← Flask + Waitress backend (single file, SQLAlchemy)
├── schema.sql                       ← PostgreSQL schema (run once on Neon)
├── migrate.py                       ← One-shot JSON/CSV → PostgreSQL migration script
├── requirements.txt                 ← Python dependencies
├── .env                             ← Secrets (DATABASE_URL, JWT_SECRET, ANTHROPIC_API_KEY)
│
├── frontend/                        ← React + Vite frontend
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx                 ← Entry point (providers)
│       ├── App.jsx                  ← Route: Login → Branch → POS
│       ├── api/client.js            ← All API calls (axios + JWT interceptor)
│       ├── context/                 ← AuthContext, BranchContext, OrderContext
│       ├── i18n/                    ← react-i18next + 5 locale JSONs
│       ├── pages/                   ← LoginPage, BranchPage, POSPage
│       ├── components/
│       │   ├── pos/                 ← Topbar, ProductGrid, ProductCard, OrderPanel
│       │   ├── checkout/            ← QuantityModal, CustomerModal, DiscountModal,
│       │   │                           PaymentModal, Receipt
│       │   ├── tabs/                ← TabsModal, ParkModal
│       │   ├── admin/               ← AdminDrawer, ProductMgmt, InventoryDashboard, UserMgmt
│       │   ├── reports/             ← DailyReport, MonthlySummary, BranchReport, DailyPnl
│       │   ├── purchases/           ← DailyPurchases
│       │   └── ai/                  ← AIAssistant (Claude-powered chat panel)
│       └── styles/global.css
│
├── templates/
│   └── index.html                   ← Flask fallback template (legacy / SSR fallback)
│
├── static/
│   ├── main.js                      ← Legacy vanilla JS (kept for reference)
│   ├── style.css                    ← Legacy styles
│   └── product_images/              ← Uploaded product photos
│
└── backups/                         ← AUTO-CREATED. JSON exports every 30 min.
    └── YYYY-MM-DD_HH-MM/
```

**Never commit** `.env`, `backups/`, or any file containing real transaction/staff data.

---

## 3. Technology Stack

| Layer | Technology | Notes |
|---|---|---|
| Backend | Python 3.10+, Flask, Waitress | Single-file server: `app_server.py` |
| ORM | SQLAlchemy 2.x + psycopg2-binary | All data access via SQLAlchemy models |
| Database | PostgreSQL (Neon — Singapore region) | Free tier, 0.5 GB |
| Auth | JWT (PyJWT) | Bearer token, 24h expiry, `{ sub, role }` payload |
| Frontend | React 18 + Vite | `frontend/` directory, no server-side rendering |
| State | React Context API + TanStack Query | Auth/Branch/Order contexts; server state via queries |
| i18n | react-i18next | 5 languages: en, km, tr, ar, ru |
| Realtime | Server-Sent Events (SSE) | `/api/stream` (notifications) + `/api/ai/query` (AI) |
| AI | Claude API (`claude-haiku-4-5`) | Streamed via `/api/ai/query` SSE endpoint |
| ESC/POS | python-escpos | USB + network thermal printers via `/api/print_receipt` |
| Hosting (BE) | Railway (Singapore) | `$5/month credit`, no sleep-on-idle |
| Hosting (FE) | Vercel | Free CDN, auto-deploy from git |

**Install Python dependencies:**
```bash
pip install -r requirements.txt
```

**Run backend:**
```bash
# Must set DATABASE_URL in .env first
python app_server.py
# Backend: http://localhost:5000
```

**Run React frontend (development):**
```bash
cd frontend
npm install
npm run dev
# Frontend: http://localhost:5173 (proxies /api to :5000)
```

**Build React frontend (production):**
```bash
cd frontend
npm run build
# Output: frontend/dist/ — deploy to Vercel
```

---

## 4. Environment Variables

Stored in `.env` (not committed). All required for production.

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | **Required** | Neon PostgreSQL connection string (`postgresql+psycopg2://...`) |
| `JWT_SECRET` | **Required** | 64-char hex secret for JWT signing |
| `ANTHROPIC_API_KEY` | Required for AI | Claude API key for AI assistant |
| `CORS_ORIGINS` | Optional | Comma-separated allowed origins (default: `*`) |
| `APP_SECRET_TOKEN` | Deprecated | Replaced by `JWT_SECRET` in v2 |

---

## 5. Branches

Three independent branch locations. Each branch uses the **same** server instance (unlike v1).
Data is partitioned by `branch_id` in all purchase and P&L queries.

| Branch ID | Name |
|---|---|
| `orussey` | ATA KEBAB (Orussey Market) |
| `olympic`  | ATA KEBAB (Olympic Market) |
| `russian` | ATA KEBAB (Russian Market) |

Do not rename IDs — they are stored in `purchase_days.branch_id` in the database.

---

## 6. Currency Handling

- Primary transaction currency: **USD**
- Secondary display currency: **KHR (Cambodian Riel)**
- Fixed conversion rate: **`KHR_RATE = 4100`** (in `app_server.py` and `frontend/src/api/client.js`)
- Both currencies stored in every purchase entry (`amount_usd`, `amount_khr`)
- **Do not** silently overwrite `amount_khr` when a manager has manually entered it.

---

## 7. User Roles

| Role | Capabilities |
|---|---|
| `manager` | Full access: products, inventory, purchases, reports, staff, close day, AI assistant |
| `cashier` | POS only: take orders, checkout, view/park tabs |

Role is enforced on **both** backend (JWT payload + `@require_manager` decorator) and frontend (drawer items hidden for cashiers).

---

## 8. Database Schema

See `schema.sql` for the full schema. Key tables:

| Table | Purpose |
|---|---|
| `products` | Menu items |
| `product_modifiers` + `modifier_options` | Modifier groups and options |
| `users` + `user_login_history` | Staff accounts (bcrypt passwords) |
| `active_tabs` | Parked/in-progress orders (items as JSONB) |
| `purchase_catalogue` | Item master list for daily purchasing |
| `purchase_days` + `purchase_entries` | Daily purchase ledger by branch |
| `sales_log` | All completed transactions (replaces CSV files) |
| `theme` | UI colour overrides |
| `notifications` | In-memory only; table exists for persistence reference |

---

## 9. API Endpoints Reference

### Auth (no token required)
| Method | Path | Description |
|---|---|---|
| POST | `/api/login` | Staff login → returns JWT |
| GET | `/api/branches` | List all branches |
| GET | `/api/khr_rate` | Current KHR/USD rate |

### Products (`@require_auth` GET; `@require_manager` POST/PUT/DELETE)
| Method | Path | Description |
|---|---|---|
| GET | `/api/products` | All products |
| POST | `/api/products` | Create product |
| PUT | `/api/products/<pid>` | Update product |
| DELETE | `/api/products/<pid>` | Delete product |
| POST | `/api/products/<pid>/upload_image` | Upload product photo |
| POST | `/api/stock/adjust` | Bulk stock adjustment |

### Checkout & Tabs (`@require_auth`)
| Method | Path | Description |
|---|---|---|
| POST | `/api/checkout` | Process sale → deducts stock, logs to DB |
| GET | `/api/tabs` | All active tabs |
| POST | `/api/tabs` | Create or update tab |
| PUT | `/api/tabs/<id>` | Update tab items/note |
| DELETE | `/api/tabs/<id>` | Delete tab |

### Users (`@require_manager`)
| Method | Path | Description |
|---|---|---|
| GET | `/api/users` | List staff (roles only) |
| POST | `/api/users` | Add staff member |
| DELETE | `/api/users/<username>` | Remove staff member |
| GET | `/api/users/<username>/profile` | Login history |

### Purchases / Daily Inventory
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/purchases/catalogue` | auth | Item master list |
| POST | `/api/purchases/catalogue` | manager | Add catalogue item |
| PUT | `/api/purchases/catalogue/<id>` | manager | Edit catalogue item |
| DELETE | `/api/purchases/catalogue/<id>` | manager | Remove catalogue item |
| GET | `/api/purchases/<date>/<branch>` | auth | Day's purchase log + totals |
| POST | `/api/purchases/<date>/<branch>/entry` | auth | Add purchase entry |
| PUT | `/api/purchases/<date>/<branch>/entry/<id>` | auth | Edit entry |
| DELETE | `/api/purchases/<date>/<branch>/entry/<id>` | auth | Delete entry |
| POST | `/api/purchases/<date>/<branch>/close` | manager | Mark day paid/closed |
| POST | `/api/purchases/<date>/<branch>/reopen` | manager | Re-open closed day |
| GET | `/api/purchases/export/<date>/<branch>` | auth | Download CSV |
| GET | `/api/purchases/monthly/<YYYY-MM>/<branch>` | auth | Monthly purchase summary |

### Reports (`@require_auth`)
| Method | Path | Description |
|---|---|---|
| GET | `/api/sales_report/<YYYY-MM-DD>` | Daily sales transactions |
| GET | `/api/daily_pnl/<YYYY-MM-DD>/<branch>` | Combined P&L (sales + purchases) |
| GET | `/api/monthly_summary/<YYYY-MM>` | Monthly sales totals |
| GET | `/api/sales_report/by_branch/<YYYY-MM-DD>` | Sales split by branch |

### Theme (`@require_auth` GET; `@require_manager` POST)
| Method | Path | Description |
|---|---|---|
| GET | `/api/theme` | Get UI theme |
| POST | `/api/theme` | Update UI theme |

### Notifications & SSE (`@require_auth`)
| Method | Path | Description |
|---|---|---|
| GET | `/api/notifications` | All current notifications |
| DELETE | `/api/notifications/dismiss/<id>` | Dismiss one notification |
| GET | `/api/stream` | Server-Sent Events stream |

### ESC/POS Printing — GAP-04 CLOSED (`@require_auth`)
| Method | Path | Description |
|---|---|---|
| GET | `/api/printers` | List detected printers |
| POST | `/api/printer/config` | Set active printer (manager) |
| POST | `/api/print_receipt` | Print receipt to thermal printer |

### AI Assistant — NEW (`@require_manager`)
| Method | Path | Description |
|---|---|---|
| POST | `/api/ai/query` | Stream Claude response via SSE |
| GET | `/api/ai/daily_summary` | Auto-generated daily summary text |

---

## 10. P&L Category Mapping

| Category | P&L Line |
|---|---|
| Protein, Bread, Vegetables, Sauce & Oil, Condiments & Spice, Drinks | `food_cogs` |
| Salary | `labour` |
| Rent, Electricity | `overhead` |
| Maintenance, Logistics, Others | `opex` |

Net Profit = Revenue − food_cogs − labour − overhead − opex

---

## 11. Languages Supported

| Code | Language | Notes |
|---|---|---|
| `en` | English | Default |
| `km` | Khmer | Local Cambodian staff |
| `tr` | Turkish | Management |
| `ar` | Arabic | RTL applied automatically |
| `ru` | Russian | Russian Market branch |

Arabic triggers `document.documentElement.dir = 'rtl'` in `frontend/src/i18n/index.js`.

When adding new UI strings: add key to **all 5** locale JSON files in `frontend/src/i18n/locales/`.

---

## 12. Frontend Architecture (React)

- **Framework-free constraint lifted** — React 18 + Vite replaces vanilla JS.
- All API calls go through `frontend/src/api/client.js` (axios + JWT interceptor).
- Auth token: `localStorage('ata_token')` → sent as `Authorization: Bearer <token>`.
- RTL: `i18next.on('languageChanged')` handler in `frontend/src/i18n/index.js`.
- Theme: CSS custom properties on `:root` set from `/api/theme` response on login.
- Lazy loading: Admin panels loaded via dynamic `import()` in `POSPage.jsx` `ModalRouter`.

### State
```jsx
// AuthContext:   { currentUser, login, logout, isManager }
// BranchContext: { currentBranch, selectBranch, clearBranch }
// OrderContext:  { currentOrder, addItem, updateQty, removeItem, clearOrder, loadTab, subtotal }
// Server state:  TanStack Query (products, tabs, reports, etc.)
```

---

## 13. AI Assistant

- **Model:** `claude-haiku-4-5-20251001`
- **System prompt:** defined in `_AI_SYSTEM_PROMPT` in `app_server.py`
- **Context types:** `daily_summary`, `inventory`, `purchases`, `anomaly`, `freeform`
- **Streaming:** SSE via `POST /api/ai/query` → `EventSource`-style fetch in `AIAssistant.jsx`
- **Manager only.** Cashiers do not see the AI panel.
- Requires `ANTHROPIC_API_KEY` in environment.

---

## 14. ESC/POS Printing (GAP-04)

- Library: `python-escpos`
- Configure printer: `POST /api/printer/config` with `{ type: "usb", vendor_id: "0x...", product_id: "0x..." }`
  or `{ type: "network", ip: "192.168.1.x", port: 9100 }`
- `Receipt.jsx` calls `api.printReceipt()` first; falls back to `window.print()` if no printer configured.

---

## 15. Known Gaps / Planned Work

| ID | Gap | Priority | Status |
|---|---|---|---|
| GAP-01 | Backend role enforcement | High | **CLOSED** — JWT + `@require_manager` decorators |
| GAP-02 | Live KHR/USD exchange rate | Medium | Open |
| GAP-03 | PostgreSQL migration | High | **CLOSED** — SQLAlchemy + Neon |
| GAP-04 | Receipt printer (ESC/POS) | Medium | **CLOSED** — python-escpos endpoints |
| GAP-05 | Multi-day purchase report | Low | Open |
| GAP-06 | Monthly P&L combining sales + purchases | Medium | Open |
| GAP-07 | Staff role promotion (cashier → manager) | Low | Open |
| GAP-08 | Product image upload from POS frontend | Low | Open |
| GAP-09 | Password change (self-service) | Medium | Open |
| GAP-10 | Offline mode / PWA | Low | Open |

---

## 16. Deployment

### Services
| Service | Provider | Region | Cost |
|---|---|---|---|
| PostgreSQL | Neon | Singapore | Free (0.5 GB) |
| Backend API | Railway | Singapore | Free ($5/mo credit) |
| Frontend | Vercel | Global CDN | Free |

### Steps
1. **Neon:** Create project in Singapore region → run `schema.sql` → copy connection string
2. **Railway:** Create project → set env vars (`DATABASE_URL`, `JWT_SECRET`, `ANTHROPIC_API_KEY`) → connect GitHub repo → deploy
3. **Vercel:** Import `frontend/` directory → set `VITE_API_URL` to Railway URL → deploy
4. **Migrate data:** `DATABASE_URL=... python migrate.py`

### Environment variables on Railway
```
DATABASE_URL=postgresql+psycopg2://user:pass@host/dbname?sslmode=require
JWT_SECRET=<64 hex chars>
ANTHROPIC_API_KEY=sk-ant-...
CORS_ORIGINS=https://your-app.vercel.app
```

---

## 17. Rules for Automated Updates

### ALWAYS
- Read `CLAUDE.md` completely before making any change.
- Read the specific file(s) being modified before editing.
- Keep `app_server.py` as a single file. Do not split into modules.
- Keep React components under `frontend/src/` — do not introduce a backend template system.
- After any backend change, verify all API endpoints still return valid JSON.
- After any frontend change, verify login → branch select → POS → checkout flow.
- Update this `CLAUDE.md` if a new endpoint, gap closure, or architectural decision is introduced.

### NEVER
- Remove or rename existing API endpoints. Add new ones alongside old ones.
- Change the `sales_log` table column names — this breaks historical queries.
- Change the `purchase_entries` schema without a DB migration.
- Introduce npm build tools into the **backend** (Flask stays pure Python).
- Store plaintext passwords anywhere.
- Hardcode branch IDs as strings outside of the `BRANCHES` dict in `app_server.py`.
- Commit `.env`, `backups/`, or any file containing real transaction or staff data.

---

## 18. Changelog

| Date | Change | Files |
|---|---|---|
| 2026-04-06 | Initial build. POS core, 5-language i18n, branch selector, KHR dual pricing, 8 menu items | `app_server.py`, `main.js`, `style.css`, `index.html`, `products.json` |
| 2026-04-06 | Daily purchases system. P&L report. Purchases catalogue (29 items). Close-day flow | `app_server.py`, `main.js`, `style.css`, `index.html`, `purchases_catalogue.json` |
| 2026-04-06 | **v2 migration:** GAP-01 closed (JWT auth), GAP-03 closed (PostgreSQL/SQLAlchemy), GAP-04 closed (ESC/POS). React frontend. Claude AI assistant. Deployment to Railway + Vercel + Neon. | `app_server.py`, `schema.sql`, `migrate.py`, `requirements.txt`, `frontend/` |

---

## 19. Contact / Escalation

If a change is ambiguous, potentially destructive, or touches the database schema —
**stop and ask** rather than proceed.

For questions about business logic (pricing, categories, branch structure,
Cambodian tax requirements) — escalate to the client before implementing assumptions.
