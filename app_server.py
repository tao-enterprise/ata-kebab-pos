"""
app_server.py — ATA Kebab POS v2
Flask + Waitress + SQLAlchemy + PostgreSQL + JWT + ESC/POS (GAP-04) + Claude AI

Dependencies: pip install -r requirements.txt
Run:          python app_server.py
"""
import sys, os, json, secrets, csv, datetime, io, uuid, threading, queue, shutil
from functools import wraps
from collections import defaultdict

import bcrypt
import jwt as pyjwt
from flask import Flask, jsonify, render_template, request, abort, Response, stream_with_context, g
from flask_cors import CORS
from waitress import serve
from werkzeug.utils import secure_filename

import sqlalchemy as sa
from sqlalchemy.orm import DeclarativeBase, Session, relationship, sessionmaker, Mapped, mapped_column
from sqlalchemy.dialects.postgresql import JSONB

try:
    from dotenv import load_dotenv
    load_dotenv()
    print("[Config] .env file loaded.")
except ImportError:
    pass

# ── Optional dependencies ─────────────────────────────────────────────────────

try:
    import anthropic as _anthropic_sdk
    _AI_CLIENT = _anthropic_sdk.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY", ""))
    AI_AVAILABLE = bool(os.environ.get("ANTHROPIC_API_KEY"))
except Exception:
    AI_AVAILABLE = False

try:
    from escpos import printer as _escpos_printer
    ESCPOS_AVAILABLE = True
except Exception:
    ESCPOS_AVAILABLE = False
    print("[ESC/POS] python-escpos not available — printing disabled.")

# ═════════════════════════════════════════════════════════════════════════════
# CONFIGURATION
# ═════════════════════════════════════════════════════════════════════════════

DATABASE_URL = os.environ.get("DATABASE_URL", "")
if not DATABASE_URL:
    print("CRITICAL: DATABASE_URL environment variable not set. Add it to .env")
    sys.exit(1)

# SQLAlchemy needs postgresql+psycopg2 scheme
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg2://", 1)
elif not DATABASE_URL.startswith("postgresql+psycopg2://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)

JWT_SECRET    = os.environ.get("JWT_SECRET") or secrets.token_hex(64)
JWT_ALGORITHM = "HS256"
JWT_EXP_HOURS = 24

CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*").split(",")

# ── Business constants ────────────────────────────────────────────────────────
BRANCHES = {
    "orussey": "ATA KEBAB (Orussey Market)",
    "olympic":  "ATA KEBAB (Olympic Market)",
    "russian": "ATA KEBAB (Russian Market)",
}

COGS_CATEGORIES     = {"Protein","Bread","Vegetables","Sauce & Oil","Condiments & Spice","Drinks"}
LABOUR_CATEGORIES   = {"Salary"}
OVERHEAD_CATEGORIES = {"Rent","Electricity"}
OPEX_CATEGORIES     = {"Maintenance","Logistics","Others"}

KHR_RATE = 4100

NOTIFICATIONS   = []
SSE_SUBSCRIBERS = []

ALLOWED_EXTENSIONS = {"png","jpg","jpeg","gif","webp"}

# ── File paths ────────────────────────────────────────────────────────────────
def resource_path(rel):
    try:    base = sys._MEIPASS
    except: base = os.path.abspath(".")
    return os.path.join(base, rel)

UPLOAD_FOLDER = resource_path("static/product_images")
BACKUP_DIR    = resource_path("backups")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(BACKUP_DIR,    exist_ok=True)

# ═════════════════════════════════════════════════════════════════════════════
# SQLALCHEMY MODELS
# ═════════════════════════════════════════════════════════════════════════════

class Base(DeclarativeBase):
    pass

class Product(Base):
    __tablename__ = "products"
    id          = sa.Column(sa.Text, primary_key=True)
    name        = sa.Column(sa.Text, nullable=False)
    name_km     = sa.Column(sa.Text)
    name_tr     = sa.Column(sa.Text)
    name_ar     = sa.Column(sa.Text)
    name_ru     = sa.Column(sa.Text)
    price       = sa.Column(sa.Numeric(10,2), nullable=False, default=0)
    price_khr   = sa.Column(sa.Integer)
    cost        = sa.Column(sa.Numeric(10,2), default=0)
    stock       = sa.Column(sa.Integer, default=0)
    category    = sa.Column(sa.Text)
    description = sa.Column(sa.Text)
    image_url   = sa.Column(sa.Text)
    created_at  = sa.Column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at  = sa.Column(sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now())
    modifiers   = relationship("ProductModifier", back_populates="product",
                               cascade="all, delete-orphan", order_by="ProductModifier.id")

    def to_dict(self):
        return {
            "id": self.id, "name": self.name,
            "name_km": self.name_km, "name_tr": self.name_tr,
            "name_ar": self.name_ar, "name_ru": self.name_ru,
            "price": float(self.price or 0), "price_khr": self.price_khr,
            "cost": float(self.cost or 0), "stock": self.stock or 0,
            "category": self.category, "description": self.description,
            "image_url": self.image_url,
            "modifiers": [m.to_dict() for m in self.modifiers],
        }

class ProductModifier(Base):
    __tablename__ = "product_modifiers"
    id         = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    product_id = sa.Column(sa.Text, sa.ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    label      = sa.Column(sa.Text)
    type       = sa.Column(sa.Text)
    product    = relationship("Product", back_populates="modifiers")
    options    = relationship("ModifierOption", back_populates="modifier",
                              cascade="all, delete-orphan", order_by="ModifierOption.id")

    def to_dict(self):
        return {"label": self.label, "type": self.type,
                "options": [{"name": o.name, "price": float(o.price or 0)} for o in self.options]}

class ModifierOption(Base):
    __tablename__ = "modifier_options"
    id          = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    modifier_id = sa.Column(sa.Integer, sa.ForeignKey("product_modifiers.id", ondelete="CASCADE"), nullable=False)
    name        = sa.Column(sa.Text)
    price       = sa.Column(sa.Numeric(10,2), default=0)
    modifier    = relationship("ProductModifier", back_populates="options")

class User(Base):
    __tablename__ = "users"
    username      = sa.Column(sa.Text, primary_key=True)
    role          = sa.Column(sa.Text, nullable=False, default="cashier")
    password_hash = sa.Column(sa.Text, nullable=False)
    created_at    = sa.Column(sa.DateTime(timezone=True), server_default=sa.func.now())
    login_history = relationship("UserLoginHistory", back_populates="user",
                                 cascade="all, delete-orphan")

class UserLoginHistory(Base):
    __tablename__ = "user_login_history"
    id       = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    username = sa.Column(sa.Text, sa.ForeignKey("users.username", ondelete="CASCADE"), nullable=False)
    ts       = sa.Column(sa.DateTime(timezone=True))
    ip       = sa.Column(sa.Text)
    user     = relationship("User", back_populates="login_history")

class ActiveTab(Base):
    __tablename__ = "active_tabs"
    id        = sa.Column(sa.Text, primary_key=True, default=lambda: str(uuid.uuid4()))
    name      = sa.Column(sa.Text)
    branch_id = sa.Column(sa.Text)
    note      = sa.Column(sa.Text, default="")
    items     = sa.Column(JSONB, nullable=False, default=list)
    timestamp = sa.Column(sa.DateTime(timezone=True), server_default=sa.func.now())

    def to_dict(self):
        return {
            "id": self.id, "name": self.name, "branch_id": self.branch_id,
            "note": self.note or "", "items": self.items or [],
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
        }

class PurchaseCatalogue(Base):
    __tablename__ = "purchase_catalogue"
    id               = sa.Column(sa.Text, primary_key=True)
    name             = sa.Column(sa.Text)
    category         = sa.Column(sa.Text)
    standard_qty     = sa.Column(sa.Numeric)
    unit             = sa.Column(sa.Text)
    is_fixed         = sa.Column(sa.Boolean, default=False)
    fixed_currency   = sa.Column(sa.Text)
    fixed_amount_khr = sa.Column(sa.Numeric)
    fixed_amount_usd = sa.Column(sa.Numeric)
    notes            = sa.Column(sa.Text, default="")

    def to_dict(self):
        return {
            "id": self.id, "name": self.name, "category": self.category,
            "standard_qty": float(self.standard_qty) if self.standard_qty else None,
            "unit": self.unit, "is_fixed": self.is_fixed,
            "fixed_currency": self.fixed_currency,
            "fixed_amount_khr": float(self.fixed_amount_khr) if self.fixed_amount_khr else None,
            "fixed_amount_usd": float(self.fixed_amount_usd) if self.fixed_amount_usd else None,
            "notes": self.notes or "",
        }

class PurchaseDay(Base):
    __tablename__ = "purchase_days"
    __table_args__ = (sa.UniqueConstraint("date", "branch_id"),)
    id        = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    date      = sa.Column(sa.Date, nullable=False)
    branch_id = sa.Column(sa.Text, nullable=False)
    status    = sa.Column(sa.Text, nullable=False, default="unpaid")
    closed_at = sa.Column(sa.DateTime(timezone=True))
    entries   = relationship("PurchaseEntry", back_populates="day",
                             cascade="all, delete-orphan", order_by="PurchaseEntry.timestamp")

class PurchaseEntry(Base):
    __tablename__ = "purchase_entries"
    id              = sa.Column(sa.Text, primary_key=True, default=lambda: str(uuid.uuid4()))
    purchase_day_id = sa.Column(sa.Integer, sa.ForeignKey("purchase_days.id", ondelete="CASCADE"), nullable=False)
    timestamp       = sa.Column(sa.DateTime(timezone=True), server_default=sa.func.now())
    item_name       = sa.Column(sa.Text)
    category        = sa.Column(sa.Text)
    quantity        = sa.Column(sa.Numeric)
    unit            = sa.Column(sa.Text)
    currency        = sa.Column(sa.Text)
    amount_usd      = sa.Column(sa.Numeric)
    amount_khr      = sa.Column(sa.Numeric)
    staff_name      = sa.Column(sa.Text, default="")
    notes           = sa.Column(sa.Text, default="")
    pnl_line        = sa.Column(sa.Text)
    day             = relationship("PurchaseDay", back_populates="entries")

    def to_dict(self):
        return {
            "id": self.id,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None,
            "item_name": self.item_name, "category": self.category,
            "quantity": float(self.quantity) if self.quantity else 0,
            "unit": self.unit or "", "currency": self.currency or "USD",
            "amount_usd": float(self.amount_usd) if self.amount_usd else 0,
            "amount_khr": float(self.amount_khr) if self.amount_khr else 0,
            "staff_name": self.staff_name or "", "notes": self.notes or "",
            "pnl_line": self.pnl_line,
        }

class SalesLog(Base):
    __tablename__ = "sales_log"
    id               = sa.Column(sa.Integer, primary_key=True, autoincrement=True)
    receipt_id       = sa.Column(sa.Text, nullable=False, index=True)
    timestamp        = sa.Column(sa.DateTime(timezone=True), index=True)
    cashier          = sa.Column(sa.Text)
    branch           = sa.Column(sa.Text, index=True)
    customer_name    = sa.Column(sa.Text, default="")
    product_name     = sa.Column(sa.Text)
    product_id       = sa.Column(sa.Text)
    quantity         = sa.Column(sa.Numeric)
    price_per_item   = sa.Column(sa.Numeric)
    line_total       = sa.Column(sa.Numeric)
    payment_method   = sa.Column(sa.Text)
    discount_percent = sa.Column(sa.Numeric, default=0)
    final_total      = sa.Column(sa.Numeric)
    cogs             = sa.Column(sa.Numeric, default=0)

class Theme(Base):
    __tablename__ = "theme"
    key   = sa.Column(sa.Text, primary_key=True)
    value = sa.Column(sa.Text)

# ═════════════════════════════════════════════════════════════════════════════
# DATABASE SETUP
# ═════════════════════════════════════════════════════════════════════════════

engine = sa.create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
    pool_recycle=300,
)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)

