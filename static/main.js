document.addEventListener('DOMContentLoaded', () => {

    // ══════════════════════════════════════════════════════════════════════════
    // TRANSLATIONS  (English · Khmer · Turkish · Arabic · Russian)
    // ══════════════════════════════════════════════════════════════════════════
    const TRANSLATIONS = {
        en: {
            username: "Username", password: "Password", enter: "Enter",
            pos_system: "Point of Sale System",
            select_branch: "Select Branch", choose_branch: "— Choose your branch —",
            new_transaction: "New Order", logged_in_as: "Logged in as:",
            logout: "Logout", current_order: "Current Order",
            empty_order: "No items in order.", total: "Total",
            complete_sale: "Complete Sale", cancel_order: "Cancel Order",
            manage_products: "Products", manage_inventory: "Inventory",
            manage_users: "Manage Staff", daily_report: "Sales Report",
            monthly_summary: "Monthly Summary", branch_report: "Branch Report",
            daily_purchases: "Daily Purchases", daily_pnl: "Daily P&L",
            nav_operations: "Operations", nav_reports: "Reports",
            apply_discount: "Apply Discount", customer_name: "Customer / Table #",
            next_discount: "Next: Discount", next_payment: "Next: Payment",
            payment: "Payment", cash: "Cash", bank_transfer: "Bank Transfer",
            receipt: "Receipt", close: "Close", cancel: "Cancel",
            add_to_order: "Add to Order", quantity: "QUANTITY",
            park_tab: "Save to Tab", view_tabs: "View Tabs",
            active_tabs: "Active Tabs", active_orders: "Active Orders",
            order_history: "Order History", save_tab: "Save Tab",
            tab_label: "Name / Table #", all_items: "All Items",
            inventory_title: "Inventory", inv_search: "Search...",
            inv_filter_low: "Low Stock Only", inv_col_id: "ID",
            inv_col_name: "Name", inv_col_cat: "Category",
            inv_col_current: "Current Stock", inv_col_status: "Status",
            inv_save_bulk: "Save All Changes",
        },
        km: {
            username: "ឈ្មោះ​អ្នក​ប្រើ", password: "ពាក្យ​សម្ងាត់", enter: "ចូល",
            pos_system: "ប្រព័ន្ធ​លក់",
            select_branch: "ជ្រើស​សាខា", choose_branch: "— ជ្រើស​សាខា​របស់​អ្នក —",
            new_transaction: "បញ្ជាទិញ​ថ្មី", logged_in_as: "ចូល​ដោយ:",
            logout: "ចេញ", current_order: "បញ្ជាទិញ​បច្ចុប្បន្ន",
            empty_order: "គ្មាន​ទំនិញ​ក្នុង​បញ្ជាទិញ", total: "សរុប",
            complete_sale: "បញ្ចប់​ការ​លក់", cancel_order: "បោះបង់",
            manage_products: "ផលិតផល", manage_inventory: "ស្តុក",
            manage_users: "គ្រប់គ្រង​បុគ្គលិក", daily_report: "របាយការណ៍​ប្រចាំ​ថ្ងៃ",
            monthly_summary: "សង្ខេប​ប្រចាំ​ខែ", branch_report: "របាយការណ៍​សាខា",
            nav_operations: "ប្រតិបត្តិការ", nav_reports: "របាយការណ៍",
            apply_discount: "បន្ថែម​ការ​បញ្ចុះ​តម្លៃ", customer_name: "ឈ្មោះ / តុ",
            next_discount: "បន្ទាប់: បញ្ចុះ​តម្លៃ", next_payment: "បន្ទាប់: ការ​ទូទាត់",
            payment: "ការ​ទូទាត់", cash: "សាច់ប្រាក់", bank_transfer: "ផ្ទេរ​ប្រាក់",
            receipt: "វិក្កយបត្រ", close: "បិទ", cancel: "បោះបង់",
            add_to_order: "បន្ថែម​ទៅ​បញ្ជា", quantity: "ចំនួន",
            park_tab: "រក្សា​ទុក", view_tabs: "មើល​탭",
            active_tabs: "탭​សកម្ម", active_orders: "បញ្ជា​ដំណើរការ",
            order_history: "ប្រវត្តិ​បញ្ជា", save_tab: "រក្សា탭",
            tab_label: "ឈ្មោះ / លេខ​តុ", all_items: "ទំនិញ​ទាំង​អស់",
            inventory_title: "ស្តុក​ទំនិញ", inv_search: "ស្វែងរក...",
            inv_filter_low: "ស្តុក​ទាប​តែ​ប៉ុណ្ណោះ",
        },
        tr: {
            username: "Kullanıcı Adı", password: "Şifre", enter: "Giriş",
            pos_system: "Satış Noktası Sistemi",
            select_branch: "Şube Seçin", choose_branch: "— Şubenizi seçin —",
            new_transaction: "Yeni Sipariş", logged_in_as: "Giriş yapan:",
            logout: "Çıkış", current_order: "Mevcut Sipariş",
            empty_order: "Siparişte ürün yok.", total: "Toplam",
            complete_sale: "Satışı Tamamla", cancel_order: "Siparişi İptal Et",
            manage_products: "Ürünler", manage_inventory: "Stok",
            manage_users: "Personel Yönetimi", daily_report: "Günlük Rapor",
            monthly_summary: "Aylık Özet", branch_report: "Şube Raporu",
            nav_operations: "Operasyonlar", nav_reports: "Raporlar",
            apply_discount: "İndirim Uygula", customer_name: "Müşteri / Masa No",
            next_discount: "Sonraki: İndirim", next_payment: "Sonraki: Ödeme",
            payment: "Ödeme", cash: "Nakit", bank_transfer: "Banka Transferi",
            receipt: "Fiş", close: "Kapat", cancel: "İptal",
            add_to_order: "Siparişe Ekle", quantity: "MİKTAR",
            park_tab: "Taba Kaydet", view_tabs: "Tabları Görüntüle",
            active_tabs: "Aktif Tablar", active_orders: "Aktif Siparişler",
            order_history: "Sipariş Geçmişi", save_tab: "Tabı Kaydet",
            tab_label: "İsim / Masa No", all_items: "Tüm Ürünler",
            inventory_title: "Stok Yönetimi", inv_search: "Ara...",
            inv_filter_low: "Yalnızca Düşük Stok",
        },
        ar: {
            username: "اسم المستخدم", password: "كلمة المرور", enter: "دخول",
            pos_system: "نظام نقطة البيع",
            select_branch: "اختر الفرع", choose_branch: "— اختر فرعك —",
            new_transaction: "طلب جديد", logged_in_as: "تسجيل الدخول بـ:",
            logout: "خروج", current_order: "الطلب الحالي",
            empty_order: "لا توجد عناصر في الطلب.", total: "المجموع",
            complete_sale: "إتمام البيع", cancel_order: "إلغاء الطلب",
            manage_products: "المنتجات", manage_inventory: "المخزون",
            manage_users: "إدارة الموظفين", daily_report: "التقرير اليومي",
            monthly_summary: "الملخص الشهري", branch_report: "تقرير الفرع",
            nav_operations: "العمليات", nav_reports: "التقارير",
            apply_discount: "تطبيق خصم", customer_name: "اسم العميل / رقم الطاولة",
            next_discount: "التالي: الخصم", next_payment: "التالي: الدفع",
            payment: "الدفع", cash: "نقدي", bank_transfer: "تحويل بنكي",
            receipt: "إيصال", close: "إغلاق", cancel: "إلغاء",
            add_to_order: "أضف للطلب", quantity: "الكمية",
            park_tab: "حفظ الطلب", view_tabs: "عرض الطلبات",
            active_tabs: "الطلبات النشطة", active_orders: "الطلبات الجارية",
            order_history: "سجل الطلبات", save_tab: "حفظ",
            tab_label: "الاسم / رقم الطاولة", all_items: "جميع العناصر",
            inventory_title: "إدارة المخزون", inv_search: "بحث...",
            inv_filter_low: "المخزون المنخفض فقط",
        },
        ru: {
            username: "Имя пользователя", password: "Пароль", enter: "Войти",
            pos_system: "Система точки продаж",
            select_branch: "Выберите филиал", choose_branch: "— Выберите ваш филиал —",
            new_transaction: "Новый заказ", logged_in_as: "Вошёл как:",
            logout: "Выйти", current_order: "Текущий заказ",
            empty_order: "В заказе нет товаров.", total: "Итого",
            complete_sale: "Завершить продажу", cancel_order: "Отменить заказ",
            manage_products: "Продукты", manage_inventory: "Инвентарь",
            manage_users: "Управление персоналом", daily_report: "Дневной отчёт",
            monthly_summary: "Месячная сводка", branch_report: "Отчёт по филиалам",
            nav_operations: "Операции", nav_reports: "Отчёты",
            apply_discount: "Применить скидку", customer_name: "Имя клиента / Стол №",
            next_discount: "Далее: Скидка", next_payment: "Далее: Оплата",
            payment: "Оплата", cash: "Наличные", bank_transfer: "Банковский перевод",
            receipt: "Чек", close: "Закрыть", cancel: "Отмена",
            add_to_order: "Добавить в заказ", quantity: "КОЛИЧЕСТВО",
            park_tab: "Сохранить в вкладку", view_tabs: "Просмотр вкладок",
            active_tabs: "Активные вкладки", active_orders: "Активные заказы",
            order_history: "История заказов", save_tab: "Сохранить вкладку",
            tab_label: "Имя / Номер стола", all_items: "Все товары",
            inventory_title: "Управление инвентарём", inv_search: "Поиск...",
            inv_filter_low: "Только низкий запас",
        }
    };

    const KHR_RATE = 4100; // KHR per 1 USD — adjust as needed

    let currentLang = localStorage.getItem('ata_lang') || 'en';

    function t(key) {
        return (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) || key;
    }

    function applyTranslations(lang) {
        currentLang = lang;
        localStorage.setItem('ata_lang', lang);
        // RTL for Arabic
        document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const k = el.dataset.i18n;
            if (TRANSLATIONS[lang] && TRANSLATIONS[lang][k]) el.textContent = TRANSLATIONS[lang][k];
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const k = el.dataset.i18nPlaceholder;
            if (TRANSLATIONS[lang] && TRANSLATIONS[lang][k]) el.placeholder = TRANSLATIONS[lang][k];
        });
        // Keep all selectors in sync
        document.querySelectorAll('.language-selector').forEach(s => s.value = lang);
    }

    applyTranslations(currentLang);
    document.querySelectorAll('.language-selector').forEach(sel => {
        sel.addEventListener('change', e => applyTranslations(e.target.value));
    });

    // ══════════════════════════════════════════════════════════════════════════
    // UTILITIES
    // ══════════════════════════════════════════════════════════════════════════
    const get = id => document.getElementById(id);

    const views = { login: get('login-view'), pos: get('pos-view') };
    const modals = {
        quantity:   get('quantity-modal-overlay'),
        discount:   get('discount-modal-overlay'),
        customer:   get('customer-modal-overlay'),
        payment:    get('payment-modal-overlay'),
        receipt:    get('receipt-modal-overlay'),
        report:     get('report-modal-overlay'),
        management: get('management-modal-overlay'),
        tabs:       get('tabs-modal-overlay'),
        park:       get('park-modal-overlay'),
    };

    const showModal = m => m && m.classList.add('visible');
    const hideModal = m => m && m.classList.remove('visible');

    document.querySelectorAll('.modal-overlay').forEach(m => {
        m.addEventListener('click', e => {
            if (e.target.matches('.modal-overlay, .modal-close-button')) hideModal(m);
        });
    });

    function switchView(view) {
        Object.values(views).forEach(v => v.classList.remove('active'));
        view.classList.add('active');
    }

    // ══════════════════════════════════════════════════════════════════════════
    // API WRAPPER
    // ══════════════════════════════════════════════════════════════════════════
    const api = {
        _h: async res => {
            if (res.headers.get("Content-Type")?.includes("application/json")) {
                const data = await res.json();
                if (!res.ok) throw new Error(data.description || 'API error');
                return data;
            }
            if (!res.ok) throw new Error(await res.text());
            return res;
        },
        login:          async (u, p) => api._h(await fetch('/api/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username:u,password:p}) })),
        fetchProducts:  async ()     => api._h(await fetch('/api/products')),
        addProduct:     async d      => api._h(await fetch('/api/products', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        updateProduct:  async (id,d) => api._h(await fetch(`/api/products/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        deleteProduct:  async id     => api._h(await fetch(`/api/products/${id}`, { method:'DELETE' })),
        uploadProductImage: async (id,fd) => api._h(await fetch(`/api/products/${id}/upload_image`, { method:'POST', body:fd })),
        adjustStock:    async (id,s) => api._h(await fetch('/api/stock/adjust', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({productId:id,newStock:s}) })),
        checkout:       async d      => api._h(await fetch('/api/checkout', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        fetchReport:    async ds     => api._h(await fetch(`/api/sales_report/${ds}`)),
        fetchMonthlySummary: async m => api._h(await fetch(`/api/monthly_summary/${m}`)),
        fetchBranchReport: async ds  => api._h(await fetch(`/api/sales_report/by_branch/${ds}`)),
        fetchUsers:     async ()     => api._h(await fetch('/api/users')),
        fetchUserProfile: async u    => api._h(await fetch(`/api/users/${u}/profile`)),
        addUser:        async d      => api._h(await fetch('/api/users', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        deleteUser:     async u      => api._h(await fetch(`/api/users/${u}`, { method:'DELETE' })),
        fetchTabs:      async ()     => api._h(await fetch('/api/tabs')),
        saveTab:        async d      => api._h(await fetch('/api/tabs', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        deleteTab:      async id     => api._h(await fetch(`/api/tabs/${id}`, { method:'DELETE' })),
        updateTab:      async (id,d) => api._h(await fetch(`/api/tabs/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),

        // ── Purchases / Inventory ──────────────────────────────────────────
        fetchCatalogue:       async ()         => api._h(await fetch('/api/purchases/catalogue')),
        addCatalogueItem:     async d          => api._h(await fetch('/api/purchases/catalogue', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        updateCatalogueItem:  async (id,d)     => api._h(await fetch(`/api/purchases/catalogue/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        deleteCatalogueItem:  async id         => api._h(await fetch(`/api/purchases/catalogue/${id}`, { method:'DELETE' })),
        fetchDayPurchases:    async (dt,br)    => api._h(await fetch(`/api/purchases/${dt}/${br}`)),
        addPurchaseEntry:     async (dt,br,d)  => api._h(await fetch(`/api/purchases/${dt}/${br}/entry`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        updatePurchaseEntry:  async (dt,br,eid,d) => api._h(await fetch(`/api/purchases/${dt}/${br}/entry/${eid}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d) })),
        deletePurchaseEntry:  async (dt,br,eid)   => api._h(await fetch(`/api/purchases/${dt}/${br}/entry/${eid}`, { method:'DELETE' })),
        closePurchaseDay:     async (dt,br)    => api._h(await fetch(`/api/purchases/${dt}/${br}/close`, { method:'POST' })),
        reopenPurchaseDay:    async (dt,br)    => api._h(await fetch(`/api/purchases/${dt}/${br}/reopen`, { method:'POST' })),
        fetchMonthlyPurchases: async (m,br)   => api._h(await fetch(`/api/purchases/monthly/${m}/${br}`)),
        fetchDailyPnl:        async (dt,br)   => api._h(await fetch(`/api/daily_pnl/${dt}/${br}`)),
    };

    // ══════════════════════════════════════════════════════════════════════════
    // STATE
    // ══════════════════════════════════════════════════════════════════════════
    let currentUser   = null;
    let currentBranch = null;  // { id, name }
    let PRODUCTS      = {};
    let currentOrder  = [];
    let currentTabId  = null;
    let transactionDetails = {};
    let activeCharts  = {};

    const BRANCHES = {
        orussey: "ATA KEBAB (Orussey Market)",
        olympic:  "ATA KEBAB (Olympic Market)",
        russian: "ATA KEBAB (Russian Market)",
    };

    // ══════════════════════════════════════════════════════════════════════════
    // LOGIN
    // ══════════════════════════════════════════════════════════════════════════
    get('login-form').addEventListener('submit', async e => {
        e.preventDefault();
        const errEl      = get('error-message');
        const branchSel  = get('login-branch-selector');
        const branchId   = branchSel.value;

        if (!branchId) {
            errEl.textContent = 'Please select a branch.';
            return;
        }

        const fd = new FormData(e.target);
        try {
            const data = await api.login(fd.get('username'), fd.get('password'));
            currentBranch = { id: branchId, name: BRANCHES[branchId] };
            initializeApp(data);
        } catch (err) {
            errEl.textContent = err.message || 'Login failed.';
        }
    });

    // ══════════════════════════════════════════════════════════════════════════
    // APP INIT
    // ══════════════════════════════════════════════════════════════════════════
    async function initializeApp(loginData) {
        currentUser = { username: loginData.username, role: loginData.role };

        // Show/hide admin-only elements
        document.querySelectorAll('.admin-only').forEach(el => {
            el.style.display = currentUser.role === 'manager' ? '' : 'none';
        });

        // Update header labels
        get('pos-user-label').textContent = `${currentUser.username}`;
        get('pos-branch-label').textContent = currentBranch.name;
        get('drawer-user-name').textContent = currentUser.username;
        get('drawer-user-role').textContent  = currentUser.role;
        get('drawer-branch-badge').textContent = currentBranch.name;

        await refreshData();
        switchView(views.pos);
    }

    async function refreshData() {
        PRODUCTS = await api.fetchProducts();
        renderProductGrid();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // PRODUCT GRID
    // ══════════════════════════════════════════════════════════════════════════
    const CATEGORY_ORDER = ['Wraps', 'Burgers', 'Pita', 'Rice Plates', 'Other'];

    function getLocalName(prod) {
        const key = `name_${currentLang}`;
        return prod[key] || prod.name;
    }

    function renderProductGrid(filterCat = 'All Items') {
        const grid    = get('product-grid');
        const catBar  = get('category-filter');

        // Build category list
        const cats = ['All Items', ...CATEGORY_ORDER.filter(c =>
            Object.values(PRODUCTS).some(p => p.category === c && !p.hidden)
        )];

        catBar.innerHTML = cats.map(c => `
            <button class="cat-btn ${c === filterCat ? 'active' : ''}" data-cat="${c}">
                ${c}
            </button>`).join('');

        catBar.querySelectorAll('.cat-btn').forEach(btn => {
            btn.addEventListener('click', () => renderProductGrid(btn.dataset.cat));
        });

        const filtered = Object.entries(PRODUCTS)
            .filter(([, p]) => !p.hidden && (filterCat === 'All Items' || p.category === filterCat))
            .sort(([, a], [, b]) => {
                const ai = CATEGORY_ORDER.indexOf(a.category);
                const bi = CATEGORY_ORDER.indexOf(b.category);
                return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
            });

        grid.innerHTML = filtered.map(([id, p]) => {
            const usd    = parseFloat(p.price) || 0;
            const khr    = p.price_khr || Math.round(usd * KHR_RATE);
            const imgEl  = p.image_url
                ? `<img src="${p.image_url}" alt="${p.name}" class="product-thumb">`
                : `<div class="product-thumb-placeholder">🥙</div>`;
            return `
            <div class="product-card" data-id="${id}" data-price="${usd}">
                ${imgEl}
                <div class="product-card-body">
                    <span class="product-name">${getLocalName(p)}</span>
                    <span class="product-price">$${usd.toFixed(2)}</span>
                    <span class="product-price-khr">${khr.toLocaleString()}៛</span>
                </div>
            </div>`;
        }).join('');

        grid.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', () => openQuantityModal(card.dataset.id));
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // QUANTITY & MODIFIER MODAL
    // ══════════════════════════════════════════════════════════════════════════
    let _currentProductId = null;

    function openQuantityModal(productId) {
        _currentProductId = productId;
        const prod = PRODUCTS[productId];
        if (!prod) return;

        get('quantity-modal-title').textContent = getLocalName(prod);
        get('quantity-input').value = 1;

        // Render modifiers
        const modContainer = get('modifier-container');
        const mods = prod.modifiers || [];
        if (mods.length === 0) {
            modContainer.innerHTML = '';
        } else {
            modContainer.innerHTML = mods.map((mod, mi) => `
                <div class="modifier-group" style="margin-bottom:1rem;">
                    <label style="font-size:0.75rem;color:#aaa;letter-spacing:0.08em;display:block;margin-bottom:0.4rem;">
                        ${mod.label.toUpperCase()}
                    </label>
                    ${mod.type === 'choice'
                        ? mod.options.map((opt, oi) => `
                            <label class="mod-option-label">
                                <input type="radio" name="mod_${mi}" value="${oi}" ${oi===0?'checked':''}>
                                <span>${opt.name}${opt.price > 0 ? ` +$${opt.price.toFixed(2)}` : ''}</span>
                            </label>`).join('')
                        : mod.options.map((opt, oi) => `
                            <label class="mod-option-label">
                                <input type="checkbox" name="mod_${mi}_${oi}" value="${oi}">
                                <span>${opt.name}${opt.price > 0 ? ` +$${opt.price.toFixed(2)}` : ''}</span>
                            </label>`).join('')
                    }
                </div>`).join('');
        }

        // Quantity presets
        get('quantity-modal-overlay').querySelectorAll('.quantity-presets button').forEach(btn => {
            btn.onclick = () => { get('quantity-input').value = btn.textContent.trim(); };
        });

        showModal(modals.quantity);
    }

    get('quantity-confirm-button').addEventListener('click', () => {
        const prod = PRODUCTS[_currentProductId];
        if (!prod) return;

        const qty = parseInt(get('quantity-input').value) || 1;
        const mods = prod.modifiers || [];
        const selectedMods = [];
        let extraPrice = 0;

        mods.forEach((mod, mi) => {
            if (mod.type === 'choice') {
                const sel = modals.quantity.querySelector(`input[name="mod_${mi}"]:checked`);
                if (sel) {
                    const opt = mod.options[parseInt(sel.value)];
                    selectedMods.push({ name: opt.name, price: opt.price });
                    extraPrice += opt.price;
                }
            } else {
                mod.options.forEach((opt, oi) => {
                    const chk = modals.quantity.querySelector(`input[name="mod_${mi}_${oi}"]`);
                    if (chk && chk.checked) {
                        selectedMods.push({ name: opt.name, price: opt.price });
                        extraPrice += opt.price;
                    }
                });
            }
        });

        const basePrice = parseFloat(prod.price) || 0;
        const finalPrice = basePrice + extraPrice;

        // Build a unique key so the same product with different mods shows as separate lines
        const modKey = selectedMods.map(m => m.name).join('|');
        const uniqueKey = `${_currentProductId}_${modKey}`;

        const existing = currentOrder.find(i => i.unique_key === uniqueKey);
        if (existing) {
            existing.quantity += qty;
        } else {
            currentOrder.push({
                id:                 _currentProductId,
                unique_key:         uniqueKey,
                name:               getLocalName(prod),
                price:              finalPrice,
                price_at_addition:  finalPrice,
                quantity:           qty,
                selected_modifiers: selectedMods,
                category:           prod.category,
            });
        }

        hideModal(modals.quantity);
        renderCurrentOrder();
    });

    // ══════════════════════════════════════════════════════════════════════════
    // ORDER PANEL
    // ══════════════════════════════════════════════════════════════════════════
    function renderCurrentOrder() {
        const list     = get('order-list');
        const totalEl  = get('total-amount');
        const khrEl    = get('total-amount-khr');

        if (currentOrder.length === 0) {
            list.innerHTML = `<p class="empty-order-message">${t('empty_order')}</p>`;
            totalEl.textContent = '$0.00';
            khrEl.textContent   = '0 ៛';
            return;
        }

        list.innerHTML = currentOrder.map((item, idx) => {
            const modStr = item.selected_modifiers && item.selected_modifiers.length
                ? `<span class="item-mods">${item.selected_modifiers.map(m => m.name).join(', ')}</span>`
                : '';
            return `
            <div class="order-item">
                <div class="order-item-info">
                    <span class="order-item-name">${item.name}</span>
                    ${modStr}
                </div>
                <div class="order-item-controls">
                    <button class="qty-btn" data-idx="${idx}" data-delta="-1">−</button>
                    <span class="order-item-qty">${item.quantity}</span>
                    <button class="qty-btn" data-idx="${idx}" data-delta="1">+</button>
                    <span class="order-item-line">$${(item.price * item.quantity).toFixed(2)}</span>
                    <button class="remove-btn" data-idx="${idx}">✕</button>
                </div>
            </div>`;
        }).join('');

        // Attach qty/remove handlers
        list.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.idx);
                currentOrder[i].quantity += parseInt(btn.dataset.delta);
                if (currentOrder[i].quantity <= 0) currentOrder.splice(i, 1);
                renderCurrentOrder();
            });
        });
        list.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentOrder.splice(parseInt(btn.dataset.idx), 1);
                renderCurrentOrder();
            });
        });

        const total = currentOrder.reduce((s, i) => s + i.price * i.quantity, 0);
        totalEl.textContent = `$${total.toFixed(2)}`;
        khrEl.textContent   = `${Math.round(total * KHR_RATE).toLocaleString()} ៛`;
    }

    // ══════════════════════════════════════════════════════════════════════════
    // NEW TRANSACTION
    // ══════════════════════════════════════════════════════════════════════════
    get('new-transaction-btn').addEventListener('click', () => {
        currentOrder = [];
        currentTabId = null;
        renderCurrentOrder();
    });

    get('cancel-button').addEventListener('click', () => {
        if (currentOrder.length === 0) return;
        if (confirm('Cancel current order?')) {
            currentOrder = [];
            currentTabId = null;
            renderCurrentOrder();
        }
    });

    // ══════════════════════════════════════════════════════════════════════════
    // CHECKOUT FLOW: Customer → Discount → Payment → Complete
    // ══════════════════════════════════════════════════════════════════════════
    get('checkout-button').addEventListener('click', () => {
        if (currentOrder.length === 0) { alert('No items in order.'); return; }
        transactionDetails = {};
        get('customer-name-input').value = '';
        showModal(modals.customer);
    });

    get('customer-confirm-button').addEventListener('click', () => {
        transactionDetails.customerName = get('customer-name-input').value.trim() || 'Customer';
        hideModal(modals.customer);
        // Show discount modal
        const subtotal = currentOrder.reduce((s, i) => s + i.price * i.quantity, 0);
        get('discount-subtotal-display').textContent = `Subtotal: $${subtotal.toFixed(2)} (≈ ${Math.round(subtotal * KHR_RATE).toLocaleString()}៛)`;
        get('discount-input').value = 0;
        get('discount-preview').textContent = '';
        showModal(modals.discount);
    });

    // Discount presets
    modals.discount.querySelectorAll('.quantity-presets button').forEach(btn => {
        btn.addEventListener('click', () => {
            get('discount-input').value = btn.dataset.value;
            const subtotal = currentOrder.reduce((s, i) => s + i.price * i.quantity, 0);
            const disc = parseFloat(btn.dataset.value);
            const after = subtotal * (1 - disc / 100);
            get('discount-preview').textContent = `After discount: $${after.toFixed(2)}`;
        });
    });
    get('discount-input').addEventListener('input', () => {
        const subtotal = currentOrder.reduce((s, i) => s + i.price * i.quantity, 0);
        const disc = parseFloat(get('discount-input').value) || 0;
        const after = subtotal * (1 - disc / 100);
        get('discount-preview').textContent = disc > 0 ? `After discount: $${after.toFixed(2)}` : '';
    });

    get('discount-confirm-button').addEventListener('click', () => {
        transactionDetails.discountPercent = parseFloat(get('discount-input').value) || 0;
        hideModal(modals.discount);
        showModal(modals.payment);
    });

    // Payment selection
    modals.payment.querySelectorAll('button[data-method]').forEach(btn => {
        btn.addEventListener('click', async () => {
            transactionDetails.paymentMethod = btn.dataset.method;
            hideModal(modals.payment);
            await completeCheckout();
        });
    });

    async function completeCheckout() {
        try {
            const payload = {
                username:       currentUser.username,
                branchId:       currentBranch.id,
                customerName:   transactionDetails.customerName || 'Customer',
                order:          currentOrder.map(i => ({
                    id:                 i.id,
                    quantity:           i.quantity,
                    selected_modifiers: i.selected_modifiers,
                    price_at_addition:  i.price_at_addition,
                })),
                paymentMethod:    transactionDetails.paymentMethod,
                discountPercent:  transactionDetails.discountPercent,
            };

            const data = await api.checkout(payload);
            await refreshData();

            // Delete the tab if this came from one
            if (currentTabId) {
                try { await api.deleteTab(currentTabId); } catch(e) { /* best effort */ }
                currentTabId = null;
            }

            renderReceipt({ ...data, paymentMethod: transactionDetails.paymentMethod });
            showModal(modals.receipt);
            currentOrder = [];
            renderCurrentOrder();
        } catch (err) {
            alert(`Checkout failed: ${err.message}`);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // RECEIPT
    // ══════════════════════════════════════════════════════════════════════════
    function renderReceipt(data) {
        const subtotal      = data.subtotal || 0;
        const disc          = data.discount_percent || 0;
        const total         = data.total_verified || subtotal;
        const khrTotal      = Math.round(total * KHR_RATE);
        const items         = data.receipt_data || [];
        const now           = new Date().toLocaleString();

        get('receipt-content').innerHTML = `
            <div class="receipt-body">
                <div class="receipt-header-block">
                    <strong>🔥 ATA KEBAB</strong><br>
                    <small>${data.branch || currentBranch.name}</small><br>
                    <small>${now}</small>
                </div>
                <hr>
                <table class="receipt-table">
                    ${items.map(i => {
                        const modStr = i.selected_modifiers && i.selected_modifiers.length
                            ? `<br><small style="color:#aaa">${i.selected_modifiers.map(m=>m.name).join(', ')}</small>`
                            : '';
                        return `<tr>
                            <td>${i.name}${modStr}</td>
                            <td>x${i.quantity}</td>
                            <td>$${(i.price * i.quantity).toFixed(2)}</td>
                        </tr>`;
                    }).join('')}
                </table>
                <hr>
                ${disc > 0 ? `<div class="receipt-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
                              <div class="receipt-row"><span>Discount (${disc}%)</span><span>-$${(subtotal - total).toFixed(2)}</span></div>` : ''}
                <div class="receipt-row receipt-total"><span>TOTAL</span><span>$${total.toFixed(2)}</span></div>
                <div class="receipt-row receipt-khr"><span></span><span>≈ ${khrTotal.toLocaleString()} ៛</span></div>
                <div class="receipt-row"><span>Payment</span><span>${data.paymentMethod || ''}</span></div>
                <div class="receipt-row"><span>Customer</span><span>${data.customer_name || ''}</span></div>
                <div class="receipt-row"><span>Cashier</span><span>${currentUser.username}</span></div>
                <div style="text-align:center;margin-top:1rem;font-size:0.75rem;color:#aaa;">
                    Thank you! شكراً! Teşekkürler! Благодарим!<br>
                     អរគុណ!
                </div>
            </div>`;
    }

    get('print-receipt-btn').addEventListener('click', () => window.print());

    // ══════════════════════════════════════════════════════════════════════════
    // TABS (Parked orders)
    // ══════════════════════════════════════════════════════════════════════════
    get('park-order-btn').addEventListener('click', () => {
        if (currentOrder.length === 0) { alert('No items to save.'); return; }
        get('park-name-input').value = '';
        showModal(modals.park);
    });

    get('park-confirm-btn').addEventListener('click', async () => {
        const name = get('park-name-input').value.trim();
        if (!name) { alert('Please enter a name or table number.'); return; }
        try {
            if (currentTabId) {
                await api.updateTab(currentTabId, { items: JSON.parse(JSON.stringify(currentOrder)) });
            } else {
                await api.saveTab({ name, branch_id: currentBranch.id, items: JSON.parse(JSON.stringify(currentOrder)) });
            }
            currentOrder = [];
            currentTabId = null;
            renderCurrentOrder();
            hideModal(modals.park);
        } catch(e) { alert('Failed to save tab: ' + e.message); }
    });

    get('view-tabs-btn').addEventListener('click', () => {
        refreshTabsList();
        showModal(modals.tabs);
    });

    // Tab panel toggle
    get('pos-tab-active-btn').addEventListener('click', () => {
        get('pos-panel-active').style.display  = '';
        get('pos-panel-history').style.display = 'none';
        get('pos-tab-active-btn').classList.add('tab-toggle-active');
        get('pos-tab-history-btn').classList.remove('tab-toggle-active');
    });
    get('pos-tab-history-btn').addEventListener('click', () => {
        get('pos-panel-active').style.display  = 'none';
        get('pos-panel-history').style.display = '';
        get('pos-tab-history-btn').classList.add('tab-toggle-active');
        get('pos-tab-active-btn').classList.remove('tab-toggle-active');
        loadOrderHistory();
    });

    async function refreshTabsList() {
        const listEl = get('active-tabs-list');
        listEl.innerHTML = '<p style="color:#888;font-size:0.85rem;">Loading…</p>';
        try {
            const tabs = await api.fetchTabs();
            const entries = Object.values(tabs);
            if (entries.length === 0) {
                listEl.innerHTML = '<p style="color:#888;font-size:0.85rem;">No active tabs.</p>';
                return;
            }
            listEl.innerHTML = entries
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .map(tab => {
                    const itemSummary = (tab.items || []).slice(0, 3).map(i => `${i.quantity}× ${i.name}`).join(', ');
                    const total = (tab.items || []).reduce((s, i) => s + (i.price_at_addition || i.price || 0) * i.quantity, 0);
                    const branchLabel = tab.branch_id ? `<span style="font-size:0.68rem;color:#e67e22;">${BRANCHES[tab.branch_id] || tab.branch_id}</span>` : '';
                    return `
                    <div class="tab-card" data-tab-id="${tab.id}" style="border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:0.75rem;margin-bottom:0.6rem;cursor:pointer;">
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
                            <div style="flex:1;min-width:0;">
                                <div style="font-weight:600;font-size:0.9rem;">${tab.name}</div>
                                ${branchLabel}
                                <div style="font-size:0.72rem;color:#aaa;margin-top:2px;">${itemSummary}</div>
                            </div>
                            <div style="text-align:right;flex-shrink:0;">
                                <div style="color:#e67e22;font-weight:600;">$${total.toFixed(2)}</div>
                                <button class="delete-tab-btn" data-tab-id="${tab.id}"
                                    style="font-size:0.65rem;padding:2px 8px;background:rgba(200,50,50,0.1);color:#e07070;border:1px solid rgba(200,50,50,0.2);border-radius:6px;cursor:pointer;margin-top:4px;">
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>`;
                }).join('');

            // Load tab into order
            listEl.querySelectorAll('.tab-card').forEach(card => {
                card.addEventListener('click', e => {
                    if (e.target.closest('.delete-tab-btn')) return;
                    const tab = tabs[card.dataset.tabId];
                    if (!tab) return;
                    currentOrder  = JSON.parse(JSON.stringify(tab.items || []));
                    currentTabId  = tab.id;
                    renderCurrentOrder();
                    hideModal(modals.tabs);
                });
            });

            // Delete tab
            listEl.querySelectorAll('.delete-tab-btn').forEach(btn => {
                btn.addEventListener('click', async e => {
                    e.stopPropagation();
                    if (!confirm('Delete this tab?')) return;
                    try {
                        await api.deleteTab(btn.dataset.tabId);
                        if (currentTabId === btn.dataset.tabId) { currentTabId = null; }
                        refreshTabsList();
                    } catch(err) { alert(err.message); }
                });
            });
        } catch(err) {
            listEl.innerHTML = `<p style="color:#e07070;">${err.message}</p>`;
        }
    }

    async function loadOrderHistory() {
        const el = get('pos-order-history-list');
        const today = new Date().toISOString().slice(0, 10);
        el.innerHTML = '<p style="color:#888;font-size:0.85rem;">Loading today\'s sales…</p>';
        try {
            const data = await api.fetchReport(today);
            if (!data.transactions || data.transactions.length === 0) {
                el.innerHTML = '<p style="color:#888;font-size:0.85rem;">No sales today yet.</p>';
                return;
            }
            el.innerHTML = [...data.transactions].reverse().map(tx => `
                <div style="border:1px solid rgba(255,255,255,0.07);border-radius:8px;padding:0.6rem;margin-bottom:0.5rem;font-size:0.8rem;">
                    <div style="display:flex;justify-content:space-between;">
                        <span style="color:#e67e22;">${tx.time}</span>
                        <span style="color:#52b788;font-weight:600;">$${tx.net.toFixed(2)}</span>
                    </div>
                    <div style="color:#aaa;font-size:0.72rem;margin-top:2px;">${tx.customer_name || '—'} · ${tx.method}</div>
                    <div style="color:#888;font-size:0.72rem;">${tx.items.join(', ')}</div>
                </div>`).join('');
        } catch(err) {
            el.innerHTML = `<p style="color:#e07070;">${err.message}</p>`;
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // DRAWER & NAVIGATION
    // ══════════════════════════════════════════════════════════════════════════
    const drawer        = get('admin-drawer');
    const drawerOverlay = get('admin-drawer-overlay');
    const hamburgerBtn  = get('hamburger-btn');

    function openDrawer()  { drawer.classList.add('open'); drawerOverlay.classList.add('visible'); }
    function closeDrawer() { drawer.classList.remove('open'); drawerOverlay.classList.remove('visible'); }

    if (hamburgerBtn) hamburgerBtn.addEventListener('click', () => drawer.classList.contains('open') ? closeDrawer() : openDrawer());
    get('drawer-close-btn').addEventListener('click', closeDrawer);
    drawerOverlay.addEventListener('click', closeDrawer);

    get('drawer-logout-btn').addEventListener('click', () => {
        currentUser = null; currentBranch = null; currentOrder = [];
        switchView(views.login);
        get('login-branch-selector').value = '';
    });

    function dispatchAction(action) {
        closeDrawer();
        switch (action) {
            case 'daily-purchases':  openDailyPurchases(); break;
            case 'daily-pnl':        openDailyPnl(); break;
            case 'manage-products':  openProductMgt(); break;
            case 'manage-inventory': openInventoryDashboard(); break;
            case 'manage-users':     openUserMgt(); break;
            case 'daily-report':     openDailyReport(); break;
            case 'monthly-summary':  openMonthlySummary(); break;
            case 'branch-report':    openBranchReport(); break;
        }
    }

    drawer.addEventListener('click', e => {
        const btn = e.target.closest('.drawer-btn[data-action]');
        if (btn) dispatchAction(btn.dataset.action);
    });

    // ══════════════════════════════════════════════════════════════════════════
    // PRODUCT MANAGEMENT
    // ══════════════════════════════════════════════════════════════════════════
    async function openProductMgt() {
        get('management-title').textContent = t('manage_products');
        const mContent = get('management-content');
        mContent.innerHTML = '<p style="color:#888;">Loading…</p>';
        showModal(modals.management);

        const products = await api.fetchProducts();
        mContent.innerHTML = `
            <div style="display:flex;justify-content:flex-end;margin-bottom:0.75rem;">
                <button id="add-prod-btn" style="width:auto;padding:0.4rem 1rem;font-size:0.8rem;">＋ Add Product</button>
            </div>
            <div class="management-list" id="prod-list">
                ${Object.entries(products).map(([id, p]) => `
                <div class="item-card-long" style="flex-direction:column;align-items:flex-start;gap:0.3rem;">
                    <div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:0.5rem;">
                        <div>
                            <strong style="font-size:0.88rem;">${p.name}</strong>
                            <span style="font-size:0.7rem;color:#aaa;margin-left:0.5rem;">${p.category}</span>
                        </div>
                        <div style="display:flex;gap:0.4rem;flex-shrink:0;">
                            <span style="color:#e67e22;font-weight:600;font-size:0.85rem;">$${parseFloat(p.price||0).toFixed(2)}</span>
                            <button class="edit-prod-btn" data-id="${id}" style="padding:3px 10px;font-size:0.68rem;width:auto;min-height:26px;">Edit</button>
                        </div>
                    </div>
                </div>`).join('')}
            </div>`;

        mContent.querySelectorAll('.edit-prod-btn').forEach(btn => {
            btn.addEventListener('click', () => openProductForm(btn.dataset.id, products[btn.dataset.id]));
        });
        get('add-prod-btn').addEventListener('click', () => openProductForm(null, null));
    }

    function openProductForm(prodId, p) {
        const isEdit = !!prodId;
        const overlay = modals.management;
        const mContent = get('management-content');

        get('management-title').textContent = isEdit ? `Edit: ${p.name}` : 'Add Product';
        mContent.innerHTML = `
            <form id="prod-form" style="display:flex;flex-direction:column;gap:0.6rem;max-width:500px;">
                ${isEdit ? '' : '<div><label style="font-size:0.75rem;color:#aaa;">Product ID</label><input name="id" placeholder="e.g. W3" required style="margin-top:4px;"></div>'}
                <div><label style="font-size:0.75rem;color:#aaa;">Name (English)</label><input name="name" value="${isEdit ? p.name : ''}" required style="margin-top:4px;"></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
                    <div><label style="font-size:0.75rem;color:#aaa;">Price (USD)</label><input name="price" type="number" step="0.5" value="${isEdit ? p.price : ''}" style="margin-top:4px;"></div>
                    <div><label style="font-size:0.75rem;color:#aaa;">Cost (USD)</label><input name="cost" type="number" step="0.5" value="${isEdit ? p.cost || '' : ''}" style="margin-top:4px;"></div>
                </div>
                <div><label style="font-size:0.75rem;color:#aaa;">Category</label>
                    <select name="category" style="margin-top:4px;">
                        ${['Wraps','Burgers','Pita','Rice Plates','Other'].map(c => `<option value="${c}" ${isEdit && p.category===c?'selected':''}>${c}</option>`).join('')}
                    </select>
                </div>
                <div><label style="font-size:0.75rem;color:#aaa;">Stock</label><input name="stock" type="number" value="${isEdit ? p.stock : 999}" style="margin-top:4px;"></div>
                <p id="prod-form-error" style="color:#e07070;font-size:0.8rem;min-height:1rem;margin:0;"></p>
                <div style="display:flex;gap:0.5rem;">
                    <button type="submit">${isEdit ? 'Save Changes' : 'Add Product'}</button>
                    ${isEdit ? `<button type="button" id="del-prod-btn" class="cancel" style="background:rgba(200,50,50,0.15);color:#e07070;border-color:rgba(200,50,50,0.3);">Delete</button>` : ''}
                    <button type="button" class="modal-close-button cancel" style="margin:0;" onclick="void 0">Back</button>
                </div>
            </form>`;

        mContent.querySelector('.modal-close-button').addEventListener('click', openProductMgt);

        if (isEdit) {
            mContent.querySelector('#del-prod-btn').addEventListener('click', async () => {
                if (!confirm(`Delete "${p.name}"?`)) return;
                try { await api.deleteProduct(prodId); await refreshData(); openProductMgt(); }
                catch(e) { mContent.querySelector('#prod-form-error').textContent = e.message; }
            });
        }

        mContent.querySelector('#prod-form').addEventListener('submit', async e => {
            e.preventDefault();
            const fd   = new FormData(e.target);
            const data = Object.fromEntries(fd.entries());
            try {
                if (isEdit) { await api.updateProduct(prodId, {...p, ...data}); }
                else        { await api.addProduct(data); }
                await refreshData();
                openProductMgt();
            } catch(err) { mContent.querySelector('#prod-form-error').textContent = err.message; }
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // INVENTORY DASHBOARD
    // ══════════════════════════════════════════════════════════════════════════
    async function openInventoryDashboard() {
        get('management-title').textContent = t('inventory_title');
        const mContent = get('management-content');
        mContent.innerHTML = '<p style="color:#888;">Loading…</p>';
        showModal(modals.management);

        const products = await api.fetchProducts();
        const changes  = {};

        mContent.innerHTML = `
            <div style="display:flex;flex-direction:column;height:100%;">
                <div style="display:flex;gap:0.5rem;margin-bottom:0.75rem;flex-wrap:wrap;">
                    <input id="inv-search" placeholder="${t('inv_search')}" style="flex:1;min-width:160px;">
                    <label style="display:flex;align-items:center;gap:0.4rem;font-size:0.8rem;color:#aaa;">
                        <input type="checkbox" id="inv-low"> ${t('inv_filter_low')}
                    </label>
                </div>
                <div style="flex:1;overflow-y:auto;">
                    <table class="inventory-table" style="width:100%;border-collapse:collapse;">
                        <thead>
                            <tr>
                                <th>${t('inv_col_name')}</th>
                                <th>${t('inv_col_cat')}</th>
                                <th>${t('inv_col_current')}</th>
                                <th>${t('inv_col_status')}</th>
                            </tr>
                        </thead>
                        <tbody id="inv-tbody"></tbody>
                    </table>
                </div>
                <div style="padding-top:0.75rem;border-top:1px solid rgba(255,255,255,0.07);display:flex;justify-content:flex-end;gap:0.5rem;margin-top:0.5rem;">
                    <span id="inv-save-status" style="font-size:0.8rem;color:#52b788;align-self:center;"></span>
                    <button id="inv-save-btn" disabled style="width:auto;padding:0.4rem 1rem;">${t('inv_save_bulk')}</button>
                </div>
            </div>`;

        const tbody    = get('inv-tbody');
        const searchEl = get('inv-search');
        const lowEl    = get('inv-low');
        const saveBtn  = get('inv-save-btn');
        const statusEl = get('inv-save-status');

        const render = () => {
            const term   = searchEl.value.toLowerCase();
            const onlyLow = lowEl.checked;
            tbody.innerHTML = Object.entries(products)
                .filter(([, p]) => {
                    if (term && !p.name.toLowerCase().includes(term)) return false;
                    if (onlyLow && parseFloat(p.stock) > 20) return false;
                    return true;
                })
                .sort(([, a], [, b]) => parseFloat(a.stock) - parseFloat(b.stock))
                .map(([id, p]) => {
                    const stock = parseFloat(changes[id] ?? p.stock);
                    const low   = stock <= 20;
                    return `<tr>
                        <td style="padding:0.5rem;font-size:0.82rem;">${p.name}</td>
                        <td style="padding:0.5rem;font-size:0.75rem;color:#aaa;">${p.category}</td>
                        <td style="padding:0.5rem;">
                            <input type="number" class="stock-input" data-id="${id}" value="${stock}"
                                style="width:70px;font-size:0.85rem;padding:3px 6px;border-radius:6px;
                                       border:1px solid ${low?'rgba(220,80,80,0.4)':'rgba(255,255,255,0.1)'};
                                       background:rgba(255,255,255,0.05);color:${low?'#e07070':'inherit'};">
                        </td>
                        <td style="padding:0.5rem;font-size:0.75rem;color:${low?'#e07070':'#52b788'};">
                            ${low ? '⚠️ Low' : '✓ OK'}
                        </td>
                    </tr>`;
                }).join('');

            tbody.querySelectorAll('.stock-input').forEach(inp => {
                inp.addEventListener('input', () => {
                    changes[inp.dataset.id] = parseFloat(inp.value);
                    saveBtn.disabled = false;
                    statusEl.textContent = '';
                });
            });
        };

        render();
        searchEl.addEventListener('input', render);
        lowEl.addEventListener('change', render);

        saveBtn.addEventListener('click', async () => {
            saveBtn.disabled = true;
            saveBtn.textContent = 'Saving…';
            try {
                await Promise.all(Object.entries(changes).map(([id, val]) => api.adjustStock(id, val)));
                statusEl.textContent = '✓ Saved';
                Object.assign(products, Object.fromEntries(Object.entries(changes).map(([id, v]) => [id, {...products[id], stock:v}])));
                await refreshData();
                render();
            } catch(err) { statusEl.textContent = 'Error: ' + err.message; statusEl.style.color = '#e07070'; }
            finally { saveBtn.textContent = t('inv_save_bulk'); saveBtn.disabled = false; }
        });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // USER MANAGEMENT
    // ══════════════════════════════════════════════════════════════════════════
    async function openUserMgt() {
        get('management-title').textContent = t('manage_users');
        const mContent = get('management-content');
        mContent.innerHTML = '<p style="color:#888;">Loading…</p>';
        showModal(modals.management);

        const render = async () => {
            const users = await api.fetchUsers();
            mContent.innerHTML = `
                <div style="display:flex;flex-direction:column;height:100%;gap:0;">
                    <div style="flex:1;overflow-y:auto;">
                        ${Object.keys(users).sort().map(u => `
                        <div style="display:flex;justify-content:space-between;align-items:center;
                            padding:0.65rem 0.5rem;border-bottom:1px solid rgba(255,255,255,0.05);">
                            <span style="color:#e8e4dc;">${u}</span>
                            <div style="display:flex;align-items:center;gap:0.5rem;">
                                <span style="font-size:0.7rem;color:#e07b2a;background:rgba(224,123,42,0.1);
                                    padding:2px 8px;border-radius:100px;">${users[u].role}</span>
                                ${u !== 'admin' ? `<button class="del-user-btn" data-u="${u}"
                                    style="padding:2px 8px;font-size:0.65rem;min-height:22px;
                                    background:rgba(200,50,50,0.08);color:#e07070;
                                    border:1px solid rgba(200,50,50,0.2);border-radius:6px;cursor:pointer;">✕</button>` : ''}
                            </div>
                        </div>`).join('')}
                    </div>
                    <div style="border-top:1px solid rgba(255,255,255,0.07);padding-top:0.75rem;flex-shrink:0;">
                        <div style="font-size:0.62rem;color:#888;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.5rem;">Add Staff</div>
                        <div style="display:flex;flex-direction:column;gap:0.4rem;">
                            <input id="new-u" placeholder="Username" style="width:100%;box-sizing:border-box;">
                            <input id="new-p" type="password" placeholder="Password" style="width:100%;box-sizing:border-box;">
                            <button id="add-u-btn">Add User</button>
                            <p id="add-u-err" style="color:#e07070;font-size:0.8rem;min-height:1rem;margin:0;"></p>
                        </div>
                    </div>
                </div>`;

            mContent.querySelectorAll('.del-user-btn').forEach(btn => {
                btn.addEventListener('click', async () => {
                    if (!confirm(`Delete user "${btn.dataset.u}"?`)) return;
                    try { await api.deleteUser(btn.dataset.u); render(); }
                    catch(e) { alert(e.message); }
                });
            });

            get('add-u-btn').addEventListener('click', async () => {
                const u = get('new-u').value.trim();
                const p = get('new-p').value;
                const errEl = get('add-u-err');
                errEl.textContent = '';
                if (!u || !p) { errEl.textContent = 'Username and password required.'; return; }
                try { await api.addUser({username: u, password: p}); get('new-u').value=''; get('new-p').value=''; render(); }
                catch(e) { errEl.textContent = e.message; }
            });
        };
        render();
    }

    // ══════════════════════════════════════════════════════════════════════════
    // REPORTS
    // ══════════════════════════════════════════════════════════════════════════
    function openDailyReport() {
        const today = new Date().toISOString().slice(0, 10);
        get('report-title').textContent = t('daily_report');
        get('report-datepicker').innerHTML = `<label>Date: <input type="date" id="r-date" value="${today}"></label>`;
        get('report-content').innerHTML = '';
        showModal(modals.report);

        const load = async (ds) => {
            get('report-content').innerHTML = '<p style="color:#888;">Loading…</p>';
            try {
                const data = await api.fetchReport(ds);
                if (!data.transactions.length) { get('report-content').innerHTML = '<p>No sales on this date.</p>'; return; }
                get('report-content').innerHTML = `
                    <table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
                        <thead><tr style="border-bottom:1px solid rgba(255,255,255,0.1);">
                            <th style="padding:6px;text-align:left;">Time</th>
                            <th>Customer</th><th>Branch</th><th>Method</th><th>Total</th><th>Items</th>
                        </tr></thead>
                        <tbody>
                            ${data.transactions.map(r => `
                            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
                                <td style="padding:6px;">${r.time}</td>
                                <td style="padding:6px;">${r.customer_name||'—'}</td>
                                <td style="padding:6px;font-size:0.7rem;color:#aaa;">${r.branch||'—'}</td>
                                <td style="padding:6px;">${r.method}</td>
                                <td style="padding:6px;color:#52b788;">$${r.net.toFixed(2)}</td>
                                <td style="padding:6px;color:#aaa;font-size:0.72rem;">${r.items.join(', ')}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                    <div style="padding:0.75rem;text-align:right;font-weight:600;color:#e67e22;">
                        Total: $${data.grand_total.toFixed(2)} | Profit: $${(data.grand_total - data.total_cogs).toFixed(2)}
                    </div>`;
            } catch(e) { get('report-content').innerHTML = `<p style="color:#e07070;">${e.message}</p>`; }
        };

        get('r-date').addEventListener('change', e => load(e.target.value));
        load(today);
    }

    function openMonthlySummary() {
        const month = new Date().toISOString().slice(0, 7);
        get('report-title').textContent = t('monthly_summary');
        get('report-datepicker').innerHTML = `<label>Month: <input type="month" id="r-month" value="${month}"></label>`;
        get('report-content').innerHTML = '';
        showModal(modals.report);

        const load = async (m) => {
            get('report-content').innerHTML = '<p style="color:#888;">Loading…</p>';
            try {
                const data = await api.fetchMonthlySummary(m);
                if (!Object.keys(data.summary).length) { get('report-content').innerHTML = '<p>No sales this month.</p>'; return; }
                get('report-content').innerHTML = `
                    <table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
                        <thead><tr style="border-bottom:1px solid rgba(255,255,255,0.1);">
                            <th style="padding:6px;text-align:left;">Date</th><th>Sales</th><th>Cash</th><th>Bank Transfer</th><th>Profit</th>
                        </tr></thead>
                        <tbody>
                            ${Object.entries(data.summary).sort().map(([d, day]) => `
                            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
                                <td style="padding:6px;">${d}</td>
                                <td style="padding:6px;color:#52b788;">$${day.total.toFixed(2)}</td>
                                <td style="padding:6px;">$${(day.Cash||0).toFixed(2)}</td>
                                <td style="padding:6px;">$${(day['Bank Transfer']||0).toFixed(2)}</td>
                                <td style="padding:6px;color:#e67e22;">$${(day.total-day.cogs).toFixed(2)}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                    <div style="padding:0.75rem;text-align:right;font-weight:600;color:#e67e22;">
                        Monthly Total: $${data.grand_total.toFixed(2)} | Profit: $${(data.grand_total - data.total_cogs).toFixed(2)}
                    </div>`;
            } catch(e) { get('report-content').innerHTML = `<p style="color:#e07070;">${e.message}</p>`; }
        };

        get('r-month').addEventListener('change', e => load(e.target.value));
        load(month);
    }

    function openBranchReport() {
        const today = new Date().toISOString().slice(0, 10);
        get('report-title').textContent = t('branch_report');
        get('report-datepicker').innerHTML = `<label>Date: <input type="date" id="r-branch-date" value="${today}"></label>`;
        get('report-content').innerHTML = '';
        showModal(modals.report);

        const load = async (ds) => {
            get('report-content').innerHTML = '<p style="color:#888;">Loading…</p>';
            try {
                const data = await api.fetchBranchReport(ds);
                if (!Object.keys(data).length) { get('report-content').innerHTML = '<p>No sales on this date.</p>'; return; }
                get('report-content').innerHTML = `
                    <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
                        <thead><tr style="border-bottom:1px solid rgba(255,255,255,0.1);">
                            <th style="padding:8px;text-align:left;">Branch</th>
                            <th style="padding:8px;">Transactions</th>
                            <th style="padding:8px;">Total Sales</th>
                        </tr></thead>
                        <tbody>
                            ${Object.entries(data).sort((a,b) => b[1].total - a[1].total).map(([branch, info]) => `
                            <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
                                <td style="padding:8px;font-weight:600;">${branch}</td>
                                <td style="padding:8px;text-align:center;color:#aaa;">${info.transactions}</td>
                                <td style="padding:8px;text-align:right;color:#52b788;font-weight:600;">$${info.total.toFixed(2)}</td>
                            </tr>`).join('')}
                        </tbody>
                    </table>
                    <div style="padding:0.75rem;text-align:right;font-weight:600;color:#e67e22;">
                        Combined: $${Object.values(data).reduce((s,d) => s + d.total, 0).toFixed(2)}
                    </div>`;
            } catch(e) { get('report-content').innerHTML = `<p style="color:#e07070;">${e.message}</p>`; }
        };

        get('r-branch-date').addEventListener('change', e => load(e.target.value));
        load(today);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // DAILY PURCHASES SYSTEM
    // ══════════════════════════════════════════════════════════════════════════

    const PURCHASE_CATEGORIES = [
        'Protein','Bread','Vegetables','Sauce & Oil','Condiments & Spice',
        'Drinks','Salary','Maintenance','Logistics','Rent','Electricity','Others'
    ];

    const PNL_LABELS = {
        food_cogs: 'Food COGS', labour: 'Labour', overhead: 'Overhead', opex: 'Operating Expenses'
    };

    const STATUS_HTML = (status) => status === 'paid'
        ? `<span class="pur-badge paid">✅ PAID / CLOSED</span>`
        : `<span class="pur-badge unpaid">🔴 UNPAID / OPEN</span>`;

    function fmtUsd(v)  { return `$${parseFloat(v||0).toFixed(2)}`; }
    function fmtKhr(v)  { return `${Math.round(v||0).toLocaleString()} ៛`; }

    // ── Main purchases screen ─────────────────────────────────────────────────
    async function openDailyPurchases() {
        const mContent = get('management-content');
        get('management-title').textContent = '🛒 Daily Purchases';
        mContent.innerHTML = '<p style="color:#888;">Loading…</p>';
        showModal(modals.management);

        const today = new Date().toISOString().slice(0, 10);
        let catalogue = [];
        try { catalogue = await api.fetchCatalogue(); } catch(e) { /* continue without */ }

        const render = async (dateStr) => {
            mContent.innerHTML = '<p style="color:#888;">Loading…</p>';
            let day;
            try { day = await api.fetchDayPurchases(dateStr, currentBranch.id); }
            catch(e) { mContent.innerHTML = `<p style="color:#e07070;">${e.message}</p>`; return; }

            const totals   = day.totals || {};
            const isPaid   = day.status === 'paid';
            const entries  = day.entries || [];

            // Group entries by category for display
            const byCat = {};
            entries.forEach(e => {
                if (!byCat[e.category]) byCat[e.category] = [];
                byCat[e.category].push(e);
            });

            mContent.innerHTML = `
            <div class="pur-shell">

                <!-- Header bar -->
                <div class="pur-topbar">
                    <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
                        <input type="date" id="pur-date" value="${dateStr}"
                            style="background:var(--surface2);border:1px solid var(--border);border-radius:8px;
                                   color:var(--text-primary);padding:0.35rem 0.6rem;font-family:var(--font);font-size:0.85rem;">
                        ${STATUS_HTML(day.status)}
                    </div>
                    <div style="display:flex;gap:0.5rem;align-items:center;">
                        ${!isPaid
                            ? `<button id="pur-add-btn" class="pur-action-btn primary">＋ Add Purchase</button>
                               <button id="pur-close-btn" class="pur-action-btn danger"
                                   ${entries.length === 0 ? 'disabled title="Add entries first"' : ''}>
                                   🔒 Close Day
                               </button>`
                            : `<button id="pur-reopen-btn" class="pur-action-btn">↩ Re-open</button>`
                        }
                        <a href="/api/purchases/export/${dateStr}/${currentBranch.id}"
                           class="pur-action-btn" style="text-decoration:none;">⬇ CSV</a>
                    </div>
                </div>

                <!-- Totals strip -->
                <div class="pur-totals-strip">
                    <div class="pur-total-chip">
                        <span class="ptc-label">Total Spent</span>
                        <span class="ptc-value usd">${fmtUsd(totals.grand_usd)}</span>
                        <span class="ptc-value khr">${fmtKhr(totals.grand_khr)}</span>
                    </div>
                    <div class="pur-total-chip">
                        <span class="ptc-label">Food COGS</span>
                        <span class="ptc-value">${fmtUsd(totals.food_cogs)}</span>
                    </div>
                    <div class="pur-total-chip">
                        <span class="ptc-label">Labour</span>
                        <span class="ptc-value">${fmtUsd(totals.labour)}</span>
                    </div>
                    <div class="pur-total-chip">
                        <span class="ptc-label">Overhead</span>
                        <span class="ptc-value">${fmtUsd(totals.overhead)}</span>
                    </div>
                    <div class="pur-total-chip">
                        <span class="ptc-label">Opex</span>
                        <span class="ptc-value">${fmtUsd(totals.opex)}</span>
                    </div>
                </div>

                <!-- Entry list -->
                <div class="pur-list" id="pur-list">
                ${entries.length === 0
                    ? `<p style="color:#888;text-align:center;padding:2rem;font-size:0.85rem;">
                        No purchases logged for ${dateStr}.<br>
                        ${!isPaid ? 'Tap <strong>＋ Add Purchase</strong> to start.' : ''}
                       </p>`
                    : Object.entries(byCat).map(([cat, items]) => `
                        <div class="pur-category-group">
                            <div class="pur-cat-header">
                                <span>${cat}</span>
                                <span class="pur-cat-total">${fmtUsd(items.reduce((s,e) => s + (e.amount_usd||0), 0))}</span>
                            </div>
                            ${items.map(e => `
                            <div class="pur-entry" data-id="${e.id}">
                                <div class="pur-entry-left">
                                    <div class="pur-entry-name">
                                        ${e.item_name}
                                        ${e.staff_name ? `<span class="pur-staff-tag">👤 ${e.staff_name}</span>` : ''}
                                    </div>
                                    <div class="pur-entry-meta">
                                        ${e.quantity} ${e.unit}
                                        · <span class="pur-ts">${new Date(e.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>
                                        ${e.notes ? `· <em style="color:#888;">${e.notes}</em>` : ''}
                                    </div>
                                </div>
                                <div class="pur-entry-right">
                                    <div class="pur-entry-usd">${fmtUsd(e.amount_usd)}</div>
                                    <div class="pur-entry-khr">${fmtKhr(e.amount_khr)}</div>
                                    ${!isPaid ? `
                                    <div class="pur-entry-actions">
                                        <button class="pur-edit-btn" data-id="${e.id}" title="Edit">✏️</button>
                                        <button class="pur-del-btn"  data-id="${e.id}" title="Delete">🗑</button>
                                    </div>` : ''}
                                </div>
                            </div>`).join('')}
                        </div>`).join('')
                }
                </div>

            </div>`;

            // Date change
            get('pur-date').addEventListener('change', e => render(e.target.value));

            // Add button
            get('pur-add-btn')?.addEventListener('click', () => openPurchaseForm(dateStr, null, catalogue, () => render(dateStr)));

            // Edit buttons
            mContent.querySelectorAll('.pur-edit-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const entry = entries.find(e => e.id === btn.dataset.id);
                    if (entry) openPurchaseForm(dateStr, entry, catalogue, () => render(dateStr));
                });
            });

            // Delete buttons
            mContent.querySelectorAll('.pur-del-btn').forEach(btn => {
                btn.addEventListener('click', async () => {
                    if (!confirm('Delete this entry?')) return;
                    try {
                        await api.deletePurchaseEntry(dateStr, currentBranch.id, btn.dataset.id);
                        render(dateStr);
                    } catch(e) { alert(e.message); }
                });
            });

            // Close day
            get('pur-close-btn')?.addEventListener('click', async () => {
                if (!confirm(`Mark all purchases for ${dateStr} as PAID and close the day?`)) return;
                try {
                    await api.closePurchaseDay(dateStr, currentBranch.id);
                    render(dateStr);
                    // Update drawer badge
                    updatePurchaseBadge(dateStr);
                } catch(e) { alert(e.message); }
            });

            // Re-open day
            get('pur-reopen-btn')?.addEventListener('click', async () => {
                if (!confirm('Re-open this day for editing?')) return;
                try { await api.reopenPurchaseDay(dateStr, currentBranch.id); render(dateStr); }
                catch(e) { alert(e.message); }
            });
        };

        render(today);
    }

    // ── Purchase entry form (add & edit) ──────────────────────────────────────
    function openPurchaseForm(dateStr, existingEntry, catalogue, onSave) {
        const isEdit = !!existingEntry;
        const e      = existingEntry || {};

        // Build catalogue selector options
        const catOptions = catalogue.map(c =>
            `<option value="${c.id}" data-cat="${c.category}" data-unit="${c.unit}"
                data-std-qty="${c.standard_qty}" data-fixed="${c.is_fixed}"
                data-usd="${c.fixed_amount_usd||''}" data-khr="${c.fixed_amount_khr||''}"
                data-fcur="${c.fixed_currency}"
                ${isEdit && e.item_name === c.name ? 'selected' : ''}>
                ${c.name} (${c.category})
            </option>`
        ).join('');

        // Overlay
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay visible';
        overlay.style.zIndex = '3000';
        overlay.innerHTML = `
        <div class="modal" style="max-width:480px;">
            <h3>${isEdit ? '✏️ Edit Purchase' : '＋ Add Purchase'}</h3>

            <!-- Catalogue selector -->
            <div class="pf-row">
                <label class="pf-label">Select Item</label>
                <select id="pf-catalogue" style="width:100%;">
                    <option value="">— Type manually —</option>
                    ${catOptions}
                </select>
            </div>

            <!-- Item name (manual) -->
            <div class="pf-row">
                <label class="pf-label">Item Name *</label>
                <input id="pf-name" type="text" value="${e.item_name||''}" placeholder="e.g. Chicken" required>
            </div>

            <!-- Category -->
            <div class="pf-row">
                <label class="pf-label">Category *</label>
                <select id="pf-category">
                    ${PURCHASE_CATEGORIES.map(c => `<option value="${c}" ${(e.category||'Protein')===c?'selected':''}>${c}</option>`).join('')}
                </select>
            </div>

            <!-- Qty + Unit side by side -->
            <div class="pf-row" style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
                <div>
                    <label class="pf-label">Quantity *</label>
                    <input id="pf-qty" type="number" step="0.01" min="0" value="${e.quantity||1}">
                </div>
                <div>
                    <label class="pf-label">Unit</label>
                    <input id="pf-unit" type="text" value="${e.unit||''}" placeholder="kg / pcs / box…">
                </div>
            </div>

            <!-- Currency toggle -->
            <div class="pf-row">
                <label class="pf-label">Currency & Amount *</label>
                <div class="pf-currency-row">
                    <div class="pf-cur-toggle">
                        <button id="pf-btn-usd" class="pf-cur-btn ${(e.currency||'USD')==='USD'?'active':''}">USD $</button>
                        <button id="pf-btn-khr" class="pf-cur-btn ${e.currency==='KHR'?'active':''}">KHR ៛</button>
                    </div>
                    <div style="display:flex;gap:0.4rem;flex:1;">
                        <div style="flex:1;">
                            <label class="pf-label" style="font-size:0.65rem;">USD Amount</label>
                            <input id="pf-usd" type="number" step="0.01" min="0"
                                value="${e.amount_usd||''}" placeholder="0.00"
                                style="border-color:${(e.currency||'USD')==='USD'?'var(--ember)':'var(--border)'};">
                        </div>
                        <div style="flex:1;">
                            <label class="pf-label" style="font-size:0.65rem;">KHR Amount ៛</label>
                            <input id="pf-khr" type="number" step="1" min="0"
                                value="${e.amount_khr||''}" placeholder="0"
                                style="border-color:${e.currency==='KHR'?'var(--ember)':'var(--border)'};">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Staff name (shows only for Salary) -->
            <div class="pf-row" id="pf-staff-row" style="${(e.category||'')!=='Salary'?'display:none;':''}">
                <label class="pf-label">Staff Name *</label>
                <input id="pf-staff" type="text" value="${e.staff_name||''}" placeholder="Staff member name">
            </div>

            <!-- Notes -->
            <div class="pf-row">
                <label class="pf-label">Notes</label>
                <input id="pf-notes" type="text" value="${e.notes||''}" placeholder="Optional">
            </div>

            <p id="pf-error" style="color:#e07070;font-size:0.8rem;min-height:1rem;margin:0;"></p>

            <div style="display:flex;gap:0.5rem;margin-top:0.5rem;">
                <button id="pf-save-btn">${isEdit ? 'Save Changes' : 'Add Entry'}</button>
                <button class="cancel" id="pf-cancel-btn">Cancel</button>
            </div>
        </div>`;

        document.body.appendChild(overlay);

        const pfName     = overlay.querySelector('#pf-name');
        const pfCat      = overlay.querySelector('#pf-category');
        const pfQty      = overlay.querySelector('#pf-qty');
        const pfUnit     = overlay.querySelector('#pf-unit');
        const pfUsd      = overlay.querySelector('#pf-usd');
        const pfKhr      = overlay.querySelector('#pf-khr');
        const pfStaff    = overlay.querySelector('#pf-staff');
        const pfNotes    = overlay.querySelector('#pf-notes');
        const pfError    = overlay.querySelector('#pf-error');
        const pfCatalogue= overlay.querySelector('#pf-catalogue');
        const staffRow   = overlay.querySelector('#pf-staff-row');
        const btnUsd     = overlay.querySelector('#pf-btn-usd');
        const btnKhr     = overlay.querySelector('#pf-btn-khr');

        let activeCurrency = e.currency || 'USD';
        const KHR = 4100;

        // Currency toggle behaviour
        const setCurrency = (cur) => {
            activeCurrency = cur;
            btnUsd.classList.toggle('active', cur === 'USD');
            btnKhr.classList.toggle('active', cur === 'KHR');
            pfUsd.style.borderColor = cur === 'USD' ? 'var(--ember)' : 'var(--border)';
            pfKhr.style.borderColor = cur === 'KHR' ? 'var(--ember)' : 'var(--border)';
        };
        btnUsd.addEventListener('click', () => setCurrency('USD'));
        btnKhr.addEventListener('click', () => setCurrency('KHR'));

        // Auto-convert on blur
        pfUsd.addEventListener('blur', () => {
            if (pfUsd.value && !pfKhr.value)
                pfKhr.value = Math.round(parseFloat(pfUsd.value) * KHR);
        });
        pfKhr.addEventListener('blur', () => {
            if (pfKhr.value && !pfUsd.value)
                pfUsd.value = (parseFloat(pfKhr.value) / KHR).toFixed(2);
        });

        // Show/hide staff field based on category
        pfCat.addEventListener('change', () => {
            staffRow.style.display = pfCat.value === 'Salary' ? '' : 'none';
        });

        // Catalogue auto-fill
        pfCatalogue.addEventListener('change', () => {
            const opt = pfCatalogue.options[pfCatalogue.selectedIndex];
            if (!opt.value) return;
            const item = catalogue.find(c => c.id === opt.value);
            if (!item) return;
            pfName.value  = item.name;
            pfCat.value   = item.category;
            pfQty.value   = item.standard_qty || 1;
            pfUnit.value  = item.unit || '';
            staffRow.style.display = item.category === 'Salary' ? '' : 'none';
            // Pre-fill price only if fixed
            if (item.is_fixed) {
                setCurrency(item.fixed_currency || 'USD');
                if (item.fixed_amount_usd) pfUsd.value = item.fixed_amount_usd;
                if (item.fixed_amount_khr) pfKhr.value = item.fixed_amount_khr;
                // Auto-compute missing side
                if (item.fixed_amount_usd && !item.fixed_amount_khr)
                    pfKhr.value = Math.round(parseFloat(item.fixed_amount_usd) * KHR);
                if (item.fixed_amount_khr && !item.fixed_amount_usd)
                    pfUsd.value = (parseFloat(item.fixed_amount_khr) / KHR).toFixed(2);
            }
        });

        // Save
        overlay.querySelector('#pf-save-btn').addEventListener('click', async () => {
            pfError.textContent = '';
            const name = pfName.value.trim();
            const cat  = pfCat.value;
            const qty  = parseFloat(pfQty.value);
            const usd  = pfUsd.value !== '' ? parseFloat(pfUsd.value) : null;
            const khr  = pfKhr.value !== '' ? parseFloat(pfKhr.value) : null;

            if (!name)      { pfError.textContent = 'Item name is required.'; return; }
            if (!cat)       { pfError.textContent = 'Category is required.'; return; }
            if (isNaN(qty) || qty <= 0) { pfError.textContent = 'Valid quantity required.'; return; }
            if (usd === null && khr === null) { pfError.textContent = 'Enter at least one amount (USD or KHR).'; return; }
            if (cat === 'Salary' && !pfStaff.value.trim()) { pfError.textContent = 'Staff name required for Salary.'; return; }

            const payload = {
                item_name:  name,
                category:   cat,
                quantity:   qty,
                unit:       pfUnit.value.trim(),
                currency:   activeCurrency,
                amount_usd: usd,
                amount_khr: khr,
                staff_name: pfStaff.value.trim(),
                notes:      pfNotes.value.trim(),
            };

            try {
                if (isEdit) {
                    await api.updatePurchaseEntry(dateStr, currentBranch.id, e.id, payload);
                } else {
                    await api.addPurchaseEntry(dateStr, currentBranch.id, payload);
                }
                overlay.remove();
                onSave();
            } catch(err) { pfError.textContent = err.message; }
        });

        overlay.querySelector('#pf-cancel-btn').addEventListener('click', () => overlay.remove());
        overlay.addEventListener('click', ev => { if (ev.target === overlay) overlay.remove(); });
    }

    // ── Update drawer badge (unpaid indicator) ────────────────────────────────
    async function updatePurchaseBadge(dateStr) {
        const badge = get('purchases-status-badge');
        if (!badge || !currentBranch) return;
        try {
            const day = await api.fetchDayPurchases(dateStr, currentBranch.id);
            badge.textContent  = day.status === 'paid' ? '' : `${(day.entries||[]).length} unpaid`;
            badge.className    = `drawer-badge ${day.status === 'paid' ? '' : 'badge-unpaid'}`;
        } catch(e) { /* silent */ }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // DAILY P&L REPORT
    // ══════════════════════════════════════════════════════════════════════════
    function openDailyPnl() {
        const today = new Date().toISOString().slice(0, 10);
        get('report-title').textContent = '💰 Daily P&L';
        get('report-datepicker').innerHTML = `<label>Date: <input type="date" id="pnl-date" value="${today}"></label>`;
        get('report-content').innerHTML = '';
        showModal(modals.report);

        const load = async (ds) => {
            get('report-content').innerHTML = '<p style="color:#888;">Calculating…</p>';
            try {
                const pnl = await api.fetchDailyPnl(ds, currentBranch.id);

                const profitColor = pnl.net_profit >= 0 ? '#27ae60' : '#e07070';
                const profitIcon  = pnl.net_profit >= 0 ? '📈' : '📉';

                // Build by-category breakdown
                const catRows = Object.entries(pnl.by_category || {})
                    .sort((a,b) => b[1] - a[1])
                    .map(([cat, amt]) => `
                    <tr style="font-size:0.8rem;">
                        <td style="padding:4px 8px;color:#aaa;">↳ ${cat}</td>
                        <td style="padding:4px 8px;text-align:right;">$${amt.toFixed(2)}</td>
                    </tr>`).join('');

                get('report-content').innerHTML = `
                <div class="pnl-card">

                    <!-- Branch + Status -->
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                        <div>
                            <div style="font-size:0.7rem;color:#aaa;text-transform:uppercase;letter-spacing:0.08em;">Branch</div>
                            <div style="font-weight:600;">${pnl.branch_name}</div>
                        </div>
                        ${STATUS_HTML(pnl.purchase_status)}
                    </div>

                    <!-- P&L Statement -->
                    <table class="pnl-table">
                        <tbody>
                            <tr class="pnl-section-header">
                                <td colspan="2">Revenue</td>
                            </tr>
                            <tr class="pnl-row">
                                <td>Sales Revenue</td>
                                <td class="pnl-value green">$${pnl.revenue.toFixed(2)}</td>
                            </tr>
                            <tr style="font-size:0.72rem;">
                                <td style="color:#aaa;padding:2px 8px;">↳ ${pnl.transactions} transaction${pnl.transactions!==1?'s':''}</td>
                                <td></td>
                            </tr>

                            <tr class="pnl-section-header">
                                <td colspan="2">Costs</td>
                            </tr>
                            <tr class="pnl-row">
                                <td>Food COGS</td>
                                <td class="pnl-value red">−$${pnl.food_cogs.toFixed(2)}</td>
                            </tr>
                            <tr class="pnl-row">
                                <td>Labour</td>
                                <td class="pnl-value red">−$${pnl.labour.toFixed(2)}</td>
                            </tr>
                            <tr class="pnl-row">
                                <td>Overhead</td>
                                <td class="pnl-value red">−$${pnl.overhead.toFixed(2)}</td>
                            </tr>
                            <tr class="pnl-row">
                                <td>Operating Expenses</td>
                                <td class="pnl-value red">−$${pnl.opex.toFixed(2)}</td>
                            </tr>
                            ${catRows ? `<tr><td colspan="2" style="padding:4px 8px;font-size:0.72rem;color:#888;">By category:</td></tr>${catRows}` : ''}
                            <tr class="pnl-row" style="border-top:1px solid var(--border);">
                                <td style="font-weight:600;">Total Costs</td>
                                <td class="pnl-value red" style="font-weight:600;">−$${pnl.total_cost.toFixed(2)}</td>
                            </tr>

                            <tr class="pnl-total-row">
                                <td>${profitIcon} Net Profit / Loss</td>
                                <td class="pnl-value" style="color:${profitColor};font-size:1.2rem;font-weight:700;">
                                    $${pnl.net_profit.toFixed(2)}
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <!-- Purchase log status note -->
                    <p style="font-size:0.72rem;color:#888;margin-top:0.75rem;text-align:center;">
                        ${pnl.purchase_entries} purchase entr${pnl.purchase_entries!==1?'ies':'y'} logged ·
                        ${pnl.purchase_status === 'paid' ? 'Day closed ✅' : 'Day still open 🔴'}
                        ${pnl.purchase_status !== 'paid' ? ' — costs may not be complete' : ''}
                    </p>
                </div>`;
            } catch(err) {
                get('report-content').innerHTML = `<p style="color:#e07070;">${err.message}</p>`;
            }
        };

        get('pnl-date').addEventListener('change', e => load(e.target.value));
        load(today);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // READY
    // ══════════════════════════════════════════════════════════════════════════
    console.log('🔥 ATA Kebab POS loaded.');

}); // end DOMContentLoaded