def db() -> Session:
    return SessionLocal()

# ═════════════════════════════════════════════════════════════════════════════
# HELPERS
# ═════════════════════════════════════════════════════════════════════════════

def usd_to_khr(usd): return round(float(usd) * KHR_RATE)
def khr_to_usd(khr): return round(float(khr) / KHR_RATE, 2)
def allowed_file(fn): return '.' in fn and fn.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def pnl_line(category):
    if category in COGS_CATEGORIES:     return "food_cogs"
    if category in LABOUR_CATEGORIES:   return "labour"
    if category in OVERHEAD_CATEGORIES: return "overhead"
    return "opex"

def _purchase_totals(entries):
    """entries: list of dicts with amount_usd, amount_khr, category keys."""
    totals = defaultdict(float); by_cat = defaultdict(float)
    for e in entries:
        usd  = float(e.get("amount_usd") or 0)
        line = pnl_line(e.get("category", ""))
        totals[line]        += usd
        totals["grand_usd"] += usd
        totals["grand_khr"] += float(e.get("amount_khr") or usd_to_khr(usd))
        by_cat[e.get("category", "Other")] += usd
    totals["by_category"] = dict(by_cat)
    return dict(totals)

def _get_or_create_purchase_day(session, date_str, branch_id):
    day = session.query(PurchaseDay).filter_by(date=date_str, branch_id=branch_id).first()
    if not day:
        day = PurchaseDay(date=date_str, branch_id=branch_id, status="unpaid")
        session.add(day); session.flush()
    return day

def _day_to_response(day):
    entries = [e.to_dict() for e in day.entries]
    return {
        "date": str(day.date), "branch_id": day.branch_id,
        "status": day.status,
        "closed_at": day.closed_at.isoformat() if day.closed_at else None,
        "entries": entries,
        "totals": _purchase_totals(entries),
    }

def push_notification(notif):
    NOTIFICATIONS.append(notif)
    payload = json.dumps({"type": "notification", "notification": notif, "count": len(NOTIFICATIONS)})
    dead = []
    for q in SSE_SUBSCRIBERS:
        try: q.put_nowait(payload)
        except: dead.append(q)
    for q in dead:
        try: SSE_SUBSCRIBERS.remove(q)
        except ValueError: pass

# ═════════════════════════════════════════════════════════════════════════════
# JWT AUTH DECORATORS
# ═════════════════════════════════════════════════════════════════════════════

def _decode_token():
    """Extract and decode JWT from Authorization header. Aborts on failure."""
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        abort(401, "Missing or malformed Authorization header.")
    token = auth.split(" ", 1)[1]
    try:
        payload = pyjwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload["sub"], payload["role"]
    except pyjwt.ExpiredSignatureError:
        abort(401, "Token expired. Please log in again.")
    except pyjwt.InvalidTokenError:
        abort(401, "Invalid token.")

def require_auth(f):
    """Validates JWT; sets g.username and g.role."""
    @wraps(f)
    def decorated(*args, **kwargs):
        g.username, g.role = _decode_token()
        return f(*args, **kwargs)
    return decorated

def require_manager(f):
    """Validates JWT and requires manager role."""
    @wraps(f)
    def decorated(*args, **kwargs):
        g.username, g.role = _decode_token()
        if g.role != "manager":
            abort(403, "Manager access required.")
        return f(*args, **kwargs)
    return decorated

# ═════════════════════════════════════════════════════════════════════════════
# AUTO-BACKUP (JSON export every 30 min)
# ═════════════════════════════════════════════════════════════════════════════

def _run_backup():
    ts   = datetime.datetime.now().strftime("%Y-%m-%d_%H-%M")
    dest = os.path.join(BACKUP_DIR, ts)
    try:
        os.makedirs(dest, exist_ok=True)
        with db() as session:
            # Products
            products = {p.id: p.to_dict() for p in session.query(Product).all()}
            with open(os.path.join(dest, "products.json"), "w", encoding="utf-8") as f:
                json.dump(products, f, indent=2, ensure_ascii=False)
            # Catalogue
            cat = [c.to_dict() for c in session.query(PurchaseCatalogue).all()]
            with open(os.path.join(dest, "purchases_catalogue.json"), "w", encoding="utf-8") as f:
                json.dump(cat, f, indent=2, ensure_ascii=False)
            # Tabs
            tabs = {t.id: t.to_dict() for t in session.query(ActiveTab).all()}
            with open(os.path.join(dest, "active_tabs.json"), "w", encoding="utf-8") as f:
                json.dump(tabs, f, indent=2, ensure_ascii=False)
            # Today's purchases
            today = datetime.date.today().isoformat()
            for branch_id in BRANCHES:
                day = session.query(PurchaseDay).filter_by(date=today, branch_id=branch_id).first()
                if day:
                    day_data = _day_to_response(day)
                    with open(os.path.join(dest, f"purchases_{today}_{branch_id}.json"), "w", encoding="utf-8") as f:
                        json.dump(day_data, f, indent=2, ensure_ascii=False)
        # Trim: keep last 48 backups
        all_bk = sorted(b for b in os.listdir(BACKUP_DIR) if os.path.isdir(os.path.join(BACKUP_DIR, b)))
        for old in all_bk[:-48]:
            shutil.rmtree(os.path.join(BACKUP_DIR, old), ignore_errors=True)
        print(f"[Backup] {dest}")
    except Exception as e:
        print(f"[Backup] ERROR: {e}")

def _backup_loop():
    _run_backup()
    while True:
        threading.Event().wait(1800)
        _run_backup()

# ═════════════════════════════════════════════════════════════════════════════
# FLASK APP
# ═════════════════════════════════════════════════════════════════════════════

app = Flask(__name__)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

CORS(app, origins=CORS_ORIGINS, supports_credentials=True,
     allow_headers=["Authorization", "Content-Type"])

threading.Thread(target=_backup_loop, daemon=True, name="Backup").start()

@app.route("/")
@app.route("/pos")
def pos_index():
    return render_template("index.html")

@app.errorhandler(Exception)
def handle_exception(e):
    code = e.code if hasattr(e, "code") else 500
    return jsonify({"description": str(e)}), code

# ═════════════════════════════════════════════════════════════════════════════
# AUTH
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    user = data.get("username", "").lower()
    pwd  = data.get("password", "")
    with db() as session:
        u = session.query(User).filter_by(username=user).first()
        if not u or not bcrypt.checkpw(pwd.encode(), u.password_hash.encode()):
            abort(401, "Invalid credentials.")
        # Record login
        history = session.query(UserLoginHistory).filter_by(username=user)\
                         .order_by(UserLoginHistory.id.desc()).limit(60).all()
        session.add(UserLoginHistory(username=user,
                                     ts=datetime.datetime.now(datetime.timezone.utc),
                                     ip=request.remote_addr or ""))
        session.commit()
    exp = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=JWT_EXP_HOURS)
    token = pyjwt.encode({"sub": user, "role": u.role, "exp": exp}, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return jsonify({"success": True, "username": user, "role": u.role, "token": token})

@app.route("/api/branches")
def get_branches():
    return jsonify(BRANCHES)

@app.route("/api/khr_rate")
def get_khr_rate():
    return jsonify({"rate": KHR_RATE})

# ═════════════════════════════════════════════════════════════════════════════
# PRODUCTS
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/products", methods=["GET"])
@require_auth
def get_products():
    with db() as session:
        products = session.query(Product).order_by(Product.id).all()
        return jsonify({p.id: p.to_dict() for p in products})

@app.route("/api/products", methods=["POST"])
@require_manager
def create_product():
    data = request.get_json()
    if not data or not data.get("id"):
        abort(400, "Product ID required.")
    with db() as session:
        if session.query(Product).filter_by(id=data["id"]).first():
            abort(409, "Product ID already exists.")
        p = Product(
            id=data["id"], name=data.get("name",""),
            name_km=data.get("name_km"), name_tr=data.get("name_tr"),
            name_ar=data.get("name_ar"), name_ru=data.get("name_ru"),
            price=data.get("price",0), price_khr=data.get("price_khr"),
            cost=data.get("cost",0), stock=data.get("stock",0),
            category=data.get("category"), description=data.get("description"),
            image_url=None,
        )
        for mod in data.get("modifiers", []):
            m = ProductModifier(label=mod.get("label",""), type=mod.get("type","multiple"))
            for opt in mod.get("options", []):
                m.options.append(ModifierOption(name=opt.get("name",""), price=opt.get("price",0)))
            p.modifiers.append(m)
        session.add(p); session.commit()
        return jsonify({"success": True, "product": p.to_dict()}), 201

@app.route("/api/products/<pid>", methods=["PUT"])
@require_manager
def update_product(pid):
    data = request.get_json()
    with db() as session:
        p = session.query(Product).filter_by(id=pid).first()
        if not p: abort(404, "Product not found.")
        existing_image = p.image_url
        for field in ("name","name_km","name_tr","name_ar","name_ru",
                      "price","price_khr","cost","stock","category","description"):
            if field in data: setattr(p, field, data[field])
        p.image_url = existing_image
        # Replace modifiers
        if "modifiers" in data:
            for m in list(p.modifiers): session.delete(m)
            session.flush()
            for mod in data["modifiers"]:
                m = ProductModifier(label=mod.get("label",""), type=mod.get("type","multiple"), product=p)
                for opt in mod.get("options", []):
                    m.options.append(ModifierOption(name=opt.get("name",""), price=opt.get("price",0)))
                session.add(m)
        session.commit()
        return jsonify({"success": True})

@app.route("/api/products/<pid>", methods=["DELETE"])
@require_manager
def delete_product(pid):
    with db() as session:
        p = session.query(Product).filter_by(id=pid).first()
        if not p: abort(404, "Product not found.")
        session.delete(p); session.commit()
        return jsonify({"success": True})

@app.route("/api/products/<pid>/upload_image", methods=["POST"])
@require_manager
def upload_product_image(pid):
    with db() as session:
        p = session.query(Product).filter_by(id=pid).first()
        if not p: abort(404)
    if "image" not in request.files: abort(400, "No image file.")
    file = request.files["image"]
    if not file or not allowed_file(file.filename): abort(400, "File type not allowed.")
    _, ext = os.path.splitext(file.filename)
    fname = secure_filename(f"{pid}{ext}")
    fpath = os.path.join(app.config["UPLOAD_FOLDER"], fname)
    for e in ALLOWED_EXTENSIONS:
        old = os.path.join(app.config["UPLOAD_FOLDER"], f"{pid}.{e}")
        if os.path.exists(old) and old != fpath:
            try: os.remove(old)
            except: pass
    file.save(fpath)
    image_url = f"/static/product_images/{fname}"
    with db() as session:
        p = session.query(Product).filter_by(id=pid).first()
        p.image_url = image_url; session.commit()
    return jsonify({"success": True, "image_url": image_url})

@app.route("/api/stock/adjust", methods=["POST"])
@require_manager
def adjust_stock():
    data = request.get_json()
    pid  = data.get("productId")
    with db() as session:
        p = session.query(Product).filter_by(id=pid).first()
        if not p: abort(404)
        try:
            p.stock = float(data.get("newStock")); session.commit()
            return jsonify({"success": True, "productId": pid, "newStock": p.stock})
        except (ValueError, TypeError): abort(400, "Invalid stock value.")

# ═════════════════════════════════════════════════════════════════════════════
# CHECKOUT
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/checkout", methods=["POST"])
@require_auth
def checkout():
    data      = request.get_json()
    order     = data.get("order"); username = data.get("username")
    method    = data.get("paymentMethod"); branch_id = data.get("branchId","")
    cname     = data.get("customerName","Customer")
    if not all([order, username, method]): abort(400, "Missing checkout data.")
    if branch_id not in BRANCHES: abort(400, "Invalid branch.")

    disc     = float(data.get("discountPercent", 0))
    disc_mult = 1 - disc / 100
    now       = datetime.datetime.now(datetime.timezone.utc)
    receipt_id = f"{now.strftime('%y%m%d%H%M%S')}-{secrets.token_hex(2)}"
    branch_name = BRANCHES[branch_id]

    with db() as session:
        subtotal = 0.0; enriched = []
        for item in order:
            p = session.query(Product).filter_by(id=item["id"]).with_for_update().first()
            if not p: abort(400, f"Product not found: {item['id']}")
            qty = float(item.get("quantity", 0))
            if float(p.stock or 0) < qty:
                abort(400, f"Insufficient stock: {p.name}")
            price    = float(item.get("price_at_addition", p.price or 0))
            subtotal += price * qty
            enriched.append({**item, "name": p.name, "price": price})

        final_total = subtotal * disc_mult

        for item in order:
            p = session.query(Product).filter_by(id=item["id"]).first()
            p.stock = float(p.stock or 0) - float(item["quantity"])

        for item in enriched:
            prod    = session.query(Product).filter_by(id=item["id"]).first()
            mods    = item.get("selected_modifiers", [])
            name    = f"{item['name']} ({', '.join(m['name'] for m in mods)})" if mods else item["name"]
            price   = float(item.get("price_at_addition", item.get("price", 0)))
            cost    = float(prod.cost or 0) if prod else 0
            qty     = float(item.get("quantity", 0))
            lt      = price * qty
            lf      = lt * disc_mult
            session.add(SalesLog(
                receipt_id=receipt_id, timestamp=now,
                cashier=username, branch=branch_name, customer_name=cname,
                product_name=name, product_id=item["id"],
                quantity=qty, price_per_item=price, line_total=lt,
                payment_method=method, discount_percent=disc,
                final_total=lf, cogs=cost * qty,
            ))
        session.commit()

    return jsonify({
        "success": True, "total_verified": final_total, "subtotal": subtotal,
        "discount_percent": disc, "receipt_data": enriched, "receipt_id": receipt_id,
        "branch": branch_name, "customer_name": cname,
    })

# ═════════════════════════════════════════════════════════════════════════════
# USERS
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/users", methods=["GET"])
@require_manager
def get_users():
    with db() as session:
        users = session.query(User).all()
        return jsonify({u.username: {"role": u.role} for u in users})

@app.route("/api/users", methods=["POST"])
@require_manager
def create_user():
    data = request.get_json()
    uname = data.get("username","").lower()
    if not uname or not data.get("password"): abort(400, "Username and password required.")
    with db() as session:
        if session.query(User).filter_by(username=uname).first(): abort(409, "User exists.")
        pw_hash = bcrypt.hashpw(data["password"].encode(), bcrypt.gensalt()).decode()
        session.add(User(username=uname, role=data.get("role","cashier"), password_hash=pw_hash))
        session.commit()
    return jsonify({"success": True}), 201

@app.route("/api/users/<username>", methods=["DELETE"])
@require_manager
def delete_user(username):
    if username == "admin": abort(403, "Cannot delete admin.")
    with db() as session:
        u = session.query(User).filter_by(username=username).first()
        if not u: abort(404)
        session.delete(u); session.commit()
    return jsonify({"success": True})

@app.route("/api/users/<username>/profile", methods=["GET"])
@require_auth
def get_user_profile(username):
    with db() as session:
        u = session.query(User).filter_by(username=username).first()
        if not u: abort(404)
        history = session.query(UserLoginHistory).filter_by(username=username)\
                         .order_by(UserLoginHistory.ts.desc()).limit(10).all()
        return jsonify({
            "username": u.username, "role": u.role,
            "login_history": [{"ts": h.ts.isoformat(), "ip": h.ip} for h in history],
        })

# ═════════════════════════════════════════════════════════════════════════════
# TABS
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/tabs", methods=["GET"])
@require_auth
def get_tabs():
    with db() as session:
        tabs = session.query(ActiveTab).order_by(ActiveTab.timestamp.desc()).all()
        return jsonify({t.id: t.to_dict() for t in tabs})

@app.route("/api/tabs", methods=["POST"])
@require_auth
def create_tab():
    data = request.get_json()
    tid  = data.get("id") or str(uuid.uuid4())
    with db() as session:
        existing = session.query(ActiveTab).filter_by(id=tid).first()
        if existing:
            existing.items = data.get("items", []); existing.note = data.get("note","")
        else:
            session.add(ActiveTab(
                id=tid, name=data.get("name","Order"),
                branch_id=data.get("branch_id",""),
                items=data.get("items",[]), note=data.get("note",""),
            ))
        session.commit()
    return jsonify({"success": True, "id": tid})

@app.route("/api/tabs/<tid>", methods=["DELETE"])
@require_auth
def delete_tab(tid):
    with db() as session:
        t = session.query(ActiveTab).filter_by(id=tid).first()
        if not t: abort(404)
        session.delete(t); session.commit()
    return jsonify({"success": True})

@app.route("/api/tabs/<tid>", methods=["PUT"])
@require_auth
def update_tab(tid):
    with db() as session:
        t = session.query(ActiveTab).filter_by(id=tid).first()
        if not t: abort(404)
        data = request.get_json()
        if "items" in data: t.items = data["items"]
        if "note"  in data: t.note  = data["note"]
        session.commit()
        return jsonify({"success": True, "tab": t.to_dict()})

# ═════════════════════════════════════════════════════════════════════════════
# PURCHASES / DAILY INVENTORY
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/purchases/catalogue", methods=["GET"])
@require_auth
def get_catalogue():
    with db() as session:
        return jsonify([c.to_dict() for c in session.query(PurchaseCatalogue).order_by(PurchaseCatalogue.category, PurchaseCatalogue.name).all()])

@app.route("/api/purchases/catalogue", methods=["POST"])
@require_manager
def add_catalogue_item():
    data = request.get_json()
    if not data.get("name"): abort(400, "Name required.")
    item = PurchaseCatalogue(
        id=f"cat_{uuid.uuid4().hex[:8]}",
        name=data.get("name","").strip(),
        category=data.get("category","Others"),
        standard_qty=data.get("standard_qty",1),
        unit=data.get("unit",""),
        is_fixed=bool(data.get("is_fixed",False)),
        fixed_currency=data.get("fixed_currency","USD"),
        fixed_amount_khr=data.get("fixed_amount_khr"),
        fixed_amount_usd=data.get("fixed_amount_usd"),
        notes=data.get("notes",""),
    )
    with db() as session:
        session.add(item); session.commit()
        return jsonify({"success": True, "item": item.to_dict()}), 201

@app.route("/api/purchases/catalogue/<item_id>", methods=["PUT"])
@require_manager
def update_catalogue_item(item_id):
    data = request.get_json()
    with db() as session:
        item = session.query(PurchaseCatalogue).filter_by(id=item_id).first()
        if not item: abort(404, "Catalogue item not found.")
        for field in ("name","category","standard_qty","unit","is_fixed",
                      "fixed_currency","fixed_amount_khr","fixed_amount_usd","notes"):
            if field in data: setattr(item, field, data[field])
        session.commit()
        return jsonify({"success": True, "item": item.to_dict()})

@app.route("/api/purchases/catalogue/<item_id>", methods=["DELETE"])
@require_manager
def delete_catalogue_item(item_id):
    with db() as session:
        item = session.query(PurchaseCatalogue).filter_by(id=item_id).first()
        if not item: abort(404)
        session.delete(item); session.commit()
    return jsonify({"success": True})

@app.route("/api/purchases/<date_str>/<branch_id>", methods=["GET"])
@require_auth
def get_day_purchases(date_str, branch_id):
    if branch_id not in BRANCHES: abort(400, "Invalid branch.")
    with db() as session:
        day = session.query(PurchaseDay).filter_by(date=date_str, branch_id=branch_id).first()
        if not day:
            return jsonify({"date": date_str, "branch_id": branch_id, "status": "unpaid",
                            "closed_at": None, "entries": [], "totals": {}})
        return jsonify(_day_to_response(day))

@app.route("/api/purchases/<date_str>/<branch_id>/entry", methods=["POST"])
@require_auth
def add_purchase_entry(date_str, branch_id):
    if branch_id not in BRANCHES: abort(400, "Invalid branch.")
    data = request.get_json()
    if not data.get("item_name"): abort(400, "item_name required.")
    if not data.get("category"):  abort(400, "category required.")
    if data.get("category") == "Salary" and not data.get("staff_name","").strip():
        abort(400, "staff_name required for Salary entries.")

    currency   = data.get("currency","USD").upper()
    amount_usd = data.get("amount_usd"); amount_khr = data.get("amount_khr")
    if currency == "KHR":
        if amount_khr is None: abort(400, "amount_khr required for KHR entries.")
        amount_khr = float(amount_khr)
        amount_usd = float(amount_usd) if amount_usd is not None else khr_to_usd(amount_khr)
    else:
        if amount_usd is None: abort(400, "amount_usd required for USD entries.")
        amount_usd = float(amount_usd)
        amount_khr = float(amount_khr) if amount_khr is not None else usd_to_khr(amount_usd)

    with db() as session:
        day = _get_or_create_purchase_day(session, date_str, branch_id)
        if day.status == "paid": abort(400, "Day is closed. Cannot add entries.")
        entry = PurchaseEntry(
            id=str(uuid.uuid4()), purchase_day_id=day.id,
            timestamp=datetime.datetime.now(datetime.timezone.utc),
            item_name=data.get("item_name","").strip(),
            category=data.get("category","").strip(),
            quantity=float(data.get("quantity",1)),
            unit=data.get("unit","").strip(), currency=currency,
            amount_usd=round(amount_usd,2), amount_khr=round(amount_khr),
            staff_name=data.get("staff_name","").strip(),
            notes=data.get("notes","").strip(),
            pnl_line=pnl_line(data.get("category","")),
        )
        session.add(entry); session.commit()
        session.refresh(day)
        entries = [e.to_dict() for e in day.entries]
        return jsonify({"success": True, "entry": entry.to_dict(),
                        "totals": _purchase_totals(entries)}), 201

@app.route("/api/purchases/<date_str>/<branch_id>/entry/<entry_id>", methods=["PUT"])
@require_auth
def update_purchase_entry(date_str, branch_id, entry_id):
    if branch_id not in BRANCHES: abort(400, "Invalid branch.")
    with db() as session:
        day = session.query(PurchaseDay).filter_by(date=date_str, branch_id=branch_id).first()
        if not day: abort(404, "Purchase day not found.")
        if day.status == "paid": abort(400, "Day is closed.")
        entry = session.query(PurchaseEntry).filter_by(id=entry_id, purchase_day_id=day.id).first()
        if not entry: abort(404, "Entry not found.")
        data     = request.get_json()
        currency = data.get("currency", entry.currency).upper()
        amount_usd = data.get("amount_usd"); amount_khr = data.get("amount_khr")
        if currency == "KHR":
            amount_khr = float(amount_khr) if amount_khr is not None else float(entry.amount_khr or 0)
            amount_usd = float(amount_usd) if amount_usd is not None else khr_to_usd(amount_khr)
        else:
            amount_usd = float(amount_usd) if amount_usd is not None else float(entry.amount_usd or 0)
            amount_khr = float(amount_khr) if amount_khr is not None else usd_to_khr(amount_usd)
        entry.item_name  = data.get("item_name",  entry.item_name or "").strip()
        entry.category   = data.get("category",   entry.category or "").strip()
        entry.quantity   = float(data.get("quantity", entry.quantity or 0))
        entry.unit       = data.get("unit",        entry.unit or "").strip()
        entry.currency   = currency
        entry.amount_usd = round(amount_usd, 2); entry.amount_khr = round(amount_khr)
        entry.staff_name = data.get("staff_name",  entry.staff_name or "").strip()
        entry.notes      = data.get("notes",       entry.notes or "").strip()
        entry.pnl_line   = pnl_line(entry.category)
        session.commit(); session.refresh(day)
        entries = [e.to_dict() for e in day.entries]
        return jsonify({"success": True, "entry": entry.to_dict(), "totals": _purchase_totals(entries)})

@app.route("/api/purchases/<date_str>/<branch_id>/entry/<entry_id>", methods=["DELETE"])
@require_auth
def delete_purchase_entry(date_str, branch_id, entry_id):
    if branch_id not in BRANCHES: abort(400, "Invalid branch.")
    with db() as session:
        day = session.query(PurchaseDay).filter_by(date=date_str, branch_id=branch_id).first()
        if not day: abort(404)
        if day.status == "paid": abort(400, "Day is closed.")
        entry = session.query(PurchaseEntry).filter_by(id=entry_id, purchase_day_id=day.id).first()
        if not entry: abort(404)
        session.delete(entry); session.commit()
        session.refresh(day)
        entries = [e.to_dict() for e in day.entries]
        return jsonify({"success": True, "totals": _purchase_totals(entries)})

@app.route("/api/purchases/<date_str>/<branch_id>/close", methods=["POST"])
@require_manager
def close_purchase_day(date_str, branch_id):
    if branch_id not in BRANCHES: abort(400)
    with db() as session:
        day = _get_or_create_purchase_day(session, date_str, branch_id)
        day.status = "paid"; day.closed_at = datetime.datetime.now(datetime.timezone.utc)
        session.commit()
        return jsonify({"success": True, "closed_at": day.closed_at.isoformat()})

@app.route("/api/purchases/<date_str>/<branch_id>/reopen", methods=["POST"])
@require_manager
def reopen_purchase_day(date_str, branch_id):
    if branch_id not in BRANCHES: abort(400)
    with db() as session:
        day = _get_or_create_purchase_day(session, date_str, branch_id)
        day.status = "unpaid"; day.closed_at = None
        session.commit()
    return jsonify({"success": True})

@app.route("/api/purchases/export/<date_str>/<branch_id>")
@require_auth
def export_purchases_csv(date_str, branch_id):
    if branch_id not in BRANCHES: abort(400)
    with db() as session:
        day = session.query(PurchaseDay).filter_by(date=date_str, branch_id=branch_id).first()
        entries = day.entries if day else []
        out = io.StringIO(); w = csv.writer(out)
        w.writerow(["timestamp","item","category","pnl_line","qty","unit",
                    "currency","amount_usd","amount_khr","staff_name","notes"])
        for e in entries:
            w.writerow([e.timestamp, e.item_name, e.category, e.pnl_line,
                        e.quantity, e.unit, e.currency,
                        e.amount_usd, e.amount_khr, e.staff_name, e.notes])
        out.seek(0)
    return Response(out, mimetype="text/csv",
                    headers={"Content-Disposition": f"attachment;filename=purchases_{date_str}_{branch_id}.csv"})

@app.route("/api/purchases/monthly/<month_str>/<branch_id>")
@require_auth
def get_monthly_purchases(month_str, branch_id):
    if branch_id not in BRANCHES: abort(400)
    try: year, month = map(int, month_str.split("-"))
    except ValueError: abort(400, "Use YYYY-MM.")
    month_totals = defaultdict(float); month_by_cat = defaultdict(float); daily = {}
    with db() as session:
        days = session.query(PurchaseDay).filter(
            sa.func.to_char(PurchaseDay.date, "YYYY-MM") == month_str,
            PurchaseDay.branch_id == branch_id,
        ).all()
        for day in days:
            if not day.entries: continue
            entries = [e.to_dict() for e in day.entries]
            t = _purchase_totals(entries)
            ds = str(day.date)
            daily[ds] = {"status": day.status, "closed_at": day.closed_at.isoformat() if day.closed_at else None,
                         "grand_usd": t.get("grand_usd",0), "food_cogs": t.get("food_cogs",0),
                         "labour": t.get("labour",0), "overhead": t.get("overhead",0),
                         "opex": t.get("opex",0), "by_category": t.get("by_category",{})}
            for k, v in t.items():
                if k not in ("by_category","grand_khr") and isinstance(v,(int,float)): month_totals[k] += v
            for cat, amt in t.get("by_category",{}).items(): month_by_cat[cat] += amt
    return jsonify({"month": month_str, "branch_id": branch_id, "daily": daily,
                    "totals": dict(month_totals), "by_category": dict(month_by_cat)})

# ═════════════════════════════════════════════════════════════════════════════
# REPORTS
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/daily_pnl/<date_str>/<branch_id>")
@require_auth
def get_daily_pnl(date_str, branch_id):
    if branch_id not in BRANCHES: abort(400)
    branch_name = BRANCHES[branch_id]
    with db() as session:
        # Sales
        rows = session.query(
            sa.func.sum(SalesLog.final_total).label("revenue"),
            sa.func.sum(SalesLog.cogs).label("sale_cogs"),
            sa.func.count(sa.distinct(SalesLog.receipt_id)).label("transactions"),
        ).filter(
            sa.cast(SalesLog.timestamp, sa.Date) == date_str,
            SalesLog.branch == branch_name,
        ).one()
        revenue      = float(rows.revenue or 0)
        sale_cogs    = float(rows.sale_cogs or 0)
        transactions = int(rows.transactions or 0)

        # Purchases
        day     = session.query(PurchaseDay).filter_by(date=date_str, branch_id=branch_id).first()
        entries = [e.to_dict() for e in day.entries] if day else []
        pt      = _purchase_totals(entries)
        fc  = pt.get("food_cogs",0); lab = pt.get("labour",0)
        oh  = pt.get("overhead",0);  ox  = pt.get("opex",0)
        total_cost = fc + lab + oh + ox

    return jsonify({
        "date": date_str, "branch_id": branch_id, "branch_name": branch_name,
        "revenue": round(revenue,2), "transactions": transactions,
        "food_cogs": round(fc,2), "labour": round(lab,2),
        "overhead": round(oh,2), "opex": round(ox,2),
        "total_cost": round(total_cost,2), "net_profit": round(revenue - total_cost,2),
        "purchase_status": day.status if day else "unpaid",
        "purchase_entries": len(entries),
        "by_category": pt.get("by_category",{}), "sale_menu_cogs": round(sale_cogs,2),
    })

@app.route("/api/sales_report/<date_str>")
@require_auth
def get_sales_report(date_str):
    with db() as session:
        rows = session.query(SalesLog).filter(
            sa.cast(SalesLog.timestamp, sa.Date) == date_str
        ).order_by(SalesLog.timestamp).all()

    if not rows:
        return jsonify({"grand_total":0,"total_cogs":0,"transactions":[]})

    receipts = defaultdict(lambda: {"items":[],"net":0,"cogs":0})
    for row in rows:
        rid = row.receipt_id
        if "time" not in receipts[rid]:
            receipts[rid].update({
                "time":      row.timestamp.strftime("%H:%M:%S") if row.timestamp else "",
                "cashier":   row.cashier or "",
                "branch":    row.branch or "",
                "customer_name": row.customer_name or "",
                "method":    row.payment_method or "",
            })
        receipts[rid]["items"].append(f"{float(row.quantity or 0):.0f}x {row.product_name}")
        receipts[rid]["net"]  += float(row.final_total or 0)
        receipts[rid]["cogs"] += float(row.cogs or 0)

    txs = [{"id": rid, **d} for rid, d in receipts.items()]
    return jsonify({
        "grand_total": sum(t["net"] for t in txs),
        "total_cogs":  sum(t["cogs"] for t in txs),
        "transactions": sorted(txs, key=lambda x: x["time"]),
    })

@app.route("/api/monthly_summary/<month_str>")
@require_auth
def get_monthly_summary(month_str):
    try: year, month = map(int, month_str.split("-"))
    except ValueError: abort(400, "Use YYYY-MM.")
    with db() as session:
        rows = session.query(
            sa.cast(SalesLog.timestamp, sa.Date).label("day"),
            sa.func.sum(SalesLog.final_total).label("total"),
            sa.func.sum(SalesLog.cogs).label("cogs"),
            sa.func.sum(
                sa.case((SalesLog.payment_method == "Cash", SalesLog.final_total), else_=0)
            ).label("cash"),
            sa.func.sum(
                sa.case((SalesLog.payment_method == "Bank Transfer", SalesLog.final_total), else_=0)
            ).label("bank"),
        ).filter(
            sa.func.to_char(SalesLog.timestamp, "YYYY-MM") == month_str
        ).group_by(sa.cast(SalesLog.timestamp, sa.Date)).all()

    summary = {}
    for row in rows:
        ds = str(row.day)
        summary[ds] = {
            "total": float(row.total or 0), "cogs": float(row.cogs or 0),
            "Cash": float(row.cash or 0), "Bank Transfer": float(row.bank or 0),
        }
    totals = {
        "grand_total": sum(d["total"] for d in summary.values()),
        "total_cogs":  sum(d["cogs"]  for d in summary.values()),
        "total_cash":  sum(d["Cash"]  for d in summary.values()),
        "total_bank":  sum(d["Bank Transfer"] for d in summary.values()),
    }
    return jsonify({"summary": summary, **totals})

@app.route("/api/sales_report/by_branch/<date_str>")
@require_auth
def get_report_by_branch(date_str):
    with db() as session:
        rows = session.query(
            SalesLog.branch,
            sa.func.sum(SalesLog.final_total).label("total"),
            sa.func.count(sa.distinct(SalesLog.receipt_id)).label("transactions"),
        ).filter(
            sa.cast(SalesLog.timestamp, sa.Date) == date_str
        ).group_by(SalesLog.branch).all()

    result = {}
    for row in rows:
        result[row.branch] = {"total": float(row.total or 0), "transactions": int(row.transactions or 0)}
    return jsonify(result)

# ═════════════════════════════════════════════════════════════════════════════
# THEME
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/theme", methods=["GET"])
@require_auth
def get_theme():
    with db() as session:
        rows = session.query(Theme).all()
        return jsonify({r.key: r.value for r in rows})

@app.route("/api/theme", methods=["POST"])
@require_manager
def set_theme():
    data = request.get_json()
    with db() as session:
        for key, value in data.items():
            existing = session.query(Theme).filter_by(key=key).first()
            if existing: existing.value = str(value)
            else:        session.add(Theme(key=key, value=str(value)))
        session.commit()
    return jsonify({"success": True})

# ═════════════════════════════════════════════════════════════════════════════
# SSE NOTIFICATIONS
# ═════════════════════════════════════════════════════════════════════════════

@app.route("/api/notifications", methods=["GET"])
@require_auth
def get_notifications():
    return jsonify(NOTIFICATIONS)

@app.route("/api/notifications/dismiss/<nid>", methods=["DELETE"])
@require_auth
def dismiss_notification(nid):
    global NOTIFICATIONS
    before = len(NOTIFICATIONS)
    NOTIFICATIONS = [n for n in NOTIFICATIONS if n.get("id") != nid]
    if len(NOTIFICATIONS) < before: return jsonify({"success": True})
    abort(404)

@app.route("/api/stream")
@require_auth
def notification_stream():
    def gen():
        q = queue.Queue(maxsize=100); SSE_SUBSCRIBERS.append(q)
        try:
            yield f"data: {json.dumps({'type':'init','count':len(NOTIFICATIONS)})}\n\n"
            while True:
                try:    yield f"data: {q.get(timeout=28)}\n\n"
                except queue.Empty: yield 'data: {"type":"heartbeat"}\n\n'
        except GeneratorExit: pass
        finally:
            try: SSE_SUBSCRIBERS.remove(q)
            except ValueError: pass
    return Response(stream_with_context(gen()), mimetype="text/event-stream",
                    headers={"Cache-Control":"no-cache,no-transform",
                             "X-Accel-Buffering":"no","Connection":"keep-alive"})

# ═════════════════════════════════════════════════════════════════════════════
# GAP-04: ESC/POS THERMAL RECEIPT PRINTING
# ═════════════════════════════════════════════════════════════════════════════

# Printer config stored in-memory (persists until server restart)
# Can be set via POST /api/printer/config
_PRINTER_CONFIG = {"type": None, "vendor_id": None, "product_id": None,
                   "ip": None, "port": 9100}

@app.route("/api/printers", methods=["GET"])
@require_auth
def list_printers():
    printers = {"available": ESCPOS_AVAILABLE, "configured": _PRINTER_CONFIG.copy(), "detected": []}
    if ESCPOS_AVAILABLE:
        try:
            import usb.core
            devices = usb.core.find(find_all=True)
            printers["detected"] = [
                {"vendor_id": hex(d.idVendor), "product_id": hex(d.idProduct)}
                for d in devices if d.idVendor in (0x04b8, 0x0519, 0x1504, 0x0483)  # Common POS printer vendors
            ]
        except Exception:
            pass
    return jsonify(printers)

@app.route("/api/printer/config", methods=["POST"])
@require_manager
def set_printer_config():
    data = request.get_json()
    _PRINTER_CONFIG.update({k: data[k] for k in _PRINTER_CONFIG if k in data})
    return jsonify({"success": True, "config": _PRINTER_CONFIG})

@app.route("/api/print_receipt", methods=["POST"])
@require_auth
def print_receipt():
    if not ESCPOS_AVAILABLE:
        return jsonify({"success": False, "error": "ESC/POS library not available on this server."}), 503

    data = request.get_json()
    if not _PRINTER_CONFIG.get("type"):
        return jsonify({"success": False, "error": "No printer configured. Use POST /api/printer/config first."}), 400

    try:
        # Connect to printer
        if _PRINTER_CONFIG["type"] == "usb":
            p = _escpos_printer.Usb(
                int(_PRINTER_CONFIG["vendor_id"], 16),
                int(_PRINTER_CONFIG["product_id"], 16),
            )
        elif _PRINTER_CONFIG["type"] == "network":
            p = _escpos_printer.Network(_PRINTER_CONFIG["ip"], _PRINTER_CONFIG["port"])
        else:
            return jsonify({"success": False, "error": "Unknown printer type."}), 400

        # Print receipt
        branch = data.get("branch", "ATA KEBAB")
        p.set(align="center", bold=True, double_height=True)
        p.text(f"{branch}\n")
        p.set(align="center", bold=False, double_height=False)
        p.text(f"Receipt #{data.get('receipt_id','')}\n")
        p.text(f"{data.get('timestamp','')}\n")
        p.text(f"Cashier: {data.get('cashier','')}\n")
        if data.get("customer_name"):
            p.text(f"Customer: {data.get('customer_name')}\n")
        p.text("-" * 32 + "\n")

        for item in data.get("items", []):
            name  = item.get("name","")
            qty   = float(item.get("quantity", 1))
            price = float(item.get("price", 0))
            line  = price * qty
            p.text(f"{int(qty)}x {name[:20]:<20} ${line:.2f}\n")
            for mod in item.get("selected_modifiers", []):
                p.text(f"  + {mod.get('name','')}\n")

        p.text("-" * 32 + "\n")
        subtotal = float(data.get("subtotal", 0))
        discount = float(data.get("discount_percent", 0))
        total    = float(data.get("total_usd", 0))
        khr      = usd_to_khr(total)

        p.text(f"Subtotal:      ${subtotal:.2f}\n")
        if discount > 0:
            p.text(f"Discount:      -{discount:.0f}%\n")
        p.set(bold=True)
        p.text(f"TOTAL:         ${total:.2f}\n")
        p.text(f"               {khr:,} KHR\n")
        p.set(bold=False)
        p.text(f"Payment:       {data.get('payment_method','Cash')}\n")
        p.text("\n")
        p.set(align="center")
        p.text("Thank you / Arigato / Merci\n")
        p.text("ATA KEBAB - Phnom Penh\n\n\n")
        p.cut()
        return jsonify({"success": True})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

# ═════════════════════════════════════════════════════════════════════════════
# AI ASSISTANT (Claude API)
# ═════════════════════════════════════════════════════════════════════════════

def _build_ai_context(context_type: str, branch_id: str | None = None) -> str:
    """Build business context string to inject into Claude prompts."""
    today    = datetime.date.today().isoformat()
    ctx_parts = [f"Today's date: {today}."]

    if branch_id and branch_id in BRANCHES:
        ctx_parts.append(f"Branch: {BRANCHES[branch_id]}.")

    try:
        with db() as session:
            if context_type in ("daily_summary", "anomaly", "freeform"):
                # Today's sales
                branch_name = BRANCHES.get(branch_id, "") if branch_id else None
                q = session.query(
                    sa.func.sum(SalesLog.final_total).label("revenue"),
                    sa.func.count(sa.distinct(SalesLog.receipt_id)).label("txns"),
                ).filter(sa.cast(SalesLog.timestamp, sa.Date) == today)
                if branch_name:
                    q = q.filter(SalesLog.branch == branch_name)
                row = q.one()
                ctx_parts.append(f"Today's revenue: ${float(row.revenue or 0):.2f} across {row.txns or 0} transactions.")

                # Top products
                top = session.query(
                    SalesLog.product_name,
                    sa.func.sum(SalesLog.quantity).label("qty"),
                    sa.func.sum(SalesLog.final_total).label("rev"),
                ).filter(sa.cast(SalesLog.timestamp, sa.Date) == today)
                if branch_name: top = top.filter(SalesLog.branch == branch_name)
                top = top.group_by(SalesLog.product_name).order_by(sa.desc("rev")).limit(5).all()
                if top:
                    ctx_parts.append("Top items today: " +
                                     ", ".join(f"{r.product_name} (${float(r.rev or 0):.2f})" for r in top))

                # Payment split
                pay = session.query(
                    SalesLog.payment_method,
                    sa.func.sum(SalesLog.final_total).label("total"),
                ).filter(sa.cast(SalesLog.timestamp, sa.Date) == today)
                if branch_name: pay = pay.filter(SalesLog.branch == branch_name)
                pay = pay.group_by(SalesLog.payment_method).all()
                if pay:
                    ctx_parts.append("Payments: " + ", ".join(f"{r.payment_method} ${float(r.total or 0):.2f}" for r in pay))

            if context_type in ("inventory", "freeform"):
                low = session.query(Product).filter(Product.stock <= 10).order_by(Product.stock).all()
                if low:
                    ctx_parts.append("Low stock items (≤10 units): " +
                                     ", ".join(f"{p.name} ({p.stock})" for p in low))
                else:
                    ctx_parts.append("No items are critically low on stock.")

            if context_type in ("purchases", "freeform") and branch_id:
                day = session.query(PurchaseDay).filter_by(date=today, branch_id=branch_id).first()
                if day and day.entries:
                    entries = [e.to_dict() for e in day.entries]
                    pt = _purchase_totals(entries)
                    ctx_parts.append(
                        f"Today's purchases total: ${pt.get('grand_usd',0):.2f}. "
                        f"Food COGS: ${pt.get('food_cogs',0):.2f}, "
                        f"Labour: ${pt.get('labour',0):.2f}, "
                        f"Overhead: ${pt.get('overhead',0):.2f}."
                    )
                else:
                    ctx_parts.append("No purchase entries recorded today.")

            if context_type == "freeform":
                # 7-day revenue trend
                seven_days = []
                for i in range(6, -1, -1):
                    d = (datetime.date.today() - datetime.timedelta(days=i)).isoformat()
                    r = session.query(sa.func.sum(SalesLog.final_total)).filter(
                        sa.cast(SalesLog.timestamp, sa.Date) == d).scalar()
                    seven_days.append(f"{d}: ${float(r or 0):.2f}")
                ctx_parts.append("7-day revenue: " + " | ".join(seven_days))

    except Exception as e:
        ctx_parts.append(f"[Note: Some data could not be loaded: {e}]")

    return "\n".join(ctx_parts)

_AI_SYSTEM_PROMPT = (
    "You are Ata, the AI business assistant for ATA KEBAB, a fast food restaurant in Phnom Penh, Cambodia. "
    "You help managers understand their daily sales, costs, inventory, and profitability. "
    "Be concise, practical, and specific. Use USD for financial figures. "
    "If you spot any issues or opportunities, mention them clearly. "
    "Always respond in the same language the user writes to you in."
)

@app.route("/api/ai/query", methods=["POST"])
@require_manager
def ai_query():
    """Stream a Claude response based on business context. Returns SSE."""
    if not AI_AVAILABLE:
        return jsonify({"error": "AI assistant is not configured. Set ANTHROPIC_API_KEY in environment."}), 503

    data         = request.get_json()
    question     = data.get("question", "Summarise today's business performance.")
    context_type = data.get("context_type", "freeform")
    branch_id    = data.get("branch_id")

    business_ctx = _build_ai_context(context_type, branch_id)
    full_prompt  = f"{business_ctx}\n\nUser question: {question}"

    def generate():
        try:
            with _AI_CLIENT.messages.stream(
                model="claude-haiku-4-5-20251001",
                max_tokens=1024,
                system=_AI_SYSTEM_PROMPT,
                messages=[{"role": "user", "content": full_prompt}],
            ) as stream:
                for text_chunk in stream.text_stream:
                    yield f"data: {json.dumps({'type':'text','text':text_chunk})}\n\n"
            yield f"data: {json.dumps({'type':'done'})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type':'error','error':str(e)})}\n\n"

    return Response(stream_with_context(generate()), mimetype="text/event-stream",
                    headers={"Cache-Control":"no-cache","X-Accel-Buffering":"no"})

@app.route("/api/ai/daily_summary", methods=["GET"])
@require_manager
def ai_daily_summary():
    """Non-streaming: returns a short daily summary as plain text."""
    if not AI_AVAILABLE:
        return jsonify({"error": "AI not configured."}), 503

    branch_id = request.args.get("branch_id")
    ctx = _build_ai_context("daily_summary", branch_id)
    prompt = f"{ctx}\n\nWrite a short (3-4 sentence) daily business summary for the manager."

    try:
        msg = _AI_CLIENT.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=300,
            system=_AI_SYSTEM_PROMPT,
            messages=[{"role": "user", "content": prompt}],
        )
        return jsonify({"summary": msg.content[0].text})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ═════════════════════════════════════════════════════════════════════════════
# STARTUP
# ═════════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    print("=" * 60)
    print("ATA Kebab POS v2 — Flask + PostgreSQL + JWT")
    print("=" * 60)
    print(f"Branches : {', '.join(BRANCHES.values())}")
    print(f"Database : {DATABASE_URL[:40]}...")
    print(f"AI       : {'enabled (claude-haiku-4-5)' if AI_AVAILABLE else 'disabled (set ANTHROPIC_API_KEY)'}")
    print(f"ESC/POS  : {'available' if ESCPOS_AVAILABLE else 'unavailable'}")
    print(f"POS URL  : http://localhost:5000/pos")
    print("=" * 60)
    port = int(os.environ.get("PORT", 5000))
    serve(app, host="0.0.0.0", port=port, threads=8)
