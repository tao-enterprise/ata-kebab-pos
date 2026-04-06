// static/patron.js (FIXED & STRUCTURED)

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. GLOBAL STATE & TRANSLATION DICTIONARY ---
    window.portalData = { profile: null, promos: null, products: null };

    // ── Auth token helper ────────────────────────────────────────────────────
    // The token is issued by the server on login and stored in sessionStorage.
    // For patron portal sessions (QR / code login), the token is fetched once
    // from /api/patron/token and cached.
    async function getToken() {
        let token = sessionStorage.getItem('app_token');
        if (token) return token;
        // BUG-01 FIX: /api/public_token has been removed — token is now only issued on login.
        // If we have no token in session, the patron must log in first.
        console.warn('[Auth] No session token found. Patron must log in.');
        return '';
    }

    function authHeaders(extra = {}) {
        const token = sessionStorage.getItem('app_token') || '';
        return { 'Content-Type': 'application/json', 'X-Patron-Token': token, ...extra };
    }
    // ────────────────────────────────────────────────────────────────────────
    let hasFetchedDropdowns = false; 

    // Rewards fetched live from the server so admin changes are reflected immediately
    let LOYALTY_REWARDS = {};

    // --- TRANSLATION ENGINE — delegates to shared HN_I18N (i18n.js) ---
    // HN_I18N is loaded before this script via <script src="/static/i18n.js">
    // Single localStorage key 'hn_lang' + BroadcastChannel keeps all tabs in sync.

    // Translation Helpers — thin wrappers over the shared HN_I18N engine
    function t(key) {
        return HN_I18N.t(key);
    }

    function applyTranslations(lang) {
        if (HN_I18N.currentLang !== lang) {
            HN_I18N.setLang(lang); // persists, broadcasts to other tabs, updates DOM
        } else {
            HN_I18N.applyToDom(); // just refresh DOM without re-broadcasting
        }

        // Re-render Portal Content if we are logged in
        if (window.portalData && window.portalData.profile && document.getElementById('portal-main-content')) {
            const nav = document.querySelector('#portal-nav .pd-nav-btn.active');
            const currentView = nav ? nav.dataset.view : 'profile';
            renderPortalView(currentView);
        }
    }

    // Mirror: when POS tab changes language, this portal tab updates instantly
    // HN_I18N.setLang already updated the DOM; we only need to re-render dynamic content.
    HN_I18N.onLangChange(() => {
        if (window.portalData && window.portalData.profile && document.getElementById('portal-main-content')) {
            const nav = document.querySelector('#portal-nav .pd-nav-btn.active');
            const currentView = nav ? nav.dataset.view : 'profile';
            renderPortalView(currentView);
        }
    });

    // --- 2. RENDER FUNCTIONS (HOISTED) ---

    // Defined on window logic wrapper for easier access (optional but safe here)
    // The key here is it's a const function available to everything in the scope.
    // ── Navigation helpers: history stack + back button ────────────────────
    window._navHistory = [];

    // Which hub is the parent of each sub-view
    const _viewParentHub = {
        menu: 'explore-hub', 'food-menu': 'explore-hub', events: 'explore-hub',
        community: 'community-hub', messages: 'community-hub', governance: 'community-hub',
        membership: 'profile', rewards: 'profile'
    };

    const _viewTitles = {
        profile:'Profile', membership:'Membership', rewards:'Rewards',
        menu:'Tea Journey', 'food-menu':'Food & Drinks', events:'Events',
        community:'Community', messages:'Messages', governance:'Vibe Check',
        'explore-hub':'Explore', 'community-hub':'Community'
    };

    // Single entry point for ALL navigation — handles history, title, sidebar, back btn
    function _navigateToView(view, { pushCurrent = false } = {}) {
        const hist = window._navHistory;

        // food-menu sub-views: resolve parent chain
        const isFmCat  = view.startsWith('food-menu-cat:');
        const isFmItem = view.startsWith('food-menu-item:');

        // If caller explicitly says to push current before navigating
        if (pushCurrent) {
            const curNav = document.querySelector('#portal-nav .pd-nav-btn.active');
            const curView = curNav?.dataset.view || 'profile';
            if (curView !== view) hist.push(curView);
        }

        // Auto-push parent(s) into history
        if (isFmItem) {
            // item → cat → food-menu → explore-hub
            const catView = 'food-menu-cat:' + (window._fmCurrentCat || '');
            if (hist[hist.length - 1] !== catView) {
                hist.length = 0;
                hist.push('explore-hub', 'food-menu', catView);
            }
        } else if (isFmCat) {
            // cat → food-menu → explore-hub
            window._fmCurrentCat = view.replace('food-menu-cat:', '');
            if (hist[hist.length - 1] !== 'food-menu') {
                hist.length = 0;
                hist.push('explore-hub', 'food-menu');
            }
        } else {
            const parent = _viewParentHub[view];
            if (parent) {
                const top = hist[hist.length - 1];
                if (top !== parent) { hist.length = 0; hist.push(parent); }
            } else if (!view.endsWith('-hub')) {
                hist.length = 0;
            }
        }

        // Update sidebar active state
        const nav = document.querySelector('#portal-nav');
        if (nav) {
            nav.querySelectorAll('.pd-nav-btn').forEach(b => b.classList.remove('active'));
            const match = nav.querySelector(`.pd-nav-btn[data-view="${view}"]`);
            if (match) match.classList.add('active');
        }

        // Update topbar title
        const titleEl = document.getElementById('pd-topbar-title');
        if (titleEl) {
            if (isFmCat) titleEl.textContent = view.replace('food-menu-cat:', '');
            else if (isFmItem) {
                const p = (window._fmAllProds || {})[view.replace('food-menu-item:', '')];
                titleEl.textContent = p?.name || 'Item';
            }
            else titleEl.textContent = _viewTitles[view] || view;
        }

        // Sync bottom bar group — food-menu sub-views stay in 'explore'
        const _bg = {
            profile:'home', membership:'home', rewards:'home',
            'explore-hub':'explore', menu:'explore', 'food-menu':'explore', events:'explore',
            'community-hub':'community', community:'community', messages:'community', governance:'community'
        };
        const grp = isFmCat || isFmItem ? 'explore' : _bg[view];
        if (grp) {
            document.querySelectorAll('.pd-bottom-btn[data-group]').forEach(b =>
                b.classList.toggle('active', b.dataset.group === grp));
            if (window._groupLastView) window._groupLastView[grp] = view;
        }

        renderPortalView(view);
        _updateBackBtn();
    }

    function _goBack() {
        const hist = window._navHistory || [];
        if (hist.length > 0) {
            const prev = hist.pop();
            // Navigate without pushing again (avoid infinite loop)
            _rawNavigate(prev);
        } else {
            _rawNavigate('profile');
        }
    }

    // Internal: navigate without auto-pushing parent (used by _goBack to avoid re-push)
    function _rawNavigate(view) {
        const nav = document.querySelector('#portal-nav');
        if (nav) {
            nav.querySelectorAll('.pd-nav-btn').forEach(b => b.classList.remove('active'));
            const match = nav.querySelector(`.pd-nav-btn[data-view="${view}"]`);
            if (match) match.classList.add('active');
        }
        const titleEl = document.getElementById('pd-topbar-title');
        if (titleEl) titleEl.textContent = _viewTitles[view] || view;
        const _bg = {
            profile:'home', membership:'home', rewards:'home',
            'explore-hub':'explore', menu:'explore', 'food-menu':'explore', events:'explore',
            'community-hub':'community', community:'community', messages:'community', governance:'community'
        };
        const grp = _bg[view];
        if (grp) {
            document.querySelectorAll('.pd-bottom-btn[data-group]').forEach(b =>
                b.classList.toggle('active', b.dataset.group === grp));
            if (window._groupLastView) window._groupLastView[grp] = view;
        }
        renderPortalView(view);
        _updateBackBtn();
    }

    function _updateBackBtn() {
        let btn = document.getElementById('topbar-back-btn');
        const hist = window._navHistory || [];
        const showBack = hist.length > 0;

        if (showBack) {
            if (!btn) {
                btn = document.createElement('button');
                btn.id = 'topbar-back-btn';
                btn.setAttribute('aria-label', 'Back');
                btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path d="M11 4L6 9l5 5" stroke="currentColor" stroke-width="1.6"
                        stroke-linecap="round" stroke-linejoin="round"/>
                </svg>`;
                btn.style.cssText = `
                    width:34px;height:34px;border-radius:50%;border:none;background:none;
                    display:flex;align-items:center;justify-content:center;
                    cursor:pointer;color:#F2EDE4;flex-shrink:0;
                    padding:0;margin-right:0.1rem;opacity:0.55;transition:opacity 0.15s;`;
                btn.addEventListener('click', _goBack);
                const topbar = document.querySelector('.pd-topbar');
                const title = document.getElementById('pd-topbar-title');
                if (topbar && title) topbar.insertBefore(btn, title);
            }
            btn.style.display = 'flex';
        } else {
            if (btn) btn.style.display = 'none';
        }
    }

    const renderPortalView = (view) => {
        const mainContent = document.getElementById('portal-main-content');

        // Update back button visibility based on nav history
        if (typeof _updateBackBtn === 'function') _updateBackBtn();

        // Keep bottom bar in sync with any programmatic navigation
        const _bg = { profile:'home', membership:'home', rewards:'home',
                       'explore-hub':'explore', menu:'explore', 'food-menu':'explore', events:'explore',
                       'community-hub':'community', community:'community', messages:'community', governance:'community' };
        const _activeGroup = view.startsWith('food-menu-') ? 'explore' : _bg[view];
        if (_activeGroup) {
            document.querySelectorAll('.pd-bottom-btn[data-group]').forEach(b => {
                b.classList.toggle('active', b.dataset.group === _activeGroup);
            });
            if (window._groupLastView) window._groupLastView[_activeGroup] = view;
        }

        // Safety Check
        if (!window.portalData || !window.portalData.profile) {
            // Only show loading if we really don't have data, otherwise might just be invalid view
            if(mainContent.textContent.includes('Loading')) return; 
            mainContent.innerHTML = '<div class="loading-dots" style="padding:var(--s8) 0;"><span></span><span></span><span></span></div>';
            return;
        }

        const p = window.portalData.profile.details;
        const profile = p.profile;

        // Compute displayTier once so ALL cases (profile, membership, etc.) can use it
        const _tierKey = 'tier_' + (p.tier.toLowerCase().replace(" member", "").replace(/ /g, "_"));
        const displayTier = t(_tierKey) !== _tierKey ? t(_tierKey) : p.tier;

        switch(view) {

        case 'explore-hub': {
                mainContent.innerHTML = `
                    <div class="animate-fade-in-up" id="explore-hub-view">
                        <div style="font-family:'DM Sans',sans-serif;font-size:0.56rem;
                            letter-spacing:0.22em;text-transform:uppercase;
                            color:rgba(242,237,228,0.65);margin-bottom:1.8rem;">
                            Explore
                        </div>
                        <div class="hub-grid">

                            <button class="hub-card-btn hub-grid-btn" data-hub-nav="menu">
                                <span class="hub-grid-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M3 6c0 0 1-2 5-2s5 2 5 2"/>
                                        <path d="M3 6v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V6"/>
                                        <path d="M13 8c0 0 1.5-1 3-1s3 1 3 3-1.5 3-3 3h-2"/>
                                        <line x1="8" y1="12" x2="8" y2="15"/>
                                    </svg>
                                </span>
                                <span class="hub-grid-label">Tea Menu</span>
                                <span class="hub-grid-sub">茶单</span>
                            </button>

                            <button class="hub-card-btn hub-grid-btn" data-hub-nav="food-menu">
                                <span class="hub-grid-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
                                        <line x1="7" y1="2" x2="7" y2="11"/>
                                        <path d="M17 2a5 5 0 0 1 0 10v10"/>
                                    </svg>
                                </span>
                                <span class="hub-grid-label">Food & Drinks</span>
                                <span class="hub-grid-sub">餐饮</span>
                            </button>

                            <button class="hub-card-btn hub-grid-btn" data-hub-nav="events">
                                <span class="hub-grid-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                                        <rect x="3" y="4" width="18" height="18" rx="2"/>
                                        <line x1="16" y1="2" x2="16" y2="6"/>
                                        <line x1="8" y1="2" x2="8" y2="6"/>
                                        <line x1="3" y1="10" x2="21" y2="10"/>
                                        <line x1="8" y1="15" x2="10" y2="15"/>
                                        <line x1="14" y1="15" x2="16" y2="15"/>
                                    </svg>
                                </span>
                                <span class="hub-grid-label">Events</span>
                                <span class="hub-grid-sub">活动</span>
                            </button>

                        </div>
                    </div>`;

                mainContent.querySelectorAll('.hub-card-btn[data-hub-nav]').forEach(card => {
                    card.addEventListener('click', () => _navigateToView(card.dataset.hubNav));
                });
                break;
            }

        case 'community-hub': {
                mainContent.innerHTML = `
                    <div class="animate-fade-in-up" id="community-hub-view">
                        <div style="font-family:'DM Sans',sans-serif;font-size:0.56rem;
                            letter-spacing:0.22em;text-transform:uppercase;
                            color:rgba(242,237,228,0.65);margin-bottom:1.8rem;">
                            Community
                        </div>
                        <div class="hub-grid">

                            <button class="hub-card-btn hub-grid-btn" data-hub-nav="community">
                                <span class="hub-grid-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                                        <circle cx="9" cy="7" r="3"/>
                                        <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                                        <path d="M21 21v-2a4 4 0 0 0-3-3.85"/>
                                    </svg>
                                </span>
                                <span class="hub-grid-label">Community</span>
                                <span class="hub-grid-sub">社群</span>
                            </button>

                            <button class="hub-card-btn hub-grid-btn" data-hub-nav="messages">
                                <span class="hub-grid-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                                        <line x1="9" y1="10" x2="15" y2="10"/>
                                        <line x1="9" y1="13" x2="13" y2="13"/>
                                    </svg>
                                </span>
                                <span class="hub-grid-label">Messages</span>
                                <span class="hub-grid-sub">消息</span>
                            </button>

                            <button class="hub-card-btn hub-grid-btn" data-hub-nav="governance">
                                <span class="hub-grid-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                                        <circle cx="12" cy="12" r="9"/>
                                        <polyline points="9 12 11 14 15 10"/>
                                        <line x1="12" y1="3" x2="12" y2="6"/>
                                        <line x1="12" y1="18" x2="12" y2="21"/>
                                        <line x1="3" y1="12" x2="6" y2="12"/>
                                        <line x1="18" y1="12" x2="21" y2="12"/>
                                    </svg>
                                </span>
                                <span class="hub-grid-label">Vibe Check</span>
                                <span class="hub-grid-sub">社区治理</span>
                            </button>

                        </div>
                    </div>`;

                mainContent.querySelectorAll('.hub-card-btn[data-hub-nav]').forEach(card => {
                    card.addEventListener('click', () => _navigateToView(card.dataset.hubNav));
                });
                break;
            }

        case 'profile': {
                const _rawAvatarUrl = profile.avatar_url || '';
                const _avatarVer = sessionStorage.getItem('avatar_ver_' + (window.portalData.profile.patron_key || '')) || '1';
                const avatarUrl = _rawAvatarUrl ? `${_rawAvatarUrl}?v=${_avatarVer}` : '/static/default-avatar.png';

                const rawHistory = p.purchase_history || [];
                const spendingHistory = rawHistory.filter(h => !h.receipt_id?.startsWith('DIV-') && !h.receipt_id?.startsWith('BON-'));

                const renderHistoryItem = (h) => {
                    const dateObj = new Date(h.date);
                    const displayDate = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                    return `
                    <div class="ledger-row" style="flex-direction:column;align-items:stretch;padding:var(--s2) 0;">
                        <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;"
                            onclick="const d=this.nextElementSibling;d.style.display=d.style.display==='none'?'block':'none';">
                            <div>
                                <div class="ledger-row-label">${displayDate}</div>
                                <div class="ledger-row-meta">ID: #${h.receipt_id ? h.receipt_id.slice(-6) : 'N/A'}</div>
                            </div>
                            <div style="text-align:right;">
                                <div style="font-family:var(--font-label);font-size:0.88rem;color:var(--writing);font-weight:400;">฿${parseFloat(h.total).toFixed(2)}</div>
                                <span class="text-stamp" style="font-size:0.64rem;">${t('view_details')} ↓</span>
                            </div>
                        </div>
                        <div style="display:none;background:var(--surface);border:2px solid var(--dust);padding:var(--s2) var(--s3);margin-top:var(--s1);">
                            ${h.items.map(item => {
                                const modLine = item.selected_modifiers && item.selected_modifiers.length > 0
                                    ? `<div class="text-label" style="margin-top:2px;">+ ${item.selected_modifiers.map(m => m.name).join(', ')}</div>` : '';
                                return `<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid var(--ink-rule);">
                                    <div>
                                        <span class="ledger-row-label" style="text-transform:none;letter-spacing:0;font-size:0.88rem;color:var(--writing);"><strong>${item.quantity}×</strong> ${item.name}</span>
                                        ${modLine}
                                    </div>
                                    <span class="text-label" style="white-space:nowrap;margin-left:var(--s2);">฿${(parseFloat(item.price_at_addition || item.price) * item.quantity).toFixed(2)}</span>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>`;
                };

                // Events for bottom section
                const availableEvents = window.portalData.promos
                    ? (window.portalData.promos.events || []).filter(e => (e.access_tier || []).includes(p.tier))
                        .sort((a,b) => new Date(a.event_date) - new Date(b.event_date)).slice(0, 3)
                    : [];

                const eventsHtml = availableEvents.length > 0
                    ? availableEvents.map(e => {
                        const d = new Date(e.event_date);
                        return `<div style="display:flex;align-items:center;gap:0.75rem;padding:0.55rem 0;border-bottom:1px solid rgba(255,255,255,0.22);">
                            <div style="text-align:center;min-width:36px;flex-shrink:0;">
                                <div style="font-family:'Cormorant Garamond',serif;font-size:1.2rem;font-weight:400;color:#F2EDE4;line-height:1;">${d.getDate()}</div>
                                <div style="font-family:'DM Sans',sans-serif;font-size:0.52rem;letter-spacing:0.15em;text-transform:uppercase;color:rgba(242,237,228,0.65);">${d.toLocaleString('default',{month:'short'})}</div>
                            </div>
                            <div style="flex:1;min-width:0;">
                                <div style="font-family:'DM Sans',sans-serif;font-size:0.82rem;color:#F2EDE4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${e.name}</div>
                                <div style="font-family:'DM Sans',sans-serif;font-size:0.68rem;color:rgba(242,237,228,0.65);">${e.attendee_count||0} attending${e.price > 0 ? ' · ฿'+e.price : ''}</div>
                            </div>
                            <button class="dash-events-nav" style="background:none;border:1px solid rgba(255,255,255,0.28);border-radius:5px;padding:3px 9px;font-size:0.64rem;color:rgba(242,237,228,0.65);cursor:pointer;flex-shrink:0;">View</button>
                        </div>`;
                    }).join('')
                    : `<p style="font-family:'DM Sans',sans-serif;font-size:0.78rem;color:rgba(242,237,228,0.65);padding:0.5rem 0;font-style:italic;">No upcoming events for your tier.</p>`;

                mainContent.innerHTML = `
                    <div class="animate-fade-in-up" id="profile-view">

                        <!-- ① HERO WELCOME CARD -->
                        <div class="pd-welcome-card" style="cursor:default;">
                            <div class="pd-welcome-card-wm" aria-hidden="true">茶</div>
                            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;">
                                <div style="flex:1;min-width:0;">
                                    <div class="pd-welcome-sub">Welcome back · 欢迎回来</div>
                                    <div class="pd-welcome-name">${profile.first_name}${profile.last_name ? ' '+profile.last_name : ''}</div>
                                    <div class="pd-welcome-tier">${displayTier}</div>
                                </div>
                                <div style="flex-shrink:0;text-align:right;display:flex;flex-direction:column;gap:0.3rem;align-items:flex-end;">
                                    <div>
                                        <span style="font-size:1rem;font-weight:500;color:#F2EDE4;">${Math.floor(p.current_points).toLocaleString()}</span>
                                        <span style="font-size:0.55rem;letter-spacing:0.16em;text-transform:uppercase;color:rgba(242,237,228,0.65);margin-left:4px;">pts</span>
                                    </div>
                                    <div>
                                        <span style="font-size:1rem;font-weight:500;color:#F2EDE4;">฿${(p.debit_balance||0).toFixed(0)}</span>
                                        <span style="font-size:0.55rem;letter-spacing:0.16em;text-transform:uppercase;color:rgba(242,237,228,0.65);margin-left:4px;">Comm.</span>
                                    </div>
                                    <button id="view-profile-btn" style="margin-top:0.25rem;font-size:0.62rem;font-weight:400;letter-spacing:0.1em;text-transform:uppercase;background:rgba(255,255,255,0.28);border:1px solid rgba(255,255,255,0.20);color:#F2EDE4;border-radius:6px;padding:5px 12px;cursor:pointer;transition:background 0.15s;white-space:nowrap;">View Profile</button>
                                </div>
                            </div>
                        </div>

                        <!-- ② ORDER PRIMARY CTA -->
                        <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:0.55rem;margin-bottom:1rem;">
                            <button id="dash-order-now-btn" style="background:linear-gradient(135deg,rgba(126,200,164,0.22) 0%,rgba(60,140,100,0.18) 100%);border:1px solid rgba(126,200,164,0.32);border-radius:12px;padding:1rem 0.8rem;display:flex;flex-direction:column;align-items:flex-start;gap:0.3rem;cursor:pointer;transition:all 0.18s;text-align:left;position:relative;overflow:hidden;">
                                <span style="position:absolute;right:0.8rem;top:50%;transform:translateY(-50%);font-size:1.8rem;opacity:0.25;">🍃</span>
                                <span style="font-size:0.55rem;letter-spacing:0.22em;text-transform:uppercase;color:#7EC8A4;">Order</span>
                                <span style="font-family:'Cormorant Garamond',serif;font-size:1.1rem;font-weight:300;color:#F2EDE4;line-height:1.2;">Start<br>Your Brew</span>
                            </button>
                            <button data-dash-nav="membership" style="background:rgba(201,163,90,0.10);border:1px solid rgba(201,163,90,0.22);border-radius:12px;padding:1rem 0.6rem;display:flex;flex-direction:column;align-items:center;gap:0.3rem;cursor:pointer;transition:all 0.18s;">
                                <span style="font-size:1.1rem;">🏅</span>
                                <span style="font-size:0.62rem;font-weight:400;letter-spacing:0.06em;color:#C9A35A;text-align:center;line-height:1.3;">Member<br>ship</span>
                            </button>
                            <button data-dash-nav="rewards" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.26);border-radius:12px;padding:1rem 0.6rem;display:flex;flex-direction:column;align-items:center;gap:0.3rem;cursor:pointer;transition:all 0.18s;">
                                <span style="font-size:1.1rem;">✦</span>
                                <span style="font-size:0.62rem;font-weight:400;letter-spacing:0.06em;color:rgba(242,237,228,0.7);text-align:center;line-height:1.3;">Rewards</span>
                            </button>
                        </div>

                        <!-- ③ MEMBERSHIP HOOK — tier upgrade nudge -->
                        ${(p.tier !== 'Founding Member' && p.tier !== 'Centurion') ? `
                        <div class="tier-upgrade-banner" id="dash-tier-upgrade">
                            <div class="tier-upgrade-icon">◆</div>
                            <div class="tier-upgrade-text">
                                <div class="tier-upgrade-title">Unlock Your Next Tier</div>
                                <div class="tier-upgrade-sub">Members enjoy early access, priority seating &amp; exclusive discounts</div>
                            </div>
                            <div class="tier-upgrade-arrow">→</div>
                        </div>` : ''}

                        <!-- ④ PROMO BANNER -->
                        <div style="background:rgba(255,255,255,0.32);border:1px solid rgba(255,255,255,0.24);border-radius:12px;padding:1rem 1.1rem;margin-bottom:1rem;min-height:72px;display:flex;align-items:center;justify-content:center;">
                            <div style="text-align:center;">
                                <div style="font-family:'Cormorant Garamond',serif;font-size:1rem;font-weight:300;color:#F2EDE4;margin-bottom:0.2rem;">Hidden Note</div>
                                <div style="font-size:0.65rem;color:rgba(242,237,228,0.35);">Upcoming promotions will appear here.</div>
                            </div>
                        </div>

                        <!-- Patron info modal -->
                        <div id="patron-info-modal" style="display:none;position:fixed;inset:0;z-index:2400;background:rgba(0,0,0,0.72);backdrop-filter:blur(12px);align-items:center;justify-content:center;padding:1rem;">
                            <div style="background:rgba(14,24,18,0.97);backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,0.28);border-radius:18px;width:100%;max-width:440px;max-height:88vh;overflow-y:auto;padding:1.4rem 1.5rem;box-shadow:0 24px 60px rgba(0,0,0,0.6),inset 0 1px 0 rgba(255,255,255,0.22);">
                                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
                                    <span style="font-size:0.55rem;letter-spacing:0.20em;text-transform:uppercase;color:rgba(242,237,228,0.35);">Profile Details</span>
                                    <div style="display:flex;gap:0.4rem;align-items:center;">
                                        <button id="open-edit-profile-btn" class="btn btn-secondary" style="padding:5px 12px;font-size:0.62rem;min-height:unset;">${t('edit_profile')}</button>
                                        <button onclick="document.getElementById('patron-info-modal').style.display='none';" style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,0.30);background:rgba(255,255,255,0.17);color:rgba(242,237,228,0.5);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:0.72rem;padding:0;">✕</button>
                                    </div>
                                </div>
                                <div style="display:flex;align-items:center;gap:0.85rem;margin-bottom:1.2rem;">
                                    <img src="${avatarUrl}" style="width:56px;height:56px;border-radius:50%;object-fit:cover;border:1.5px solid rgba(201,163,90,0.35);">
                                    <div>
                                        <div style="font-family:'Cormorant Garamond',serif;font-size:1.3rem;font-weight:300;color:#F2EDE4;">${profile.first_name} ${profile.last_name||''}</div>
                                        <div style="font-size:0.6rem;letter-spacing:0.14em;text-transform:uppercase;color:#C9A35A;">${displayTier}</div>
                                    </div>
                                </div>
                                ${[
                                    ['Member Code', p.member_code],
                                    ['Points', Math.floor(p.current_points).toLocaleString() + ' pts'],
                                    ['Community Balance', '฿' + (p.debit_balance||0).toFixed(0)],
                                    ['Visits', spendingHistory.length],
                                    ['Email', p.profile?.email],
                                    ['Phone', p.profile?.phone],
                                    ['From', profile.origin],
                                    ['Occupation', profile.occupation],
                                ].filter(([,v]) => v).map(([l,v]) => `
                                    <div class="profile-info-item"><span class="profile-info-label">${l}</span><span class="profile-info-value">${v}</span></div>`).join('')}
                                <button class="collapse-trigger" style="margin-top:0.8rem;" onclick="const b=this.nextElementSibling;b.style.display=b.style.display==='none'?'block':'none';"><span>Spending History (${spendingHistory.length})</span><span>↓</span></button>
                                <div class="collapse-body" style="display:none;">
                                    ${spendingHistory.length > 0 ? spendingHistory.slice().reverse().map(h => renderHistoryItem(h)).join('') : '<p class="text-muted" style="padding:var(--s3) 0;">No purchases yet.</p>'}
                                </div>
                            </div>
                        </div>

                        <!-- ⑤ EVENTS with member-only hook -->
                        <div style="background:rgba(255,255,255,0.32);border:1px solid rgba(255,255,255,0.24);border-radius:12px;padding:0.85rem 1rem;margin-bottom:1rem;">
                            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.65rem;">
                                <span style="font-size:0.55rem;letter-spacing:0.20em;text-transform:uppercase;color:rgba(242,237,228,0.60);">Upcoming Events</span>
                                <button class="dash-events-nav" style="background:none;border:none;font-size:0.62rem;color:#7EC8A4;cursor:pointer;padding:0;letter-spacing:0.06em;">See all →</button>
                            </div>
                            ${eventsHtml}
                        </div>



                    </div>`;

                document.getElementById('view-profile-btn').addEventListener('click', () => {
                    document.getElementById('patron-info-modal').style.display = 'flex';
                });

                document.getElementById('dash-order-now-btn').addEventListener('click', () => {
                    let orderModal = document.getElementById('dash-order-modal');
                    if (!orderModal) {
                        orderModal = document.createElement('div');
                        orderModal.id = 'dash-order-modal';
                        orderModal.style.cssText = 'position:fixed;inset:0;z-index:2600;background:rgba(0,0,0,0.72);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;padding:1rem;';
                        orderModal.innerHTML = `<div style="background:rgba(14,24,18,0.97);backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,0.28);border-radius:18px;padding:1.5rem;width:100%;max-width:320px;box-shadow:0 24px 60px rgba(0,0,0,0.6);">
                            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.2rem;">
                                <span style="font-family:'Cormorant Garamond',serif;font-size:1.3rem;font-weight:300;color:#F2EDE4;">Order</span>
                                <button id="dash-order-close" style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,0.30);background:rgba(255,255,255,0.17);color:rgba(242,237,228,0.5);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:0.72rem;padding:0;">✕</button>
                            </div>
                            <div style="display:flex;flex-direction:column;gap:0.6rem;">
                                <button id="order-tea-btn" style="display:flex;align-items:center;gap:0.75rem;background:rgba(126,200,164,0.10);border:1px solid rgba(126,200,164,0.22);border-radius:12px;padding:0.85rem 1rem;cursor:pointer;text-align:left;transition:all 0.15s;width:100%;color:#F2EDE4;">
                                    <span style="font-size:1.4rem;">🍃</span>
                                    <div><div style="font-size:0.85rem;color:#F2EDE4;font-weight:400;">Tea Menu</div><div style="font-size:0.67rem;color:rgba(242,237,228,0.45);">Tea Journey · explore &amp; brew</div></div>
                                </button>
                                <button id="order-food-btn" style="display:flex;align-items:center;gap:0.75rem;background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.26);border-radius:12px;padding:0.85rem 1rem;cursor:pointer;text-align:left;transition:all 0.15s;width:100%;color:#F2EDE4;">
                                    <span style="font-size:1.4rem;">🍽</span>
                                    <div><div style="font-size:0.85rem;color:#F2EDE4;font-weight:400;">Food &amp; Drinks</div><div style="font-size:0.67rem;color:rgba(242,237,228,0.45);">Bites &amp; Sips · 餐饮</div></div>
                                </button>
                            </div></div>`;
                        document.body.appendChild(orderModal);
                        document.getElementById('dash-order-close').addEventListener('click', () => orderModal.style.display = 'none');
                        orderModal.addEventListener('click', e => { if (e.target === orderModal) orderModal.style.display = 'none'; });
                        document.getElementById('order-tea-btn').addEventListener('click', () => { orderModal.style.display = 'none'; _navigateToView('menu'); });
                        document.getElementById('order-food-btn').addEventListener('click', () => { orderModal.style.display = 'none'; _navigateToView('food-menu'); });
                    } else { orderModal.style.display = 'flex'; }
                });

                const upgradeEl = document.getElementById('dash-tier-upgrade');
                if (upgradeEl) upgradeEl.addEventListener('click', () => _navigateToView('membership'));

                mainContent.querySelectorAll('[data-dash-nav]').forEach(btn => {
                    btn.addEventListener('click', () => _navigateToView(btn.dataset.dashNav));
                });

                document.getElementById('open-edit-profile-btn').addEventListener('click', () => {
                    document.getElementById('patron-info-modal').style.display = 'none';
                    openEditProfileModal();
                });

                mainContent.querySelectorAll('.dash-events-nav').forEach(btn => {
                    btn.addEventListener('click', () => _navigateToView('events'));
                });

                break;
            }

            case 'membership': {
                const referred = p.referred_members || [];
                const referralCount = referred.length;
                const rawHistory = p.purchase_history || [];

                // Filter: ONLY Dividends and Roadmap Bonuses
                const earningHistory = rawHistory.filter(h => h.receipt_id?.startsWith('DIV-') || h.receipt_id?.startsWith('BON-'));

                const memberships = [
                    { id: 'entry', name: 'Entry', price: '0', color: '#6c757d' },
                    { id: 'gold', name: 'Gold', price: '500', color: '#c39236' },
                    { id: 'platinum', name: 'Platinum', price: '1,500', color: '#8d97a1' },
                    { id: 'diamond', name: 'Diamond', price: '5,000', color: '#48a8a8' },
                    { id: 'centurion', name: 'Centurion', price: '20,000', color: '#1c1c1c' },
                ];

                mainContent.innerHTML = `
                <div class="animate-fade-in-up" id="membership-view">

                    <div class="section-subheading">Membership · 会籍</div>
                    <div class="section-heading" style="margin-bottom:var(--s2);">${displayTier}</div>

                    <!-- Tier stamp display -->
                    <div class="tier-display">
                        <div class="tier-points">${Math.floor(p.current_points)} POINTS · CODE ${p.member_code}</div>
                        <div class="tier-stamp"><span>茶</span></div>
                    </div>

                    <!-- Tier levels -->
                    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:2px;margin-bottom:var(--s6);">
                        ${memberships.map(m => {
                            const isCurrent = p.tier.toLowerCase().includes(m.id);
                            return `<div style="border:1px solid ${isCurrent?'var(--writing)':'var(--dust)'};padding:var(--s2) var(--s1);text-align:center;background:${isCurrent?'var(--writing)':'transparent'};">
                                <div style="font-family:var(--font-label);font-size:0.52rem;letter-spacing:0.15em;text-transform:uppercase;color:${isCurrent?'var(--paper)':'var(--dust)'};">${m.name}</div>
                                <div style="font-family:var(--font-label);font-size:0.5rem;color:${isCurrent?'rgba(238,228,211,0.6)':'var(--dust)'};">฿${m.price}</div>
                            </div>`;
                        }).join('')}
                    </div>

                    <hr class="section-rule">

                    <!-- Share code + referral — collapsible -->
                    <button class="collapse-trigger" onclick="const b=this.nextElementSibling;const arrow=this.querySelector('.ct-arrow');b.style.display=b.style.display==='none'?'block':'none';arrow.textContent=b.style.display==='none'?'↓':'↑';" style="margin-bottom:0;">
                        <span>Growth Roadmap · 引荐</span>
                        <span class="ct-arrow">↓</span>
                    </button>
                    <div class="collapse-body" style="display:none;padding:var(--s3) 0 var(--s4);">
                        <p class="text-muted" style="margin-bottom:var(--s3);">Share your code <span style="font-family:var(--font-label);color:var(--stamp);">${p.member_code}</span> — earn 100 points per approved introduction.</p>
                        <div style="display:flex;flex-direction:column;gap:var(--s2);">
                            ${[
                                {n:3, label:'Small Circle Builder', pts:'+200 pts', desc:'3 introductions'},
                                {n:5, label:'Vibe Ambassador',      pts:'+500 pts + Secret Menu', desc:'5 introductions'},
                                {n:10,label:'Tao Strategist',       pts:'+1500 pts + Diamond', desc:'10 introductions'},
                            ].map(step => {
                                const done = referralCount >= step.n;
                                return `<div class="roadmap-step ${done ? 'completed' : ''}">
                                    <div class="roadmap-step-num">${done ? '✓' : step.n}</div>
                                    <div style="flex:1;">
                                        <div class="roadmap-step-title">${step.label}</div>
                                        <div class="roadmap-step-desc">${step.desc}</div>
                                        <div class="roadmap-step-reward">${step.pts}</div>
                                    </div>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>

                    <!-- Earnings ledger -->
                    <button class="collapse-trigger" onclick="const b=this.nextElementSibling;b.style.display=b.style.display==='none'?'block':'none';">
                        <span>Earnings Ledger (${earningHistory.length})</span>
                        <span>↓</span>
                    </button>
                    <div class="collapse-body" style="display:none;">
                        ${earningHistory.length > 0 ? earningHistory.slice().reverse().map(e => `
                            <div class="ledger-row">
                                <div>
                                    <div class="ledger-row-label">${e.items[0].name}</div>
                                    <div class="ledger-row-meta">${new Date(e.date).toLocaleDateString()}</div>
                                </div>
                                <span class="ledger-row-value">+฿${e.items[0].price}</span>
                            </div>
                        `).join('') : '<p class="text-muted" style="padding:var(--s3) 0;">No earnings yet.</p>'}
                    </div>

                    <!-- Network -->
                    <button class="collapse-trigger" onclick="const b=this.nextElementSibling;b.style.display=b.style.display==='none'?'block':'none';" style="margin-top:var(--s3);">
                        <span>My Network (${referralCount})</span>
                        <span>↓</span>
                    </button>
                    <div class="collapse-body" style="display:none;">
                        ${referralCount > 0 ? referred.map(r => `
                            <div class="ledger-row">
                                <div>
                                    <div class="ledger-row-label">${r.name}</div>
                                    <div class="ledger-row-meta">${r.tier}</div>
                                </div>
                                <span class="text-label">${new Date(r.date).toLocaleDateString()}</span>
                            </div>
                        `).join('') : '<p class="text-muted" style="padding:var(--s3) 0;">No introductions yet.</p>'}
                    </div>

                </div>`;
                break;
            }   

            case 'menu': {
                mainContent.innerHTML = '';

                // ── 1. Hidden Note Tea Journey (tea products) ───────────────
                const journeyContainer = document.createElement('div');
                journeyContainer.id = 'tea-journey-mount';
                journeyContainer.style.cssText = 'min-height:60vh; padding-bottom:2rem;';
                mainContent.appendChild(journeyContainer);

                if (typeof TEA_JOURNEY !== 'undefined') {
                    TEA_JOURNEY.renderPatronJourney(
                        journeyContainer,
                        window.portalData.products || {},
                        null,
                        'portal'
                    );
                    journeyContainer.addEventListener('tj-add-to-cart', (ev) => {
                        const { productId, productData, journeyState } = ev.detail;
                        if (!productId || !productData) return;

                        // English-only tea name (strip Chinese prefix before ' · ')
                        const _rawLabel = productData._teaName || productData._journeyLabel || productData.name || '';
                        const _enName = _rawLabel.includes(' · ')
                            ? _rawLabel.split(' · ').slice(1).join(' · ').replace(/\n  ↳ .*/s, '').trim()
                            : _rawLabel.replace(/\n  ↳ .*/s, '').trim();

                        // English-only method
                        const _methodRaw = productData._methodName || '';
                        const _methodEn = _methodRaw.includes(' · ')
                            ? _methodRaw.split(' · ').slice(1).join(' · ').trim()
                            : _methodRaw.trim();

                        // Vessel English names from journeyState apparatus selections
                        const _selMap = journeyState && journeyState.apparatus && journeyState.apparatus.selections;
                        const _selVals = _selMap instanceof Map ? Array.from(_selMap.values()) : Object.values(_selMap || {});
                        const _vesselNames = _selVals
                            .map(v => v.vesselNameEn || v.nameEn || v.vesselName || v.name || '')
                            .filter(Boolean);

                        const mods = [];
                        if (productData._methodName) {
                            mods.push({ label: 'Brewing Method', option: productData._methodName });
                        }
                        const displayData = {
                            ...productData,
                            name:               _enName || productData.name,
                            _methodEn:          _methodEn,
                            _vesselNames:       _vesselNames,
                            category:           productData.category || 'Tea (Pot)',
                            selected_modifiers: mods
                        };
                        addToPatronCart(productId, displayData);
                    });
                } else {
                    journeyContainer.innerHTML = '<p style="padding:2rem; text-align:center; color:var(--dust-dark);">Tea Journey loading...</p>';
                }

                break;
            }
                
            case 'events': {
                if (!window.portalData.promos) {
                    mainContent.innerHTML = `<div class="animate-fade-in-up"><p class="text-muted" style="padding:var(--s4) 0;">Could not load events.</p></div>`;
                    break;
                }
                const patronRSVPs = p.rsvps || {};
                const availableEvents = (window.portalData.promos.events || []).filter(e => (e.access_tier || []).includes(p.tier));

                let eventsItems = '';
                if (availableEvents.length > 0) {
                    availableEvents.sort((a,b) => new Date(a.event_date) - new Date(b.event_date)).forEach(e => {
                        const d = new Date(e.event_date);
                        const day = d.getDate();
                        const mon = d.toLocaleString('default', { month: 'short' }).toUpperCase();
                        const rsvpStatus = patronRSVPs[e.id];

                        let actionsHtml = '';
                        if (e.price && e.price > 0) {
                            actionsHtml = (rsvpStatus === 'attending')
                                ? `<button class="btn btn-secondary" style="margin-top:var(--s2);" disabled>✓ ${t('booked')}</button>`
                                : `<button class="btn btn-seal book-event-btn" style="margin-top:var(--s2);" data-event-id="${e.id}" data-price="${e.price}">${t('book')} · ฿${e.price}</button>`;
                        } else {
                            actionsHtml = `<div style="display:flex;gap:var(--s1);margin-top:var(--s2);">
                                <button class="btn ${rsvpStatus==='attending'?'btn-primary':'btn-secondary'} rsvp-btn" data-event-id="${e.id}" data-status="attending" style="min-height:42px;padding:10px 18px;font-size:0.68rem;">${t('attending')}</button>
                                <button class="btn ${rsvpStatus==='not_attending'?'btn-ghost':'btn-ghost'} rsvp-btn" data-event-id="${e.id}" data-status="not_attending" style="min-height:42px;padding:10px 18px;font-size:0.68rem;">${t('not_attending')}</button>
                            </div>`;
                        }

                        eventsItems += `
                        <div class="event-item" style="display:grid;grid-template-columns:68px 1fr;gap:var(--s3);padding:var(--s3);border-bottom:2px solid var(--dust);background:var(--white);align-items:start;">
                            <div class="event-date-block">
                                <span class="event-date-day">${day}</span>
                                <span class="event-date-month">${mon}</span>
                            </div>
                            <div>
                                <div class="event-title">${e.name}</div>
                                <div class="event-subtitle">${e.description || ''}</div>
                                <div style="margin-top:6px;">
                                    <span class="event-tag">${e.attendee_count || 0} attending</span>
                                </div>
                                ${actionsHtml}
                            </div>
                        </div>`;
                    });
                } else {
                    eventsItems = `<p class="text-muted" style="padding:var(--s5) 0;">No events available for your tier at the moment.</p>`;
                }

                mainContent.innerHTML = `
                <div class="animate-fade-in-up" id="events-view">
                    <div class="section-subheading">${t('events_available')}</div>
                    <div class="section-heading" style="margin-bottom:var(--s4);">Upcoming<br><span style="color:var(--dust-dark);font-size:0.65em;letter-spacing:0.08em;">Events · 活动</span></div>
                    <div style="border-top:2px solid var(--dust);">${eventsItems}</div>
                </div>`;
                break;
            }

            case 'rewards': {
                const redemptionHistory = p.redemption_history || [];

                let rewardSections = '';
                for (const tierKey in LOYALTY_REWARDS) {
                    const tier = LOYALTY_REWARDS[tierKey];
                    let tierItems = '';
                    tier.rewards.forEach(reward => {
                        const canRedeem = p.current_points >= reward.points;
                        tierItems += `
                        <div class="reward-item" style="opacity:${canRedeem ? '1' : '0.55'};">
                            <div style="flex:1;">
                                <div class="reward-item-name">${reward.name}</div>
                                <div class="body-text-muted" style="font-size:0.82rem;margin-top:3px;">${reward.description}</div>
                            </div>
                            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:var(--s1);flex-shrink:0;">
                                <span class="reward-item-cost">${reward.points} pts</span>
                                <button class="btn ${canRedeem ? 'btn-primary' : 'btn-ghost'} redeem-reward-btn"
                                    data-reward-id="${reward.id}" data-points="${reward.points}"
                                    ${canRedeem ? '' : 'disabled'}
                                    style="min-height:40px;padding:10px 18px;font-size:0.66rem;">
                                    ${t('redeem')}
                                </button>
                            </div>
                        </div>`;
                    });
                    rewardSections += `
                    <div style="margin-bottom:var(--s5);">
                        <div class="menu-category-heading">${tier.name}</div>
                        <div style="border:2px solid var(--dust);border-top:none;">${tierItems}</div>
                    </div>`;
                }

                // Redemption history rows
                let historyItems = '';
                if (redemptionHistory.length > 0) {
                    redemptionHistory.slice().reverse().forEach(item => {
                        const isPending = item.status === 'pending';
                        historyItems += `
                        <div class="ledger-row">
                            <div>
                                <div class="ledger-row-label">${item.name}</div>
                                <div class="ledger-row-meta">${new Date(item.date).toLocaleDateString()} ·
                                    <span style="color:${isPending ? 'var(--tea)' : 'var(--dust-dark)'};">${item.status}</span>
                                </div>
                            </div>
                            <span class="ledger-row-value" style="color:var(--stamp);">−${item.points_cost} pts</span>
                        </div>`;
                    });
                } else {
                    historyItems = `<p class="text-muted" style="padding:var(--s3) 0;">No redemptions yet.</p>`;
                }

                mainContent.innerHTML = `
                <div class="animate-fade-in-up" id="rewards-view">
                    <div class="section-subheading">${t('rewards_path')}</div>

                    <div class="rewards-hero">
                        <div>
                            <span class="rewards-number">${Math.floor(p.current_points)}</span>
                        </div>
                        <div style="text-align:right;">
                            <div class="rewards-label">Points Balance</div>
                            <div class="body-text-muted" style="font-size:0.78rem;max-width:180px;text-align:right;">${t('point_rule')}</div>
                        </div>
                    </div>

                    ${rewardSections}

                    <div class="section-subheading" style="margin-top:var(--s5);">${t('redemption_history')}</div>
                    <div style="border:2px solid var(--dust);padding:var(--s3);">
                        ${historyItems}
                    </div>
                </div>`;
                break;
            }

            case 'food-menu': {
                // ── LEVEL 1: Category Hub ────────────────────────────────────────
                const allProds = window.portalData.products || {};
                const FOOD_HIDE = ['membership', 'tips', 'tea (pot)', 'flower tea', 'tea'];
                const CAT_ORDER = ['Coffee', 'Drinks', 'Food', 'Other'];

                const fmGrouped = {};
                Object.entries(allProds).forEach(([prodId, prod]) => {
                    const cat = prod.category || 'Other';
                    if (FOOD_HIDE.includes(cat.toLowerCase())) return;
                    if (!fmGrouped[cat]) fmGrouped[cat] = [];
                    fmGrouped[cat].push({ ...prod, _key: prodId });
                });
                const fmSortedCats = Object.keys(fmGrouped).sort((a, b) => {
                    const ai = CAT_ORDER.indexOf(a), bi = CAT_ORDER.indexOf(b);
                    if (ai === -1 && bi === -1) return a.localeCompare(b);
                    if (ai === -1) return 1; if (bi === -1) return -1;
                    return ai - bi;
                });

                // Category SVG icon map — mono strokes, no emoji
                const CAT_SVG = {
                    Coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6c0 0 1-2 5-2s5 2 5 2"/><path d="M3 6v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V6"/><path d="M13 8c0 0 1.5-1 3-1s3 1 3 3-1.5 3-3 3h-2"/><line x1="8" y1="12" x2="8" y2="15"/></svg>`,
                    Drinks: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3l-1 8h10L16 3z"/><path d="M7 11c0 5 2 8 5 8s5-3 5-8"/><line x1="9" y1="7" x2="15" y2="7"/></svg>`,
                    Food:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><line x1="7" y1="2" x2="7" y2="11"/><path d="M17 2a5 5 0 0 1 0 10v10"/></svg>`,
                    Other:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
                };

                const catCardsHtml = fmSortedCats.length === 0
                    ? '<p class="fm-empty">No items available.</p>'
                    : `<div class="hub-grid fm-cat-grid">` + fmSortedCats.map(cat => {
                        const count = fmGrouped[cat].length;
                        const svg = CAT_SVG[cat] || CAT_SVG.Other;
                        return `
                        <button class="hub-card-btn hub-grid-btn fm-cat-btn" data-fm-cat="${cat}">
                            <span class="hub-grid-icon">${svg}</span>
                            <span class="hub-grid-label">${cat}</span>
                            <span class="hub-grid-sub fm-cat-count">${count} item${count !== 1 ? 's' : ''}</span>
                        </button>`;
                    }).join('') + `</div>`;

                mainContent.innerHTML = `
                    <div class="animate-fade-in-up">
                        <div class="section-subheading">Food &amp; Drinks</div>
                        <div class="section-heading" style="margin-bottom:var(--s4);">Bites &amp; Sips</div>
                        <div class="fm-cat-list">${catCardsHtml}</div>
                    </div>`;

                // Store grouped data for sub-views
                window._fmGrouped = fmGrouped;
                window._fmAllProds = allProds;

                mainContent.querySelectorAll('.fm-cat-btn[data-fm-cat]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        _navigateToView('food-menu-cat:' + btn.dataset.fmCat);
                    });
                });
                break;
            }

            case (view.startsWith('food-menu-cat:') ? view : '__never__'): {
                // ── LEVEL 2: Category Product Grid ───────────────────────────────
                const fmCat = view.replace('food-menu-cat:', '');
                const fmItems = (window._fmGrouped || {})[fmCat] || [];

                // Per-card qty state (keyed by product id)
                const fmCardQty = {};

                const gridHtml = fmItems.length === 0
                    ? '<p class="fm-empty">No items in this category.</p>'
                    : `<div class="fm-product-grid">
                        ${fmItems.map(prod => {
                            const price = parseFloat(prod.price) || 0;
                            const pid = prod._key;
                            const imgSrc = prod.image_url || '';
                            fmCardQty[pid] = 0;
                            return `
                            <div class="fm-grid-cell" data-fm-prod="${pid}">
                                <div class="fm-prod-card" data-fm-prod="${pid}">
                                    <div class="fm-prod-img">
                                        ${imgSrc
                                            ? `<img src="${imgSrc}" alt="${prod.name}">`
                                            : `<span class="fm-prod-img-placeholder">No image</span>`}
                                    </div>
                                    <div class="fm-prod-info">
                                        <div class="fm-prod-name">${prod.name}</div>
                                        <div class="fm-prod-price">฿${price.toFixed(0)}</div>
                                    </div>
                                </div>
                                <div class="fm-stepper">
                                    <button class="fm-stepper-btn fm-card-minus dim" data-pid="${pid}">−</button>
                                    <span class="fm-stepper-qty fm-card-qty" data-pid="${pid}">0</span>
                                    <button class="fm-stepper-btn fm-card-plus" data-pid="${pid}">+</button>
                                </div>
                            </div>`;
                        }).join('')}
                    </div>`;

                mainContent.innerHTML = `
                    <div class="animate-fade-in-up">
                        <div class="fm-cat-breadcrumb">Bites &amp; Sips · ${fmCat}</div>
                        ${gridHtml}
                    </div>`;

                // ── Image/name tap → detail page ────────────────────────────────
                mainContent.querySelectorAll('.fm-prod-card').forEach(card => {
                    card.addEventListener('click', () => {
                        _navigateToView('food-menu-item:' + card.dataset.fmProd);
                    });
                });

                // ── Stepper buttons ──────────────────────────────────────────────
                mainContent.addEventListener('click', e => {
                    const plusBtn  = e.target.closest('.fm-card-plus');
                    const minusBtn = e.target.closest('.fm-card-minus');
                    if (!plusBtn && !minusBtn) return;
                    e.stopPropagation();

                    const pid  = (plusBtn || minusBtn).dataset.pid;
                    const prod = (window._fmAllProds || {})[pid];
                    if (!prod) return;

                    const qtyEl   = mainContent.querySelector(`.fm-card-qty[data-pid="${pid}"]`);
                    const cell    = mainContent.querySelector(`.fm-grid-cell[data-fm-prod="${pid}"]`);
                    const plusEl  = cell?.querySelector('.fm-card-plus');
                    const minusEl = cell?.querySelector('.fm-card-minus');
                    let qty = fmCardQty[pid] || 0;

                    if (plusBtn) {
                        qty++;
                        fmCardQty[pid] = qty;
                        addToPatronCart(pid, {
                            name: prod.name,
                            price: parseFloat(prod.price) || 0,
                            category: prod.category || ''
                        }, 1);
                    } else {
                        if (qty <= 0) return;
                        qty--;
                        fmCardQty[pid] = qty;
                        const existing = (window.patronCart || []).find(i => i.id === pid);
                        if (existing) {
                            existing.quantity--;
                            if (existing.quantity <= 0) {
                                window.patronCart = window.patronCart.filter(i => i.id !== pid);
                            }
                            if (typeof renderCartBadge === 'function') renderCartBadge();
                        }
                    }

                    if (qtyEl) qtyEl.textContent = qty;

                    // Visual state: highlight + when qty>0, dim − when qty=0
                    if (plusEl) {
                        plusEl.classList.toggle('active', qty > 0);
                    }
                    if (minusEl) minusEl.classList.toggle('dim', qty <= 0);
                });

                break;
            }
            case (view.startsWith('food-menu-item:') ? view : '__never__'): {
                // ── LEVEL 3: Product Detail Page ─────────────────────────────────
                const fmProdId = view.replace('food-menu-item:', '');
                const fmProd = (window._fmAllProds || {})[fmProdId] || {};
                const fmPrice = parseFloat(fmProd.price) || 0;
                const fmMods = fmProd.modifiers || [];
                const fmImgSrc = fmProd.image_url || '';

                const modHtml = fmMods.map((mod, mi) => {
                    const isChoice = mod.type === 'choice';
                    const optHtml = (mod.options || []).map((opt, oi) => {
                        const priceTag = opt.price ? ` +฿${opt.price}` : '';
                        const inputType = isChoice ? 'radio' : 'checkbox';
                        const inputName = isChoice ? `fm-mod-${mi}` : `fm-mod-${mi}-${oi}`;
                        const inputId = `fm-input-${mi}-${oi}`;
                        return `
                        <label class="fm-mod-pill">
                            <input type="${inputType}" id="${inputId}" name="${inputName}"
                                value="${oi}" data-mod-idx="${mi}" data-opt-idx="${oi}"
                                data-opt-price="${opt.price || 0}"
                                style="position:absolute;opacity:0;width:0;height:0;pointer-events:none;">
                            ${opt.name}${priceTag ? `<span class="fm-pill-price">(${priceTag})</span>` : ''}
                        </label>`;
                    }).join('');

                    return `
                    <div class="fm-modifier-group">
                        <div class="fm-modifier-title">
                            ${mod.label || mod.name}
                            <span style="font-style:italic;text-transform:none;letter-spacing:0;font-size:0.6rem;margin-left:4px;">${isChoice ? '(choose one)' : '(optional)'}</span>
                        </div>
                        <div class="fm-modifier-options">${optHtml}</div>
                    </div>`;
                }).join('');

                mainContent.innerHTML = `
                    <div class="animate-fade-in-up" id="fm-detail-view">
                        <div class="fm-detail-img">
                            ${fmImgSrc
                                ? `<img src="${fmImgSrc}" alt="${fmProd.name}">`
                                : `<span class="fm-prod-img-placeholder">No image</span>`}
                        </div>
                        <div class="fm-detail-name">${fmProd.name || '—'}</div>
                        <div class="fm-detail-price" id="fm-detail-price">฿${fmPrice.toFixed(0)}</div>
                        ${fmProd.description ? `<div class="fm-detail-desc">${fmProd.description}</div>` : ''}
                        ${modHtml ? `<div id="fm-detail-mods">${modHtml}</div>` : ''}
                        <div class="fm-add-bar">
                            <div class="fm-add-qty-stepper">
                                <button id="fm-qty-minus" class="fm-add-qty-btn">−</button>
                                <span id="fm-qty-val" class="fm-add-qty-val">1</span>
                                <button id="fm-qty-plus" class="fm-add-qty-btn">+</button>
                            </div>
                            <button id="fm-add-cart-btn" class="btn btn-seal" style="flex:1;min-width:0;border-radius:var(--r-pill) !important;">Add to Cart</button>
                            <button id="fm-order-now-btn" class="btn btn-ghost" style="flex-shrink:0;">Order Now</button>
                        </div>
                    </div>`;

                // ── Qty stepper logic ─────────────────────────────────────────────
                let fmQty = 1;
                const fmQtyVal = document.getElementById('fm-qty-val');
                document.getElementById('fm-qty-minus').addEventListener('click', () => {
                    if (fmQty > 1) { fmQty--; fmQtyVal.textContent = fmQty; }
                });
                document.getElementById('fm-qty-plus').addEventListener('click', () => {
                    fmQty++; fmQtyVal.textContent = fmQty;
                });

                // ── Price update as modifiers are selected ────────────────────────
                function _getFmModPrice() {
                    let extra = 0;
                    mainContent.querySelectorAll('input[data-opt-price]:checked').forEach(inp => {
                        extra += parseFloat(inp.dataset.optPrice) || 0;
                    });
                    return fmPrice + extra;
                }
                function _getFmSelectedMods() {
                    const mods = [];
                    mainContent.querySelectorAll('input[data-mod-idx]:checked').forEach(inp => {
                        const modDef = fmMods[parseInt(inp.dataset.modIdx)];
                        const optDef = (modDef?.options || [])[parseInt(inp.dataset.optIdx)];
                        if (optDef) mods.push({ name: `${modDef.label || modDef.name}: ${optDef.name}`, price: optDef.price || 0 });
                    });
                    return mods;
                }
                // Inject pill selection styles once

                function _syncPillStates() {
                    const modsContainer = document.getElementById('fm-detail-mods');
                    if (!modsContainer) return;
                    modsContainer.querySelectorAll('.fm-mod-pill').forEach(pill => {
                        const inp = pill.querySelector('input');
                        if (inp) pill.classList.toggle('selected', inp.checked);
                    });
                }

                // Pill click handler — delegated on modsContainer, runs once per render
                const modsContainer2 = document.getElementById('fm-detail-mods');
                if (modsContainer2 && !modsContainer2.dataset.pillWired) {
                    modsContainer2.dataset.pillWired = '1';
                    modsContainer2.addEventListener('click', e => {
                        const pill = e.target.closest('.fm-mod-pill');
                        if (!pill) return;
                        const inp = pill.querySelector('input');
                        if (!inp) return;

                        if (inp.type === 'radio') {
                            // Deselect all pills in the same name group
                            modsContainer2.querySelectorAll(`input[name="${inp.name}"]`).forEach(r => {
                                r.checked = false;
                                r.closest('.fm-mod-pill')?.classList.remove('selected');
                            });
                            inp.checked = true;
                            pill.classList.add('selected');
                        } else {
                            // Toggle checkbox
                            inp.checked = !inp.checked;
                            pill.classList.toggle('selected', inp.checked);
                        }

                        // Update price display
                        const total = _getFmModPrice();
                        const priceEl = document.getElementById('fm-detail-price');
                        if (priceEl) priceEl.textContent = `฿${total.toFixed(0)}`;
                    });
                }

                // ── Add to cart ───────────────────────────────────────────────────
                function _fmAddToCart() {
                    const selectedMods = _getFmSelectedMods();
                    const finalPrice = _getFmModPrice();
                    addToPatronCart(fmProdId, {
                        name: fmProd.name,
                        price: finalPrice,
                        category: fmProd.category || ''
                    }, fmQty, selectedMods);
                }

                document.getElementById('fm-add-cart-btn').addEventListener('click', () => {
                    _fmAddToCart();
                    // Flash confirmation
                    const btn = document.getElementById('fm-add-cart-btn');
                    btn.textContent = 'Added ✓';
                    btn.style.background = '#7EC8A4';
                    btn.style.borderColor = '#7EC8A4';
                    setTimeout(() => {
                        btn.textContent = 'Add to Cart';
                        btn.style.background = '';
                        btn.style.borderColor = '';
                    }, 1200);
                });

                document.getElementById('fm-order-now-btn').addEventListener('click', () => {
                    // 1. Add the item to cart with current mods + qty
                    _fmAddToCart();

                    // 2. Close every overlay/modal that could be sitting on top
                    const _closeIds = [
                        'image-modal', 'edit-profile-modal',
                        'topbar-qr-overlay', 'patron-info-modal',
                        'dash-order-modal',
                        'tj-vessel-modal-bd', 'tj-map-modal-bd',
                        'tj-type-modal-bd',   'tj-tea-modal-bd',
                    ];
                    _closeIds.forEach(id => {
                        const el = document.getElementById(id);
                        if (!el) return;
                        if (el.classList.contains('open')) el.classList.remove('open');
                        else el.style.display = 'none';
                    });
                    document.querySelectorAll('.image-modal-overlay').forEach(el => {
                        el.style.display = 'none';
                    });

                    // 3. Open the patron cart sheet directly — no navigation, no timeout
                    openCartModal();
                });

                break;
            }
            case 'governance': {
                mainContent.innerHTML = `
                    <div class="animate-fade-in-up">
                        <div class="section-subheading">Community · 社区</div>
                        <div class="section-heading" style="margin-bottom:var(--s2);">Vibe<br><span style="color:var(--dust-dark);font-size:0.6em;letter-spacing:0.08em;">Check · 共识</span></div>
                        <p class="text-muted" style="margin-bottom:var(--s5);">Every share-holder helps shape the path of Hidden Note. Your voting power is determined by your Tier.</p>
                        <div id="proposals-container" style="display:flex;flex-direction:column;gap:var(--s3);">
                            <div class="loading-dots"><span></span><span></span><span></span></div>
                        </div>
                    </div>`;

                const proposalsContainer = document.getElementById('proposals-container');

                // Function to load and render proposals
                const loadAndRenderVotes = async () => {
                    try {
                        // 1. Fetch current proposals from server
                        const response = await fetch('/api/proposals');
                        const props = await response.json();
                        
                        const patronKey = window.portalData.profile.patron_key;
                        const propList = Object.values(props);

                        if (propList.length === 0) {
                            proposalsContainer.innerHTML = `<p class="text-muted" style="padding:var(--s6) 0;text-align:center;">No active proposals at the moment.</p>`;
                            return;
                        }

                        // 2. Render each proposal card
                        proposalsContainer.innerHTML = propList.reverse().map(p => {
                            const myVote = p.votes[patronKey];
                            
                            // Calculate Total "Influence" (weighted votes) for progress bars
                            const totalInfluence = Object.values(p.votes).reduce((sum, v) => sum + v.weight, 0);

                            // Build options HTML
                            let optionsHtml = p.options.map((optName, index) => {
                                // Calculate total weighted votes for this specific option
                                const optionWeight = Object.values(p.votes)
                                    .filter(v => v.choice == index)
                                    .reduce((sum, v) => sum + v.weight, 0);
                                
                                const percentage = totalInfluence > 0 ? ((optionWeight / totalInfluence) * 100).toFixed(0) : 0;
                                const hasVotedThis = myVote && myVote.choice == index;

                                const voteBarColor = hasVotedThis ? 'var(--stamp,#8B4513)' : 'var(--ink,#1C1C1A)';
                                return `
                                <div style="margin-bottom:var(--s3);">
                                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                                        <span style="font-family:var(--font-body);font-size:0.9rem;
                                            color:var(--writing);display:flex;align-items:center;gap:6px;">
                                            ${hasVotedThis
                                                ? `<span style="width:18px;height:18px;border-radius:50%;background:var(--stamp,#8B4513);
                                                    color:#fff;display:inline-flex;align-items:center;justify-content:center;
                                                    font-size:11px;flex-shrink:0;">✓</span>`
                                                : (myVote ? `<span style="width:18px;height:18px;border-radius:50%;background:rgba(28,28,26,0.08);
                                                    display:inline-block;flex-shrink:0;"></span>` : '')
                                            }
                                            ${optName}
                                        </span>
                                        <span class="text-label" style="font-size:0.72rem;font-weight:700;
                                            color:${hasVotedThis?'var(--stamp,#8B4513)':'rgba(242,237,228,0.65)'};">
                                            ${percentage}%
                                        </span>
                                    </div>
                                    <div class="progress-track" style="height:6px;background:rgba(28,28,26,0.08);border-radius:3px;overflow:hidden;">
                                        <div style="width:${percentage}%;height:100%;border-radius:3px;
                                            background:${voteBarColor};transition:width 0.5s ease;"></div>
                                    </div>
                                    ${!myVote ? `
                                        <button class="btn btn-secondary cast-vote-btn"
                                            data-prop-id="${p.id}"
                                            data-opt-idx="${index}"
                                            style="margin-top:var(--s2);min-height:40px;padding:9px 20px;
                                                font-size:0.68rem;border-radius:8px;
                                                border:1.5px solid rgba(255,255,255,0.32);
                                                background:rgba(255,255,255,0.17);color:#F2EDE4;
                                                font-family:inherit;letter-spacing:0.08em;cursor:pointer;
                                                transition:all 0.15s;width:100%;">
                                            Cast Influence →
                                        </button>` : ''}
                                </div>`;
                            }).join('');

                            return `
                            <div class="card" style="border-left:4px solid var(--stamp);padding:var(--s4);">
                                <div class="section-subheading" style="margin-bottom:var(--s1);">Open Proposal</div>
                                <div style="font-family:var(--font-body);font-size:1.1rem;font-weight:600;color:var(--writing);margin-bottom:var(--s1);">${p.title}</div>
                                <p class="text-muted" style="margin-bottom:var(--s3);">${p.description}</p>
                                ${optionsHtml}
                                <div style="margin-top:var(--s3);padding-top:var(--s2);border-top:1.5px solid var(--dust);">
                                    <span class="text-label">Total influence cast: <strong style="color:var(--writing);">${totalInfluence}</strong></span>
                                </div>
                            </div>`;
                        }).join('');

                    } catch (err) {
                        proposalsContainer.innerHTML = `<p style="color:red;">Error connecting to governance: ${err.message}</p>`;
                    }
                };

                // Initialize load
                loadAndRenderVotes();

                // Add Event Listener for clicking the buttons
                proposalsContainer.onclick = async (e) => {
                    const btn = e.target.closest('.cast-vote-btn');
                    if (!btn) return;

                    btn.disabled = true;
                    btn.textContent = "...";
                    
                    // dataset converts data-prop-id to dataset.propId (camelCase)
                    const propId = btn.dataset.propId;
                    const optIdx = btn.dataset.optIdx;
                    
                    try {
                        const res = await fetch('/api/proposals/vote', {
                            method: 'POST',
                            headers: authHeaders(),
                            body: JSON.stringify({
                                member_code: sessionStorage.getItem('member_code'),
                                prop_id: propId,
                                option_idx: parseInt(optIdx)
                            })
                        });
                        
                        if(res.ok) {
                            loadAndRenderVotes(); // Refresh bars instantly
                        }
                    } catch (err) {
                        alert("Voting failed: " + err.message);
                        btn.disabled = false;
                        btn.textContent = "Cast Influence";
                    }
                };

                break;
            }

            case 'community': {
                mainContent.innerHTML = `<div class="animate-fade-in-up" id="community-view">
                    <div class="section-subheading">${t('community_members')}</div>
                    <div class="section-heading" style="margin-bottom:var(--s4);">Circle</div>
                    <div class="loading-dots"><span></span><span></span><span></span></div>
                </div>`;
                fetch('/api/patron/community', { method: 'POST', headers: authHeaders(), body: JSON.stringify({ member_code: sessionStorage.getItem('member_code') })})
                .then(res => res.ok ? res.json() : Promise.reject(new Error('Failed to load community data.')))
                .then(members => {
                    let communityHtml = `<div class="animate-fade-in-up" id="community-view">
                        <div class="section-subheading">${t('community_members')}</div>
                        <div class="section-heading" style="margin-bottom:var(--s2);">Circle</div>
                        <p class="body-text" style="color:var(--cream-3);margin-bottom:var(--s4);">${t('connect_with_others')}</p>`;
                    if (members && members.length > 0) {
                        members.forEach(m => {
                            const avatar = m.avatar_url
                                ? `<img src="${m.avatar_url}" class="community-avatar" alt="${m.name}">`
                                : `<div class="community-avatar-placeholder"></div>`;
                            const connectButton = m.key !== window.portalData.profile.patron_key
                                ? `<button class="btn btn-secondary connect-btn" data-target-key="${m.key}" data-target-name="${m.name}">${t('connect')}</button>`
                                : '';
                            const displayTier = t('tier_' + m.tier.toLowerCase().replace(/ /g, "_"));
                            const tierLabel = displayTier !== ('tier_' + m.tier.toLowerCase()) ? displayTier : m.tier;

                            communityHtml += `
                            <div class="community-post">
                                <div class="community-avatar-wrap">${avatar}</div>
                                <div class="community-post-body">
                                    <div class="community-post-header">
                                        <div>
                                            <div class="community-post-name">${m.name}</div>
                                            <span class="profile-tier" style="margin-top:4px;font-size:0.56rem;padding:3px 10px;">${tierLabel}</span>
                                        </div>
                                        ${connectButton}
                                    </div>
                                    <div class="community-meta-row">
                                        ${m.origin     ? `<div class="community-meta-item"><span class="community-meta-label">${t('from')}</span><span class="community-meta-value">${m.origin}</span></div>` : ''}
                                        ${m.occupation ? `<div class="community-meta-item"><span class="community-meta-label">${t('occupation')}</span><span class="community-meta-value">${m.occupation}</span></div>` : ''}
                                        ${m.interests  ? `<div class="community-meta-item"><span class="community-meta-label">${t('interests')}</span><span class="community-meta-value">${m.interests}</span></div>` : ''}
                                    </div>
                                </div>
                            </div>`;
                        });
                    } else { communityHtml += `<p class="body-text" style="color:var(--cream-3);">No other members to display at this time.</p>`; }
                    mainContent.innerHTML = communityHtml + `</div>`;
                }).catch(err => { mainContent.innerHTML = `<p class="text-stamp" style="padding:var(--s4) 0;">${err.message}</p>`; });
                break;
            }

            case 'messages': {
                const messages = p.messages || [];

                // Helper to render a single bubble row
                const bubbleHtml = (m) => {
                    const isAdmin = m.sender === 'admin';
                    const side = isAdmin ? 'admin' : 'patron';
                    const timeLabel = (isAdmin ? 'Hidden Note · ' : '') + new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
                    return `
                        <div class="msg-bubble-row ${side}">
                            <div class="msg-bubble ${side}">${m.text}</div>
                            <span class="msg-time">${timeLabel}</span>
                        </div>`;
                };

                const chatHtml = `
                <div class="animate-fade-in-up" id="messages-view">
                    <div class="section-subheading">${t('message_center')}</div>
                    <div class="section-heading" style="margin-bottom:var(--s2);">Messages<br><span style="color:var(--cream-3);font-size:0.6em;letter-spacing:0.08em;">Direct · 私信</span></div>
                    <p class="body-text" style="color:var(--cream-3);margin-bottom:var(--s3);">${t('chat_with_admin')}</p>

                    <div class="patron-chat-container">
                        <div class="patron-chat-window" id="patron-chat-messages">
                            ${messages.length > 0
                                ? messages.map(bubbleHtml).join('')
                                : '<p class="text-muted" style="text-align:center;padding:var(--s5) 0;margin:auto;">No messages yet. Say hello ↓</p>'}
                        </div>
                        <div class="patron-chat-input">
                            <input type="text" id="patron-message-input" placeholder="${t('type_message')}">
                            <button id="patron-send-btn" class="btn btn-primary">${t('send')}</button>
                        </div>
                    </div>
                </div>`;
                mainContent.innerHTML = chatHtml;

                // Scroll to bottom
                const chatContainer = document.getElementById('patron-chat-messages');
                chatContainer.scrollTop = chatContainer.scrollHeight;

                // Event Listeners for Chat
                const sendBtn = document.getElementById('patron-send-btn');
                const input = document.getElementById('patron-message-input');

                const sendMessage = async () => {
                    const text = input.value.trim();
                    if (!text) return;
                    input.value = '';

                    // Optimistic bubble
                    const bubble = document.createElement('div');
                    bubble.innerHTML = bubbleHtml({sender: 'patron', text, timestamp: new Date().toISOString()});
                    chatContainer.appendChild(bubble.firstElementChild);
                    chatContainer.scrollTop = chatContainer.scrollHeight;

                    try {
                        const memberCode = sessionStorage.getItem('member_code');
                        await fetch(`/api/patron/message/send`, {
                            method: 'POST',
                            headers: authHeaders(),
                            body: JSON.stringify({ member_code: memberCode, text: text })
                        });
                        // Background sync to confirm and fetch potential instant replies
                         const res = await fetch(`/api/patron/profile/${memberCode}`, { headers: authHeaders() });
                         window.portalData.profile = await res.json();
                    } catch(err) {
                        alert('Message sending failed: ' + err.message);
                    }
                };

                sendBtn.addEventListener('click', sendMessage);
                input.addEventListener('keypress', e => { if (e.key === 'Enter') sendMessage(); });

                // Lightweight poll — fetch only messages, not the full profile payload
                if (window.chatInterval) clearInterval(window.chatInterval);
                const _pollMemberCode = sessionStorage.getItem('member_code');
                let _knownMsgCount = messages.length;
                window.chatInterval = setInterval(async () => {
                    // Only poll if still on the messages tab
                    if (document.querySelector('.pd-nav-btn.active')?.dataset.view !== 'messages') {
                        clearInterval(window.chatInterval);
                        window.chatInterval = null;
                        return;
                    }
                    try {
                        // Try lightweight messages endpoint first; fall back to full profile
                        const res = await fetch(`/api/patron/messages/${_pollMemberCode}`, { headers: authHeaders() });
                        if (res.ok) {
                            const msgs = await res.json();
                            if (msgs.length !== _knownMsgCount) {
                                _knownMsgCount = msgs.length;
                                if (window.portalData.profile?.details) {
                                    window.portalData.profile.details.messages = msgs;
                                }
                                renderPortalView('messages');
                            }
                        } else {
                            // Lightweight endpoint not available — fall back to full profile but
                            // compare count before re-rendering to avoid unnecessary DOM thrash
                            const fullRes = await fetch(`/api/patron/profile/${_pollMemberCode}`, { headers: authHeaders() });
                            if (!fullRes.ok) return;
                            const newData = await fullRes.json();
                            const newMsgCount = (newData.details?.messages || []).length;
                            if (newMsgCount !== _knownMsgCount) {
                                _knownMsgCount = newMsgCount;
                                window.portalData.profile = newData;
                                renderPortalView('messages');
                            }
                        }
                    } catch(e) { /* silent — polling is best-effort */ }
                }, 6000);

                break;
            }

            default:
                 mainContent.innerHTML = `<div class="animate-fade-in-up" style="padding:var(--s8) 0;text-align:center;"><div class="section-heading" style="font-size:1.4rem;color:var(--dust-dark);">Page not found</div></div>`;
        }
    };

    // Helper to open Edit Profile Modal - defined here to be hoisted
    async function openEditProfileModal() {
        const modal = document.getElementById('edit-profile-modal');
        const statusEl = document.getElementById('edit-profile-status');
        if(statusEl) statusEl.textContent = '';
        const profile = window.portalData.profile.details.profile;

        // Open modal immediately — don't wait for dropdown fetch
        modal.style.display = 'flex';

        // Pre-fill known fields right away
        document.getElementById('edit-avatar-preview').src = profile.avatar_url
            ? `${profile.avatar_url}?v=${sessionStorage.getItem('avatar_ver_' + (window.portalData.profile?.patron_key || '')) || '1'}`
            : '/static/default-avatar.png';
        document.getElementById('edit-phone').value      = profile.phone || '';
        document.getElementById('edit-email').value      = profile.email || '';
        document.getElementById('edit-dob').value        = profile.dob || '';
        document.getElementById('edit-interests').value  = profile.interests || '';
        document.getElementById('edit-religion').value   = profile.religion || '';
        document.getElementById('social-facebook').value  = profile.social_facebook || '';
        document.getElementById('social-instagram').value = profile.social_instagram || '';
        document.getElementById('social-linkedin').value  = profile.social_linkedin || '';
        document.getElementById('social-facebook-public').checked  = !!profile.social_facebook_public;
        document.getElementById('social-instagram-public').checked = !!profile.social_instagram_public;
        document.getElementById('social-linkedin-public').checked  = !!profile.social_linkedin_public;

        if (!hasFetchedDropdowns) {
            // Populate dropdowns in background — don't block modal open
            try {
                const [countriesRes, occupationsRes] = await Promise.all([
                    fetch('https://restcountries.com/v3.1/all?fields=name'),
                    fetch('/api/occupations')
                ]);
                if (!countriesRes.ok || !occupationsRes.ok) throw new Error('Failed to load dropdown data');
                const countries   = await countriesRes.json();
                const occupations = await occupationsRes.json();

                // Build HTML strings off-DOM then assign once to minimise reflow
                const originSelect = document.getElementById('edit-origin');
                const occSelect    = document.getElementById('edit-occupation');
                originSelect.innerHTML = `<option value="">-- Select Country --</option>` +
                    countries.map(c => c.name.common).sort()
                        .map(name => `<option value="${name}">${name}</option>`).join('');
                occSelect.innerHTML = `<option value="">-- Select Occupation --</option>` +
                    occupations.map(occ => `<option value="${occ}">${occ}</option>`).join('');

                const musicGenres = ["Jazz", "Hip Hop", "Electronic", "Rock", "Folk", "R&B", "Classical", "World"];
                document.getElementById('edit-music-genres').innerHTML =
                    musicGenres.map(g => `<span><input type="checkbox" value="${g}">${g}</span>`).join('');

                const pronouns = ["", "She/Her", "He/Him", "They/Them", "Other"];
                document.getElementById('edit-pronouns').innerHTML =
                    pronouns.map(p => `<option value="${p || ''}">${p || 'Prefer not to say'}</option>`).join('');

                hasFetchedDropdowns = true;
            } catch(err) {
                console.error(err);
                if(statusEl) statusEl.textContent = "Error: Could not load some options.";
            }
        }

        // Apply current values to dropdowns (whether freshly populated or from cache)
        document.getElementById('edit-origin').value     = profile.origin || '';
        document.getElementById('edit-occupation').value = profile.occupation || '';
        document.getElementById('edit-pronouns').value   = profile.pronouns || '';
        document.querySelectorAll('#edit-music-genres input').forEach(cb => {
            cb.checked = (profile.music_genres || []).includes(cb.value);
        });
        const meditatesRadio = document.querySelector(`#edit-meditates input[value="${profile.meditates}"]`);
        if (meditatesRadio) meditatesRadio.checked = true;
        else {
            const noRadio = document.querySelector(`#edit-meditates input[value="No"]`);
            if (noRadio) noRadio.checked = true;
        }
    }


    // --- 3. PAGE INITIALIZERS ---

    // Entry point router Logic
    if (document.querySelector('.landing-container')) {
        initLandingPage();
    } else if (document.getElementById('detailed-registration-form')) {
        initRegistrationForm();
    } else if (document.getElementById('portal-container') || document.getElementById('portal-main-content')) {
        initPortalPage();
    }
    
    // Initial Translations Call (Updates selectors/text for static pages)
    applyTranslations(HN_I18N.currentLang);
    document.querySelectorAll('.language-selector').forEach(sel => {
        sel.value = HN_I18N.currentLang;
        sel.addEventListener('change', (e) => applyTranslations(e.target.value));
    });

    // --- LANDING PAGE ---
    function initLandingPage() {
        let patronQrScanner = { stream: null, animationFrameId: null };
        const get = id => document.getElementById(id);
        
        const loginBtn = get('login-button');
        const codeInput = get('member-code-login-input');
        const registerBtn = get('register-button');
        const scanQrLoginBtn = get('scan-qr-login-button');
        const uploadQrBtn = get('upload-qr-login-button');
        
        // Modal elements
        const qrModal = get('patron-qr-modal');
        const qrVideo = get('patron-qr-video');
        const qrStatus = get('patron-qr-status');
        const qrCloseBtn = get('patron-qr-close-btn');
        const qrFileInput = get('qr-file-input');

        const loginErrorMsg = document.getElementById('login-error-msg');

        const handleSuccessfulLogin = (memberCode, token) => {
            if(!memberCode) return;
            sessionStorage.setItem('member_code', memberCode.trim().toUpperCase());
            if (token) sessionStorage.setItem('app_token', token);
            window.location.href = '/portal';
        };

        const attemptLogin = async () => {
            const code = codeInput.value.trim();
            const passwordInput = document.getElementById('member-password-input');
            const pwd = passwordInput ? passwordInput.value : '';
            if (!code) { if(loginErrorMsg) loginErrorMsg.textContent = 'Please enter your member code.'; return; }

            // BUG-04 FIX: Always send credentials to server — never bypass on empty password
            if(loginErrorMsg) loginErrorMsg.textContent = '';
            try {
                const res = await fetch('/api/patron/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ member_code: code, password: pwd })
                });
                if (res.ok) {
                    const data = await res.json();
                    handleSuccessfulLogin(code, data.token);
                } else {
                    const err = await res.json();
                    if(loginErrorMsg) loginErrorMsg.textContent = err.description || 'Login failed.';
                }
            } catch(e) {
                if(loginErrorMsg) loginErrorMsg.textContent = 'Connection error. Please try again.';
            }
        };

        // QR Functions
        // Called by both camera scan and image upload after decoding the member code.
        // Hits /api/patron/login (no password) to get the session token, then redirects.
        const loginWithMemberCode = async (memberCode) => {
            if (qrStatus) qrStatus.textContent = 'Verifying…';
            try {
                const res = await fetch('/api/patron/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ member_code: memberCode, via_qr: true })
                });
                if (res.ok) {
                    const data = await res.json();
                    handleSuccessfulLogin(memberCode, data.token);
                } else {
                    const err = await res.json().catch(() => ({}));
                    if (qrStatus) qrStatus.textContent = err.description || 'Login failed. Please try again.';
                    // Re-open modal so user sees the error
                    if (qrModal) qrModal.classList.add('open');
                }
            } catch (e) {
                if (qrStatus) qrStatus.textContent = 'Connection error. Please try again.';
                if (qrModal) qrModal.classList.add('open');
            }
        };

        const stopPatronQrScanner = () => {
            if (patronQrScanner.stream) { patronQrScanner.stream.getTracks().forEach(track => track.stop()); patronQrScanner.stream = null; }
            if (patronQrScanner.animationFrameId) { cancelAnimationFrame(patronQrScanner.animationFrameId); patronQrScanner.animationFrameId = null; }
            if (qrModal) qrModal.classList.remove('open');
        };

        const startPatronQrScanner = async () => {
            qrStatus.textContent = t("requesting_camera");
            if (qrModal) qrModal.classList.add('open');
            try {
                patronQrScanner.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                qrVideo.srcObject = patronQrScanner.stream; await qrVideo.play();
                qrStatus.textContent = t("scan_instruction");
                const tick = () => {
                    if (qrVideo.readyState === qrVideo.HAVE_ENOUGH_DATA) {
                        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
                        canvas.width = qrVideo.videoWidth; canvas.height = qrVideo.videoHeight;
                        ctx.drawImage(qrVideo, 0, 0, canvas.width, canvas.height);
                        const code = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: "dontInvert" });
                        if (code && code.data) {
                            stopPatronQrScanner();
                            loginWithMemberCode(code.data);
                            return;
                        }
                    }
                    patronQrScanner.animationFrameId = requestAnimationFrame(tick);
                };
                patronQrScanner.animationFrameId = requestAnimationFrame(tick);
            } catch (err) { qrStatus.textContent = "Error accessing camera."; }
        };

         const handleQrUpload = (event) => {
            const file = event.target.files[0]; if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
                    canvas.width = img.width; canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    const code = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
                    if (code && code.data) loginWithMemberCode(code.data);
                    else alert('QR code not found in image.');
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        };

        // Events
        if (loginBtn) loginBtn.addEventListener('click', attemptLogin);
        if (codeInput) codeInput.addEventListener('keyup', (e) => { if(e.key === 'Enter') attemptLogin(); });
        if (scanQrLoginBtn) scanQrLoginBtn.addEventListener('click', startPatronQrScanner);
        if (uploadQrBtn) uploadQrBtn.addEventListener('click', () => qrFileInput.click());
        if (qrFileInput) qrFileInput.addEventListener('change', handleQrUpload);
        if (qrCloseBtn) qrCloseBtn.addEventListener('click', stopPatronQrScanner);
        if (qrModal) qrModal.addEventListener('click', e => { if (e.target === qrModal) stopPatronQrScanner(); });
        if (registerBtn) registerBtn.addEventListener('click', () => {
            const name = get('patron-name-input').value.trim();
            if(!name) { alert('Please enter your first name.'); return; }
            sessionStorage.setItem('new_patron_fname', name);
            window.location.href = '/register_form';
        });

        // Load Event Preview
        const previewDiv = get('upcoming-events-preview');
        if (previewDiv) {
             fetch('/api/promotions').then(r=>r.json()).then(data => {
                const evts = (data.events||[]).sort((a,b)=>new Date(a.event_date)-new Date(b.event_date)).slice(0,3);
                previewDiv.innerHTML = evts.length ? evts.map(e=>`<div class="card-flat" style="margin-bottom:var(--s2);"><div style="font-family:var(--font-body);font-size:1rem;font-weight:600;color:var(--writing);">${e.name}</div><div class="text-label" style="margin-top:4px;"><strong>When:</strong> ${new Date(e.event_date).toLocaleDateString()}</p></div>`).join('') : `<p>${t('no_upcoming_events')}</p>`;
             }).catch(() => previewDiv.innerHTML = '<p>Error loading events.</p>');
        }
    }


    // --- REGISTRATION FORM ---
    function initRegistrationForm() {
        const nameFromLanding = sessionStorage.getItem('new_patron_fname');
        if(nameFromLanding) document.getElementById('reg-fname').value = nameFromLanding;
        
        const originSelect = document.getElementById('reg-origin');
        const occupationSelect = document.getElementById('reg-occupation');

        // Populate Dropdowns — both served locally via app_server.py
        // Uses DocumentFragment + appendChild (not innerHTML+=) to avoid
        // re-parsing the entire select on every iteration, which silently
        // fails on some mobile browsers with long option lists.
        const populateSelect = (selectEl, items, errorMsg) => {
            const frag = document.createDocumentFragment();
            items.forEach(val => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = val;
                frag.appendChild(opt);
            });
            selectEl.appendChild(frag);
        };

        fetch('/api/countries')
            .then(res => { if (!res.ok) throw new Error(res.status); return res.json(); })
            .then(countries => populateSelect(originSelect, countries))
            .catch(err => {
                console.error('[Register] Failed to load countries:', err);
                const opt = document.createElement('option');
                opt.disabled = true;
                opt.textContent = 'Could not load — please refresh';
                originSelect.appendChild(opt);
            });

        fetch('/api/occupations')
            .then(res => { if (!res.ok) throw new Error(res.status); return res.json(); })
            .then(occupations => populateSelect(occupationSelect, occupations))
            .catch(err => {
                console.error('[Register] Failed to load occupations:', err);
                const opt = document.createElement('option');
                opt.disabled = true;
                opt.textContent = 'Could not load — please refresh';
                occupationSelect.appendChild(opt);
            });

        // FORM SUBMISSION LOGIC
        document.getElementById('detailed-registration-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const referrerCode = document.getElementById('reg-referrer').value.trim();
            const statusMsg = document.getElementById('reg-status-message');

            // Validate password match
            const pwField = document.getElementById('reg-password');
            const pwConfirm = document.getElementById('reg-password-confirm');
            if (pwField && pwConfirm) {
                if (pwField.value.length < 6) {
                    statusMsg.textContent = 'Password must be at least 6 characters.';
                    statusMsg.style.color = 'var(--error-red)';
                    return;
                }
                if (pwField.value !== pwConfirm.value) {
                    statusMsg.textContent = 'Passwords do not match.';
                    statusMsg.style.color = 'var(--error-red)';
                    return;
                }
            }

            const formData = {
                 first_name: document.getElementById('reg-fname').value.trim(),
                 last_name: document.getElementById('reg-lname').value.trim(),
                 phone: document.getElementById('reg-phone').value.trim(), 
                 email: document.getElementById('reg-email').value.trim(),
                 dob: document.getElementById('reg-dob').value, 
                 origin: originSelect.value,
                 occupation: occupationSelect.value,
                 music_genres: Array.from(document.querySelectorAll('#music-genres input:checked')).map(i=>i.value),
                 meditates: document.querySelector('input[name="meditates"]:checked')?.value,
                 interests: document.getElementById('reg-interests').value.trim(),
                 religion: document.getElementById('reg-religion').value.trim(),
                 pronouns: document.getElementById('reg-pronouns').value,
                 referrer_code: referrerCode,
                 password: pwField ? pwField.value : undefined,
                 consent_channels: Array.from(document.querySelectorAll('input[name="consent_channels"]:checked')).map(i => i.value),
                 consent_terms: document.getElementById('consent-terms')?.checked || false
            };
            
            try {
                // Show status to user
                statusMsg.textContent = "Submitting your application...";
                statusMsg.style.color = "var(--tea)";

                const res = await fetch('/api/patron/submit_registration', {
                    method:'POST', 
                    headers:{'Content-Type':'application/json'}, 
                    body:JSON.stringify(formData)
                });

                if(res.ok) {
                    window.location.href = '/awaiting_approval';
                } else {
                    const errorData = await res.json();
                    statusMsg.textContent = "Error: " + errorData.description;
                    statusMsg.style.color = "var(--error-red)";
                }
            } catch(e) { 
                alert("Server Connection Failed: " + e.message); 
            }
        });
    }

    // --- PORTAL PAGE ---
    window.renderPortalView  = renderPortalView;   // expose for inline scripts
    window._navigateToView   = _navigateToView;    // now safe — renderPortalView is defined
    window._goBack           = _goBack;
    async function initPortalPage() {
        const memberCode = sessionStorage.getItem('member_code');
        if (!memberCode) { window.location.href = '/'; return; }
        
        const nav = document.getElementById('portal-nav');
        const mainContent = document.getElementById('portal-main-content');

    // ── PATRON CART ──────────────────────────────────────────────────────────
    window.patronCart = window.patronCart || [];

    function cartCount() { return window.patronCart.reduce((s,i) => s + i.quantity, 0); }

    function renderCartBadge() {
        const fab = document.getElementById('patron-cart-fab');
        if (!fab) return;
        const n = cartCount();
        // Always show cart button — hide badge when empty
        fab.style.display = 'inline-flex';
        const badge = fab.querySelector('.cart-badge');
        if (badge) {
            badge.textContent = n > 0 ? n : '';
            badge.style.display = n > 0 ? 'flex' : 'none';
        }
    }

    function addToPatronCart(productId, productData, quantity = 1, modifiers = []) {
        const existing = window.patronCart.find(i => i.id === productId);
        if (existing) {
            existing.quantity += quantity;
        } else {
            window.patronCart.push({
                id: productId,
                name:               productData.name || productData.nameEn || productId,
                price:              parseFloat(productData.price) || 0,
                quantity,
                category:           productData.category || '',
                selected_modifiers: modifiers,
                _methodEn:          productData._methodEn   || '',
                _vesselNames:       productData._vesselNames || []
            });
        }
        renderCartBadge();
        showCartToast(productData.name || 'Item');
    }
    window.addToPatronCart = addToPatronCart;

    function showCartToast(name) {
        const t = document.createElement('div');
        t.className = 'patron-cart-toast';
        t.textContent = `✓ ${name} added`;
        document.body.appendChild(t);
        requestAnimationFrame(() => t.classList.add('show'));
        setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2200);
    }

    function openCartModal() {
        const modal = document.getElementById('patron-cart-modal');
        if (!modal) return;
        renderCartModalContents();
        modal.style.display = 'flex';
    }

    function closeCartModal() {
        const modal = document.getElementById('patron-cart-modal');
        if (modal) modal.style.display = 'none';
    }

    function renderCartModalContents() {
        const body = document.getElementById('patron-cart-body');
        if (!body) return;
        if (window.patronCart.length === 0) {
            body.innerHTML = '<p style="text-align:center;color:var(--dust-dark);padding:2rem 0;font-style:italic;">Your cart is empty.</p>';
            document.getElementById('patron-cart-subtotal').textContent = '';
            document.getElementById('patron-cart-confirm-btn').disabled = true;
            return;
        }
        let subtotal = 0;
        body.innerHTML = window.patronCart.map((item, idx) => {
            const lineTotal = item.price * item.quantity;
            subtotal += lineTotal;
            const baseId = (item.id || '').split('__m__')[0];
            const isTBD = item.price === 0 && (baseId.startsWith('tj__') || item._noProductMatch);
            const priceStr = isTBD
                ? `<span style="color:var(--gold,#c8a000);font-style:italic;">Price confirmed at counter</span>`
                : `฿${item.price.toFixed(0)} × ${item.quantity} = <strong>฿${lineTotal.toFixed(0)}</strong>`;
            // Split tea name and brewing method
            const nameParts = item.name ? item.name.split('\n  ↳ ') : [item.name];
            const displayName = nameParts[0] || item.name;
            const displayMethod = item._methodEn || nameParts[1] || '';
            const displayVessels = (item._vesselNames || []).join(' · ');
            // Show modifiers clearly
            const mods = item.selected_modifiers || [];
            const modHtml = mods.length
                ? `<div style="margin-top:3px;display:flex;flex-wrap:wrap;gap:3px;">
                    ${mods.map(m => {
                        const label = typeof m === 'object' ? (m.name || m.option || '') : m;
                        return label ? `<span style="
                            font-size:0.65rem;background:rgba(62,123,138,0.1);
                            color:#7EC8A4;border:1px solid rgba(62,123,138,0.2);
                            border-radius:4px;padding:1px 6px;display:inline-block;">
                            ${label}</span>` : '';
                    }).join('')}
                  </div>` : '';
            return `<div class="patron-cart-item">
                <div class="patron-cart-item-info">
                    <div class="patron-cart-item-name">${displayName}</div>
                    ${(displayMethod || displayVessels) ? `<div style="font-size:0.73rem;color:#7EC8A4;margin-top:2px;font-style:italic;">${displayMethod ? '↳ ' + displayMethod : ''}${displayMethod && displayVessels ? ' · ' : ''}${displayVessels ? '🺺 ' + displayVessels : ''}</div>` : ''}
                    ${modHtml}
                    <div class="patron-cart-item-price" style="margin-top:3px;">${priceStr}</div>
                </div>
                <div class="patron-cart-item-controls">
                    <button class="cart-qty-btn" data-cart-idx="${idx}" data-action="minus"
                        style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.17);font-size:1rem;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#F2EDE4;">−</button>
                    <span style="min-width:22px;text-align:center;font-size:0.9rem;font-weight:600;color:#F2EDE4;">${item.quantity}</span>
                    <button class="cart-qty-btn" data-cart-idx="${idx}" data-action="plus"
                        style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.17);font-size:1rem;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#F2EDE4;">+</button>
                    <button class="cart-remove-btn" data-cart-idx="${idx}"
                        style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(192,57,43,0.18);background:rgba(192,57,43,0.06);font-size:0.75rem;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#c0392b;">✕</button>
                </div>
            </div>`;
        }).join('') + `<div style="border-top:1px solid var(--dust,rgba(28,28,26,0.1));margin-top:0.75rem;padding-top:0.75rem;">
            <label style="font-size:0.68rem;letter-spacing:0.1em;text-transform:uppercase;color:rgba(242,237,228,0.65);display:block;margin-bottom:0.4rem;">Note for staff (optional)</label>
            <textarea id="patron-cart-note" rows="2"
                style="width:100%;border:1px solid var(--pg-border,rgba(28,28,26,0.1));border-radius:8px;
                    padding:0.55rem 0.7rem;font-family:inherit;font-size:0.83rem;
                    resize:none;background:rgba(255,255,255,0.17);color:#F2EDE4;
                    box-sizing:border-box;"
                placeholder="e.g. allergies, preferences..."></textarea>
        </div>`;
        const hasTBD = window.patronCart.some(i => i.price === 0 && (i.id||'').startsWith('tj__'));
        document.getElementById('patron-cart-subtotal').textContent = hasTBD
            ? `Subtotal: ฿${subtotal.toFixed(0)} + tea (priced at counter)`
            : `Subtotal: ฿${subtotal.toFixed(0)}`;
        document.getElementById('patron-cart-confirm-btn').disabled = false;

        // Bind qty controls
        body.querySelectorAll('.cart-qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.dataset.cartIdx);
                if (btn.dataset.action === 'plus') window.patronCart[idx].quantity++;
                else {
                    window.patronCart[idx].quantity--;
                    if (window.patronCart[idx].quantity <= 0) window.patronCart.splice(idx, 1);
                }
                renderCartBadge();
                renderCartModalContents();
            });
        });
        body.querySelectorAll('.cart-remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                window.patronCart.splice(parseInt(btn.dataset.cartIdx), 1);
                renderCartBadge();
                renderCartModalContents();
            });
        });
    }

    // ── PATRON CART HUB ─────────────────────────────────────────────────────
    // Screens: hub | cart | active-orders | order-history

    function openCartModal(screen) {
        const modal = document.getElementById('patron-cart-modal');
        if (!modal) return;
        ensureCartUI();
        _cartShowScreen(screen || 'hub');
        modal.style.display = 'flex';
    }
    window.openCartModal = openCartModal;

    function closeCartModal() {
        const modal = document.getElementById('patron-cart-modal');
        if (modal) modal.style.display = 'none';
    }

    function _cartShowScreen(name) {
        ['hub','cart','active-orders','order-history'].forEach(s => {
            const el = document.getElementById('cart-screen-' + s);
            if (el) el.style.display = s === name ? 'flex' : 'none';
        });
        const titles = { hub:'My Orders', cart:'Cart', 'active-orders':'Active Orders', 'order-history':'Order History' };
        const titleEl = document.getElementById('cart-screen-title');
        if (titleEl) titleEl.textContent = titles[name] || 'My Orders';
        if (name === 'cart')           renderCartModalContents();
        if (name === 'active-orders')  _loadActiveOrders();
        if (name === 'order-history')  _loadOrderHistory();
    }

    function renderCartModalContents() {
        const body = document.getElementById('patron-cart-body');
        if (!body) return;
        const sub = document.getElementById('patron-cart-subtotal');
        const btn = document.getElementById('patron-cart-confirm-btn');
        if (window.patronCart.length === 0) {
            body.innerHTML = '<p style="text-align:center;color:var(--dust-dark);padding:2rem 0;font-style:italic;">Your cart is empty.</p>';
            if (sub) sub.textContent = '';
            if (btn) btn.disabled = true;
            return;
        }
        let subtotal = 0;
        body.innerHTML = window.patronCart.map((item, idx) => {
            const lineTotal = item.price * item.quantity;
            subtotal += lineTotal;
            const baseId = (item.id || '').split('__m__')[0];
            const isTBD = item.price === 0 && (baseId.startsWith('tj__') || item._noProductMatch);
            const priceStr = isTBD
                ? `<span style="color:var(--gold,#c8a000);font-style:italic;">Price confirmed at counter</span>`
                : `฿${item.price.toFixed(0)} × ${item.quantity} = <strong>฿${lineTotal.toFixed(0)}</strong>`;
            const nameParts = item.name ? item.name.split('\n  ↳ ') : [item.name];
            const displayName = nameParts[0] || item.name;
            const displayMethod = item._methodEn || nameParts[1] || '';
            const displayVessels = (item._vesselNames || []).join(' · ');
            const mods = item.selected_modifiers || [];
            const modHtml = mods.length
                ? `<div style="margin-top:3px;display:flex;flex-wrap:wrap;gap:3px;">${mods.map(m => {
                    const label = typeof m === 'object' ? (m.name || m.option || '') : m;
                    return label ? `<span style="font-size:0.65rem;background:rgba(62,123,138,0.1);color:#7EC8A4;border:1px solid rgba(62,123,138,0.2);border-radius:4px;padding:1px 6px;">${label}</span>` : '';
                  }).join('')}</div>` : '';
            return `<div class="patron-cart-item">
                <div class="patron-cart-item-info">
                    <div class="patron-cart-item-name">${displayName}</div>
                    ${(displayMethod || displayVessels) ? `<div style="font-size:0.73rem;color:#7EC8A4;margin-top:2px;font-style:italic;">${displayMethod ? '↳ ' + displayMethod : ''}${displayMethod && displayVessels ? ' · ' : ''}${displayVessels ? '🏺 ' + displayVessels : ''}</div>` : ''}
                    ${modHtml}
                    <div class="patron-cart-item-price" style="margin-top:3px;">${priceStr}</div>
                </div>
                <div class="patron-cart-item-controls">
                    <button class="cart-qty-btn" data-cart-idx="${idx}" data-action="minus"
                        style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.17);font-size:1rem;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#F2EDE4;">−</button>
                    <span style="min-width:22px;text-align:center;font-size:0.9rem;font-weight:600;color:#F2EDE4;">${item.quantity}</span>
                    <button class="cart-qty-btn" data-cart-idx="${idx}" data-action="plus"
                        style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.17);font-size:1rem;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#F2EDE4;">+</button>
                    <button class="cart-remove-btn" data-cart-idx="${idx}"
                        style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(192,57,43,0.18);background:rgba(192,57,43,0.06);font-size:0.75rem;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#c0392b;">✕</button>
                </div>
            </div>`;
        }).join('') + `<div style="border-top:1px solid var(--dust,rgba(28,28,26,0.1));margin-top:0.75rem;padding-top:0.75rem;">
            <label style="font-size:0.68rem;letter-spacing:0.1em;text-transform:uppercase;color:rgba(242,237,228,0.65);display:block;margin-bottom:0.4rem;">Note for staff (optional)</label>
            <textarea id="patron-cart-note" rows="2"
                style="width:100%;border:1px solid var(--pg-border,rgba(28,28,26,0.1));border-radius:8px;
                    padding:0.55rem 0.7rem;font-family:inherit;font-size:0.83rem;
                    resize:none;background:rgba(255,255,255,0.17);color:#F2EDE4;box-sizing:border-box;"
                placeholder="e.g. allergies, preferences..."></textarea>
        </div>`;
        const hasTBD = window.patronCart.some(i => i.price === 0 && (i.id||'').startsWith('tj__'));
        if (sub) sub.textContent = hasTBD ? `Subtotal: ฿${subtotal.toFixed(0)} + tea (priced at counter)` : `Subtotal: ฿${subtotal.toFixed(0)}`;
        if (btn) btn.disabled = false;
        body.querySelectorAll('.cart-qty-btn').forEach(b => {
            b.addEventListener('click', () => {
                const idx = parseInt(b.dataset.cartIdx);
                if (b.dataset.action === 'plus') window.patronCart[idx].quantity++;
                else { window.patronCart[idx].quantity--; if (window.patronCart[idx].quantity <= 0) window.patronCart.splice(idx, 1); }
                renderCartBadge(); renderCartModalContents();
            });
        });
        body.querySelectorAll('.cart-remove-btn').forEach(b => {
            b.addEventListener('click', () => { window.patronCart.splice(parseInt(b.dataset.cartIdx), 1); renderCartBadge(); renderCartModalContents(); });
        });
    }

    async function _loadActiveOrders() {
        const wrap = document.getElementById('active-orders-list');
        if (!wrap) return;
        const memberCode = sessionStorage.getItem('member_code');
        if (!memberCode) { wrap.innerHTML = '<p style="text-align:center;color:rgba(242,237,228,0.45);padding:2rem 0;font-style:italic;">Not logged in.</p>'; return; }
        wrap.innerHTML = '<p style="text-align:center;color:rgba(242,237,228,0.45);padding:2rem 0;">Loading…</p>';
        try {
            const token = await getToken();
            const res = await fetch(`/api/patron/active_orders/${memberCode}`, {
                headers: { 'Content-Type': 'application/json', 'X-Patron-Token': token }
            });
            const orders = await res.json();
            if (!Array.isArray(orders) || orders.length === 0) {
                wrap.innerHTML = '<p style="text-align:center;color:rgba(242,237,228,0.45);padding:2rem 0;font-style:italic;">No active orders right now.</p>';
                return;
            }
            wrap.innerHTML = orders.map(order => {
                const ts = order.timestamp ? new Date(order.timestamp).toLocaleString([], {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : '';
                const total = (order.items||[]).reduce((s,i) => s + (parseFloat(i.price_at_addition||i.price||0) * i.quantity), 0);
                const hasTBD = (order.items||[]).some(i => (parseFloat(i.price_at_addition||i.price||0)) === 0);
                const totalStr = hasTBD ? `฿${total.toFixed(0)} + TBD` : `฿${total.toFixed(0)}`;
                const itemLines = (order.items||[]).map(i =>
                    `<div style="font-size:0.75rem;color:rgba(242,237,228,0.55);padding:2px 0;">${i.quantity}× ${i.name}</div>`
                ).join('');
                return `<div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-left:3px solid var(--sage,#7EC8A4);border-radius:10px;padding:0.85rem 1rem;margin-bottom:0.75rem;">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.4rem;">
                        <div>
                            <div style="font-size:0.82rem;font-weight:600;color:#F2EDE4;">${order.patron_name || 'Your Order'}</div>
                            ${order.order_number ? `<div style="font-size:0.62rem;letter-spacing:0.1em;color:rgba(242,237,228,0.4);margin-top:1px;">#${order.order_number}</div>` : ''}
                        </div>
                        <div style="text-align:right;">
                            <div style="font-size:0.9rem;font-weight:700;color:var(--sage,#7EC8A4);">${totalStr}</div>
                            <div style="font-size:0.6rem;color:rgba(242,237,228,0.3);margin-top:1px;">${ts}</div>
                        </div>
                    </div>
                    <div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:0.4rem;">${itemLines}</div>
                    ${order.note ? `<div style="font-size:0.7rem;color:rgba(242,237,228,0.4);font-style:italic;margin-top:0.4rem;">📝 ${order.note}</div>` : ''}
                    <div style="margin-top:0.55rem;"><span style="font-size:0.6rem;background:rgba(126,200,164,0.15);color:var(--sage,#7EC8A4);border:1px solid rgba(126,200,164,0.25);border-radius:4px;padding:2px 8px;letter-spacing:0.07em;font-weight:600;">PREPARING</span></div>
                </div>`;
            }).join('');
        } catch(e) {
            wrap.innerHTML = `<p style="color:#e07070;text-align:center;padding:1rem 0;">Error: ${e.message}</p>`;
        }
    }

    async function _loadOrderHistory() {
        const wrap = document.getElementById('order-history-list');
        if (!wrap) return;
        const rawHistory = (window.portalData && window.portalData.profile && window.portalData.profile.details)
            ? (window.portalData.profile.details.purchase_history || []) : [];
        const history = rawHistory.filter(h => !h.receipt_id?.startsWith('DIV-') && !h.receipt_id?.startsWith('BON-'));
        if (history.length === 0) {
            wrap.innerHTML = '<p style="text-align:center;color:rgba(242,237,228,0.45);padding:2rem 0;font-style:italic;">No order history yet.</p>';
            return;
        }
        wrap.innerHTML = history.slice().reverse().map(h => {
            const dateObj = new Date(h.date);
            const displayDate = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
            const itemLines = (h.items||[]).map(item => {
                const modLine = item.selected_modifiers && item.selected_modifiers.length
                    ? `<div style="font-size:0.65rem;color:rgba(242,237,228,0.35);margin-top:1px;">+ ${item.selected_modifiers.map(m=>m.name||m).join(', ')}</div>` : '';
                return `<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
                    <div><span style="font-size:0.78rem;color:rgba(242,237,228,0.75);"><strong>${item.quantity}×</strong> ${item.name}</span>${modLine}</div>
                    <span style="font-size:0.75rem;color:rgba(242,237,228,0.5);white-space:nowrap;margin-left:0.5rem;">฿${(parseFloat(item.price_at_addition||item.price||0)*item.quantity).toFixed(0)}</span>
                </div>`;
            }).join('');
            return `<div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:10px;padding:0.85rem 1rem;margin-bottom:0.7rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;margin-bottom:0.4rem;"
                    onclick="const d=this.nextElementSibling;d.style.display=d.style.display==='none'?'block':'none';">
                    <div>
                        <div style="font-size:0.75rem;color:rgba(242,237,228,0.55);">${displayDate}</div>
                        <div style="font-size:0.62rem;color:rgba(242,237,228,0.3);margin-top:1px;">#${h.receipt_id ? h.receipt_id.slice(-6) : 'N/A'}</div>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:0.88rem;font-weight:600;color:#F2EDE4;">฿${parseFloat(h.total||0).toFixed(0)}</div>
                        <div style="font-size:0.6rem;color:rgba(242,237,228,0.3);">tap to expand ↓</div>
                    </div>
                </div>
                <div style="display:none;">${itemLines}</div>
            </div>`;
        }).join('');
    }

    // Build and inject cart FAB + modal into DOM (once)
    function ensureCartUI() {
        const modal = document.getElementById('patron-cart-modal');
        if (!modal || modal.dataset.ready) return;
        modal.dataset.ready = '1';

        const style = document.createElement('style');
        style.textContent = `
            .cart-badge { position:absolute;top:-6px;right:-6px;background:var(--sage,#7EC8A4);color:var(--void,#090E0B);border-radius:50%;min-width:16px;height:16px;font-size:0.55rem;font-weight:700;display:none;align-items:center;justify-content:center;font-family:'DM Sans',sans-serif;border:1.5px solid rgba(11,21,16,0.9);pointer-events:none; }
            .patron-cart-sheet { background:rgba(14,24,18,0.97);width:100%;max-width:460px;border-radius:14px;padding:1.4rem 1.5rem 1.5rem;max-height:88vh;overflow-y:auto;box-shadow:0 24px 64px rgba(0,0,0,0.22);display:flex;flex-direction:column; }
            .cart-sheet-top { display:flex;align-items:center;justify-content:space-between;margin-bottom:1.2rem;flex-shrink:0; }
            .cart-sheet-top h3 { font-family:'Cormorant Garamond',serif;font-weight:300;font-size:1.5rem;margin:0;color:#F2EDE4; }
            .patron-cart-close-x { background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:rgba(242,237,228,0.65);transition:all 0.16s;flex-shrink:0; }
            .patron-cart-close-x:hover { background:rgba(255,255,255,0.14);color:#F2EDE4; }
            .cart-screen { display:flex;flex-direction:column; }
            .cart-hub-btn { display:flex;align-items:center;gap:1rem;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:1rem 1.2rem;cursor:pointer;transition:background 0.18s,border-color 0.18s;text-align:left;width:100%;margin-bottom:0.75rem;font-family:inherit;color:#F2EDE4; }
            .cart-hub-btn:hover { background:rgba(255,255,255,0.09);border-color:rgba(255,255,255,0.18); }
            .cart-hub-icon { font-size:1.5rem;flex-shrink:0; }
            .cart-hub-label { font-size:0.9rem;font-weight:500;color:#F2EDE4; }
            .cart-hub-sub { font-size:0.72rem;color:rgba(242,237,228,0.45);margin-top:2px; }
            .cart-back-btn { background:none;border:none;color:rgba(242,237,228,0.45);cursor:pointer;font-family:inherit;font-size:0.75rem;letter-spacing:0.06em;padding:0 0 0.9rem;display:flex;align-items:center;gap:4px;transition:color 0.16s; }
            .cart-back-btn:hover { color:#F2EDE4; }
            .orders-scroll { overflow-y:auto;max-height:58vh; }
            .patron-cart-item { display:flex;justify-content:space-between;align-items:flex-start;padding:0.7rem 0;border-bottom:1px solid rgba(255,255,255,0.07);gap:0.75rem; }
            .patron-cart-item-info { flex:1;min-width:0; }
            .patron-cart-item-name { font-size:0.88rem;font-weight:500;color:#F2EDE4; }
            .patron-cart-item-price { font-size:0.78rem;color:rgba(242,237,228,0.6);margin-top:3px; }
            .patron-cart-item-controls { display:flex;align-items:center;gap:6px;flex-shrink:0; }
            #patron-cart-subtotal { font-size:0.82rem;color:rgba(242,237,228,0.65);text-align:right;margin:0.6rem 0 0.3rem; }
            .patron-cart-actions { margin-top:0.75rem; }
            #patron-cart-confirm-btn { width:100%;padding:0.85rem;border:none;border-radius:10px;background:rgba(126,200,164,0.18);color:#7EC8A4;font-family:inherit;font-size:0.78rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:background 0.18s; }
            #patron-cart-confirm-btn:hover { background:rgba(126,200,164,0.28); }
            #patron-cart-confirm-btn:disabled { opacity:0.4;cursor:not-allowed; }
        `;
        document.head.appendChild(style);

        const fab = document.getElementById('patron-cart-fab');
        if (fab) fab.addEventListener('click', () => openCartModal('hub'));

        modal.innerHTML = `
            <div class="patron-cart-sheet">
                <div class="cart-sheet-top">
                    <h3 id="cart-screen-title">My Orders</h3>
                    <button class="patron-cart-close-x" id="patron-cart-close-btn" aria-label="Close">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
                    </button>
                </div>
                <div id="cart-screen-hub" class="cart-screen">
                    <button class="cart-hub-btn" id="hub-go-cart"><span class="cart-hub-icon">🛒</span><div style="flex:1;"><div class="cart-hub-label">Cart</div><div class="cart-hub-sub">Review and confirm your current order</div></div><span style="color:rgba(242,237,228,0.25);">›</span></button>
                    <button class="cart-hub-btn" id="hub-go-active"><span class="cart-hub-icon">⏳</span><div style="flex:1;"><div class="cart-hub-label">Active Orders</div><div class="cart-hub-sub">Orders being prepared by staff</div></div><span style="color:rgba(242,237,228,0.25);">›</span></button>
                    <button class="cart-hub-btn" id="hub-go-history"><span class="cart-hub-icon">📜</span><div style="flex:1;"><div class="cart-hub-label">Order History</div><div class="cart-hub-sub">Your completed and paid orders</div></div><span style="color:rgba(242,237,228,0.25);">›</span></button>
                </div>
                <div id="cart-screen-cart" class="cart-screen" style="display:none;">
                    <button class="cart-back-btn" id="cart-back-btn">← Back</button>
                    <div id="patron-cart-body" class="orders-scroll"></div>
                    <p id="patron-cart-subtotal"></p>
                    <div class="patron-cart-actions"><button id="patron-cart-confirm-btn">Confirm Order →</button></div>
                </div>
                <div id="cart-screen-active-orders" class="cart-screen" style="display:none;">
                    <button class="cart-back-btn" id="active-orders-back-btn">← Back</button>
                    <div id="active-orders-list" class="orders-scroll"></div>
                </div>
                <div id="cart-screen-order-history" class="cart-screen" style="display:none;">
                    <button class="cart-back-btn" id="order-history-back-btn">← Back</button>
                    <div id="order-history-list" class="orders-scroll"></div>
                </div>
            </div>`;

        modal.addEventListener('click', e => { if (e.target === modal) closeCartModal(); });
        document.getElementById('patron-cart-close-btn').addEventListener('click', closeCartModal);
        document.getElementById('hub-go-cart').addEventListener('click',    () => _cartShowScreen('cart'));
        document.getElementById('hub-go-active').addEventListener('click',  () => _cartShowScreen('active-orders'));
        document.getElementById('hub-go-history').addEventListener('click', () => _cartShowScreen('order-history'));
        ['cart-back-btn','active-orders-back-btn','order-history-back-btn'].forEach(id =>
            document.getElementById(id).addEventListener('click', () => _cartShowScreen('hub'))
        );

        document.getElementById('patron-cart-confirm-btn').addEventListener('click', async () => {
            const memberCode = sessionStorage.getItem('member_code');
            if (!memberCode) return;
            const noteEl = document.getElementById('patron-cart-note');
            const note = noteEl ? noteEl.value.trim() : '';
            const btn = document.getElementById('patron-cart-confirm-btn');
            btn.disabled = true; btn.textContent = 'Sending...';
            try {
                const token = await getToken();
                const res = await fetch('/api/patron/submit_order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'X-Patron-Token': token },
                    body: JSON.stringify({ member_code: memberCode, items: window.patronCart, note })
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    window.patronCart = [];
                    renderCartBadge();
                    closeCartModal();
                    const overlay = document.createElement('div');
                    overlay.style.cssText = 'position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;';
                    overlay.innerHTML = `<div style="background:rgba(14,24,18,0.97);border-radius:14px;padding:2rem 2.5rem;max-width:340px;text-align:center;font-family:'DM Sans',sans-serif;border:1px solid rgba(255,255,255,0.08);">
                        <div style="font-size:2rem;margin-bottom:0.5rem;">✅</div>
                        <div style="font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:300;margin-bottom:0.5rem;color:#F2EDE4;">Order Received</div>
                        <p style="font-size:0.82rem;color:rgba(242,237,228,0.6);line-height:1.6;margin-bottom:1.25rem;">฿${data.subtotal ? data.subtotal.toFixed(0) : '—'} · ${data.item_count} item(s)<br>Our staff will prepare your order.</p>
                        <button id="view-active-orders-btn" style="width:100%;padding:0.75rem;background:rgba(126,200,164,0.18);color:#7EC8A4;border:1px solid rgba(126,200,164,0.28);border-radius:8px;font-family:inherit;font-size:0.8rem;cursor:pointer;letter-spacing:0.08em;">View Active Orders →</button>
                    </div>`;
                    document.body.appendChild(overlay);
                    overlay.addEventListener('click', e => { if (e.target === overlay) { overlay.remove(); openCartModal('active-orders'); } });
                    document.getElementById('view-active-orders-btn').addEventListener('click', () => { overlay.remove(); openCartModal('active-orders'); });
                    setTimeout(() => { if (overlay.parentNode) { overlay.remove(); openCartModal('active-orders'); } }, 6000);
                } else {
                    alert('Could not submit order: ' + (data.description || 'Unknown error'));
                }
            } catch (err) {
                alert('Connection error: ' + err.message);
            } finally {
                btn.disabled = false; btn.textContent = 'Confirm Order →';
            }
        });
    }
    // Initialise cart UI immediately
    ensureCartUI();
    // ── END PATRON CART ───────────────────────────────────────────────────────

    // ── PATRON NOTIFICATION SYSTEM ────────────────────────────────────────────
    let _patronSSE        = null;
    let _patronNotifPolling = null;

    // ── Per-type config: icon, colour, nav target, label ─────────────────────
    const _PN_TYPES = {
        admin_message:       { icon: '💬', color: '#52b788', label: 'Message from staff',   nav: 'messages',   navLabel: 'Open Messages'   },
        order_confirmed:     { icon: '🧾', color: '#f4a261', label: 'Order received',       nav: 'messages',   navLabel: 'View in Messages' },
        redemption_pending:  { icon: '🎁', color: '#e9c46a', label: 'Redemption pending',   nav: 'rewards',    navLabel: 'View Rewards'     },
        redemption_fulfilled:{ icon: '✅', color: '#2d9d78', label: 'Redemption fulfilled', nav: 'rewards',    navLabel: 'View Rewards'     },
        account_approved:    { icon: '🎉', color: '#4a9eff', label: 'Account approved',     nav: 'membership', navLabel: 'View Membership'  },
        referral_bonus:      { icon: '🌟', color: '#c8a000', label: 'Referral bonus',       nav: 'membership', navLabel: 'View Membership'  },
        new_proposal:        { icon: '🗳️', color: '#b07cff', label: 'New Vibe Check proposal', nav: 'governance', navLabel: 'Cast Your Vote'  },
    };

    // ── Chime (Web Audio API, no file needed) ─────────────────────────────────
    function _playPatronSound(type) {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const chords = {
                admin_message:        [523, 659],
                order_confirmed:      [392, 523, 659],
                redemption_pending:   [659, 784],
                redemption_fulfilled: [523, 659, 784, 1047],
                account_approved:     [523, 659, 784, 1047],
                referral_bonus:       [659, 784, 1047],
                new_proposal:         [440, 587, 698, 880],
            };
            const freqs = chords[type] || [523, 659];
            freqs.forEach((freq, i) => {
                const osc = ctx.createOscillator(), g = ctx.createGain();
                osc.connect(g); g.connect(ctx.destination);
                osc.frequency.value = freq; osc.type = 'sine';
                const t = ctx.currentTime + 0.05 + i * 0.13;
                g.gain.setValueAtTime(0, t);
                g.gain.linearRampToValueAtTime(0.14, t + 0.01);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
                osc.start(t); osc.stop(t + 0.32);
            });
        } catch(e) {}
    }

    // ── Bell injection ────────────────────────────────────────────────────────
    function _injectPatronBell() {
        if (document.getElementById('patron-notif-bell')) return;

        const style = document.createElement('style');
        style.textContent = `
            /* Bell button — lives inside #portal-nav as flex item */
            #patron-notif-bell {
                flex-shrink: 0;
                width: 36px; height: 36px; border-radius: 50%; cursor: pointer;
                background: var(--neu-bg, #f0ebe0);
                box-shadow: 3px 3px 6px rgba(0,0,0,0.08), -2px -2px 5px rgba(255,255,255,0.7);
                display: flex; align-items: center; justify-content: center;
                transition: transform 0.15s, box-shadow 0.15s;
                position: relative;
                align-self: center;
                margin-left: 2px;
                user-select: none;
            }
            #patron-notif-bell:hover {
                transform: scale(1.08);
                box-shadow: 4px 4px 9px rgba(0,0,0,0.11), -2px -2px 6px rgba(255,255,255,0.75);
            }
            #patron-notif-bell svg { display: block; pointer-events: none; }
            /* Badge */
            #patron-notif-count {
                position: absolute; top: -4px; right: -4px;
                background: #e63946; color: #fff;
                font-size: 0.58rem; font-weight: 700; line-height: 1;
                border-radius: 999px; min-width: 16px; height: 16px;
                display: none; align-items: center; justify-content: center; padding: 0 3px;
                border: 2px solid var(--neu-bg, #f0ebe0);
                font-family: 'DM Sans', sans-serif;
                pointer-events: none;
            }
            #patron-notif-count.visible { display: flex; }
            /* Dropdown panel — anchored below nav */
            #patron-notif-dropdown {
                position: fixed; top: 64px; right: 12px; z-index: 9998;
                width: min(360px, calc(100vw - 24px));
                background: rgba(252,248,241,0.98);
                border: 1px solid rgba(180,150,100,0.2);
                border-radius: 16px;
                box-shadow: 0 12px 40px rgba(0,0,0,0.13), 0 2px 8px rgba(0,0,0,0.06);
                backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
                display: none; flex-direction: column;
                font-family: 'Cormorant Garamond', Georgia, serif;
                overflow: hidden;
                transform-origin: top right;
            }
            #patron-notif-dropdown.open {
                display: flex;
                animation: pn-dropdown-in 0.18s ease forwards;
            }
            @keyframes pn-dropdown-in {
                from { opacity: 0; transform: scale(0.95) translateY(-6px); }
                to   { opacity: 1; transform: scale(1)    translateY(0); }
            }
            /* Header */
            .pn-header {
                padding: 12px 16px 10px;
                border-bottom: 1px solid rgba(180,150,100,0.12);
                display: flex; justify-content: space-between; align-items: center;
                background: rgba(180,150,100,0.05);
            }
            .pn-header-title {
                font-family: 'DM Sans', sans-serif;
                font-size: 0.72rem; letter-spacing: 0.12em; text-transform: uppercase;
                color: #7a6a4a; font-weight: 500;
                display: flex; align-items: center; gap: 6px;
            }
            .pn-header-title .pn-live-dot {
                width: 7px; height: 7px; border-radius: 50%; background: #2d9d78;
                box-shadow: 0 0 0 0 rgba(45,157,120,0.4);
                animation: pn-pulse 2s infinite;
            }
            @keyframes pn-pulse {
                0%   { box-shadow: 0 0 0 0   rgba(45,157,120,0.4); }
                70%  { box-shadow: 0 0 0 6px rgba(45,157,120,0);   }
                100% { box-shadow: 0 0 0 0   rgba(45,157,120,0);   }
            }
            .pn-header-actions { display: flex; gap: 4px; }
            .pn-header-actions button {
                background: none; border: none;
                font-size: 0.68rem; color: #a09a8e; cursor: pointer;
                font-family: 'DM Sans', sans-serif; padding: 3px 8px;
                border-radius: 6px; transition: background 0.12s, color 0.12s;
            }
            .pn-header-actions button:hover { background: rgba(180,150,100,0.12); color: #5a4a32; }
            /* List */
            .pn-list { max-height: 380px; overflow-y: auto; }
            .pn-list::-webkit-scrollbar { width: 4px; }
            .pn-list::-webkit-scrollbar-track { background: transparent; }
            .pn-list::-webkit-scrollbar-thumb { background: rgba(180,150,100,0.25); border-radius: 2px; }
            /* Items */
            .pn-item {
                padding: 11px 14px 10px;
                border-bottom: 1px solid rgba(180,150,100,0.08);
                display: flex; gap: 10px; align-items: flex-start;
                border-left: 3px solid transparent;
                transition: background 0.12s;
                position: relative;
            }
            .pn-item:last-child { border-bottom: none; }
            .pn-item[data-nav]:hover { cursor: pointer; background: rgba(180,150,100,0.06); }
            /* Type-specific left border colours */
            .pn-item.nt-admin_message        { border-left-color: #52b788; }
            .pn-item.nt-order_confirmed      { border-left-color: #f4a261; }
            .pn-item.nt-redemption_pending   { border-left-color: #e9c46a; }
            .pn-item.nt-redemption_fulfilled { border-left-color: #2d9d78; }
            .pn-item.nt-account_approved     { border-left-color: #4a9eff; }
            .pn-item.nt-referral_bonus       { border-left-color: #c8a000; }
            /* Icon bubble */
            .pn-icon-bubble {
                width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
                display: flex; align-items: center; justify-content: center;
                font-size: 0.95rem; background: rgba(180,150,100,0.1);
                margin-top: 1px;
            }
            /* Content */
            .pn-item-content { flex: 1; min-width: 0; }
            .pn-item-label {
                font-family: 'DM Sans', sans-serif;
                font-size: 0.67rem; letter-spacing: 0.07em; text-transform: uppercase;
                color: #a09a8e; margin-bottom: 3px;
            }
            .pn-item-msg {
                font-size: 0.84rem; line-height: 1.45; color: #2c2416;
                word-break: break-word;
            }
            .pn-item-footer {
                display: flex; justify-content: space-between; align-items: center;
                margin-top: 5px;
            }
            .pn-item-time {
                font-family: 'DM Sans', sans-serif;
                font-size: 0.65rem; color: #b0a898;
            }
            .pn-nav-chip {
                font-family: 'DM Sans', sans-serif;
                font-size: 0.62rem; color: #7a6a4a;
                background: rgba(180,150,100,0.12);
                border: 1px solid rgba(180,150,100,0.2);
                border-radius: 10px; padding: 2px 8px; white-space: nowrap;
                pointer-events: none;
            }
            /* Dismiss */
            .pn-dismiss {
                background: none; border: none; color: #ccc;
                cursor: pointer; font-size: 1rem; padding: 0 2px;
                flex-shrink: 0; line-height: 1; margin-top: 2px;
                transition: color 0.12s;
            }
            .pn-dismiss:hover { color: #888; }
            /* Empty state */
            .pn-empty {
                padding: 28px 16px; text-align: center;
                color: #a09a8e; font-style: italic;
                font-size: 0.84rem; line-height: 1.6;
            }
            .pn-empty-icon { font-size: 1.5rem; display: block; margin-bottom: 6px; opacity: 0.5; }
            /* Bell shake animation */
            @keyframes pn-bell-shake {
                0%,100% { transform: rotate(0);     }
                15%     { transform: rotate(-18deg); }
                30%     { transform: rotate(16deg);  }
                45%     { transform: rotate(-12deg); }
                60%     { transform: rotate(10deg);  }
                75%     { transform: rotate(-6deg);  }
                90%     { transform: rotate(4deg);   }
            }
            #patron-notif-bell.pn-shake { animation: pn-bell-shake 0.55s ease; }
        `;
        document.head.appendChild(style);

        // Bell element
        const bell = document.createElement('div');
        bell.id = 'patron-notif-bell';
        bell.setAttribute('role', 'button');
        bell.setAttribute('aria-label', 'Notifications');
        bell.style.position = 'relative';
        bell.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24"
                 fill="none" stroke="#5a4a32" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span id="patron-notif-count" class="pn-count" aria-live="polite"></span>`;
        // Insert bell into topbar-right (new dashboard layout) or fallback
        const _topbarRight = document.querySelector('.pd-topbar-right');
        if (_topbarRight) {
            _topbarRight.appendChild(bell);
        } else {
            // Fallback if nav not yet in DOM
            bell.style.cssText = 'position:fixed;top:14px;right:14px;z-index:9999;';
            document.body.appendChild(bell);
        }

        // Dropdown panel — appended to body so it overlays everything
        const dropdown = document.createElement('div');
        dropdown.id = 'patron-notif-dropdown';
        dropdown.setAttribute('role', 'dialog');
        dropdown.setAttribute('aria-label', 'Notifications panel');
        dropdown.innerHTML = `
            <div class="pn-header">
                <div class="pn-header-title">
                    <span class="pn-live-dot"></span>
                    Notifications
                </div>
                <div class="pn-header-actions">
                    <button id="pn-mark-all-read" title="Mark all read">Mark read</button>
                    <button id="pn-clear-all"     title="Dismiss all">Clear all</button>
                </div>
            </div>
            <div class="pn-list" id="pn-list" role="list"></div>`;
        document.body.appendChild(dropdown);

        // ── Event wiring ─────────────────────────────────────────────────────

        // Toggle open/close — position dropdown below the bell
        bell.addEventListener('click', e => {
            e.stopPropagation();
            const isOpen = dropdown.classList.contains('open');
            dropdown.classList.toggle('open');
            if (!isOpen) {
                // Position dropdown below and right-aligned to the bell
                const rect = bell.getBoundingClientRect();
                const dropW = Math.min(360, window.innerWidth - 24);
                let left = rect.right - dropW;
                if (left < 12) left = 12;
                dropdown.style.top  = (rect.bottom + 8) + 'px';
                dropdown.style.left = left + 'px';
                dropdown.style.right = 'auto';
                _fetchPatronNotifs();
            }
        });
        document.addEventListener('click', e => {
            if (!bell.contains(e.target) && !dropdown.contains(e.target))
                dropdown.classList.remove('open');
        });
        // Keyboard
        bell.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bell.click(); }
        });

        // Clear all
        document.getElementById('pn-clear-all').addEventListener('click', async () => {
            const tok = await getToken();
            await fetch(`/api/patron/notifications/clear?member_code=${encodeURIComponent(memberCode)}`,
                { method: 'DELETE', headers: { 'X-Patron-Token': tok } });
            _renderPatronNotifs([]);
            dropdown.classList.remove('open');
        });

        // Mark all read (visual only — just clears badge, doesn't dismiss)
        document.getElementById('pn-mark-all-read').addEventListener('click', () => {
            const el = document.getElementById('patron-notif-count');
            if (el) { el.textContent = ''; el.classList.remove('visible'); }
        });

        // Click on list: dismiss or navigate
        dropdown.addEventListener('click', async e => {
            // Dismiss button
            if (e.target.matches('.pn-dismiss')) {
                e.stopPropagation();
                const id  = e.target.dataset.id;
                const tok = await getToken();
                await fetch(`/api/patron/notifications/dismiss/${id}?member_code=${encodeURIComponent(memberCode)}`,
                    { method: 'DELETE', headers: { 'X-Patron-Token': tok } });
                const item = document.querySelector(`.pn-item[data-id="${id}"]`);
                if (item) { item.style.opacity = '0'; item.style.transition = 'opacity 0.18s'; setTimeout(() => item.remove(), 180); }
                setTimeout(_syncPatronBadge, 200);
                return;
            }
            // Item body click → navigate
            const item = e.target.closest('.pn-item[data-nav]');
            if (item) {
                const target = item.dataset.nav;
                dropdown.classList.remove('open');
                const navBtn = document.querySelector(`.pd-nav-btn[data-view="${target}"]`);
                if (navBtn) { if (!navBtn.classList.contains('active')) navBtn.click(); }
            }
        });
    }

    // ── Badge sync ────────────────────────────────────────────────────────────
    function _syncPatronBadge() {
        const count = document.querySelectorAll('#pn-list .pn-item').length;
        const el    = document.getElementById('patron-notif-count');
        if (el) { el.textContent = count || ''; el.classList.toggle('visible', count > 0); }
    }

    // ── Render ────────────────────────────────────────────────────────────────
    function _renderPatronNotifs(notifs) {
        const list = document.getElementById('pn-list');
        if (!list) return;

        if (!notifs.length) {
            list.innerHTML = `<div class="pn-empty">
                <span class="pn-empty-icon">🔔</span>
                You're all caught up.<br>No new notifications.
            </div>`;
            _syncPatronBadge();
            return;
        }

        const sorted = [...notifs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        list.innerHTML = sorted.map(n => {
            const cfg     = _PN_TYPES[n.type] || { icon: '🔔', color: '#a09a8e', label: n.type, nav: '', navLabel: '' };
            const ts      = n.timestamp
                ? new Date(n.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                : '';
            const hasNav  = !!cfg.nav;
            return `<div class="pn-item nt-${n.type}"
                         data-id="${n.id}"
                         ${hasNav ? `data-nav="${cfg.nav}" role="button" tabindex="0" title="Go to ${cfg.navLabel}"` : ''}
                         style="border-left-color:${cfg.color};">
                <div class="pn-icon-bubble" style="background:${cfg.color}1a;">
                    ${cfg.icon}
                </div>
                <div class="pn-item-content">
                    <div class="pn-item-label">${cfg.label}</div>
                    <div class="pn-item-msg">${n.message}</div>
                    <div class="pn-item-footer">
                        <span class="pn-item-time">${ts}</span>
                        ${hasNav ? `<span class="pn-nav-chip">${cfg.navLabel} →</span>` : ''}
                    </div>
                </div>
                <button class="pn-dismiss" data-id="${n.id}" title="Dismiss" aria-label="Dismiss notification">&times;</button>
            </div>`;
        }).join('');
        _syncPatronBadge();
    }

    // ── Fetch ─────────────────────────────────────────────────────────────────
    async function _fetchPatronNotifs() {
        try {
            const tok = await getToken();
            const r = await fetch(
                `/api/patron/notifications?member_code=${encodeURIComponent(memberCode)}`,
                { headers: { 'X-Patron-Token': tok } }
            );
            if (r.ok) _renderPatronNotifs(await r.json());
        } catch(e) {}
    }

    // ── SSE stream ────────────────────────────────────────────────────────────
    function _startPatronSSE() {
        if (_patronSSE) _patronSSE.close();
        getToken().then(tok => {
            const url = `/api/patron/stream?patron_token=${encodeURIComponent(tok)}&member_code=${encodeURIComponent(memberCode)}`;
            _patronSSE = new EventSource(url);

            _patronSSE.onmessage = e => {
                try {
                    const msg = JSON.parse(e.data);
                    if (msg.type === 'heartbeat') return;

                    if (msg.type === 'notification') {
                        const nType = msg.notification?.type || 'admin_message';
                        _playPatronSound(nType);
                        // Shake bell
                        const bell = document.getElementById('patron-notif-bell');
                        if (bell) {
                            bell.classList.remove('pn-shake');
                            void bell.offsetWidth; // reflow to restart animation
                            bell.classList.add('pn-shake');
                            setTimeout(() => bell.classList.remove('pn-shake'), 600);
                        }
                        _fetchPatronNotifs();
                    }

                    if (msg.type === 'init') {
                        const el = document.getElementById('patron-notif-count');
                        if (el) { el.textContent = msg.count || ''; el.classList.toggle('visible', (msg.count || 0) > 0); }
                    }
                } catch(err) {}
            };

            _patronSSE.onerror = () => {
                _patronSSE.close(); _patronSSE = null;
                if (!_patronNotifPolling)
                    _patronNotifPolling = setInterval(_fetchPatronNotifs, 30000);
                setTimeout(_startPatronSSE, 8000);
            };

            _patronSSE.onopen = () => {
                if (_patronNotifPolling) { clearInterval(_patronNotifPolling); _patronNotifPolling = null; }
            };
        });
    }

    // ── One-time Vibe Check proposal popup ───────────────────────────────────
    async function _checkNewProposalPopup(memberCode) {
        try {
            const tok = await getToken();
            const res = await fetch('/api/proposals', { headers: { 'X-Patron-Token': tok } });
            if (!res.ok) return;
            const props = await res.json();
            const propList = Object.values(props).filter(p => p.status === 'active');
            if (!propList.length) return;

            // Find proposals the patron hasn't voted on + hasn't seen popup for this session
            const patronKey = window.portalData?.profile?.patron_key;
            const seenKey   = `hn_seen_proposals_${memberCode}`;
            const seen      = JSON.parse(sessionStorage.getItem(seenKey) || '[]');

            const unseen = propList.filter(p => {
                const alreadyVoted  = patronKey && p.votes && p.votes[patronKey];
                const alreadyShown  = seen.includes(p.id);
                return !alreadyVoted && !alreadyShown;
            });

            if (!unseen.length) return;
            // Show popup for the MOST RECENT unseen proposal
            unseen.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            const prop = unseen[0];

            // Mark as seen for this session
            seen.push(prop.id);
            sessionStorage.setItem(seenKey, JSON.stringify(seen));

            // Build popup
            const overlay = document.createElement('div');
            overlay.id = 'hn-proposal-popup';
            overlay.style.cssText = `
                position:fixed;inset:0;z-index:9999;
                background:rgba(10,10,16,0.72);
                backdrop-filter:blur(6px);
                display:flex;align-items:center;justify-content:center;
                padding:1rem;
                animation:hn-pop-fade-in 0.35s cubic-bezier(0.16,1,0.3,1);
            `;

            const card = document.createElement('div');
            card.style.cssText = `
                background:rgba(14,24,18,0.97);
                border-radius:20px;
                padding:2rem 1.75rem 1.5rem;
                max-width:380px;width:100%;
                position:relative;
                box-shadow:0 24px 64px rgba(0,0,0,0.35);
                font-family:'DM Sans',system-ui,sans-serif;
                animation:hn-pop-slide-up 0.4s cubic-bezier(0.16,1,0.3,1);
            `;

            const optionsHtml = (prop.options || []).map((opt, idx) => `
                <button class="hn-vote-option-btn"
                    data-prop-id="${prop.id}" data-opt-idx="${idx}"
                    style="
                        width:100%;text-align:left;padding:0.7rem 1rem;
                        margin-bottom:0.5rem;
                        background:rgba(255,255,255,0.17);
                        border:1.5px solid var(--pg-border,rgba(28,28,26,0.1));
                        border-radius:10px;
                        font-family:inherit;font-size:0.85rem;color:#F2EDE4;
                        cursor:pointer;transition:all 0.15s;
                    ">
                    ${opt}
                </button>`).join('');

            card.innerHTML = `
                <button id="hn-proposal-popup-close"
                    style="position:absolute;top:12px;left:12px;
                        width:28px;height:28px;border-radius:50%;
                        background:rgba(0,0,0,0.07);border:none;
                        font-size:1rem;color:#F2EDE4;
                        cursor:pointer;display:flex;align-items:center;justify-content:center;
                        transition:background 0.15s;">&times;</button>

                <div style="text-align:center;margin-bottom:1.25rem;margin-top:0.25rem;">
                    <div style="font-size:2rem;margin-bottom:0.5rem;">🗳️</div>
                    <div style="font-size:0.62rem;font-weight:700;letter-spacing:0.18em;
                        text-transform:uppercase;color:rgba(242,237,228,0.65);margin-bottom:0.35rem;">
                        New Vibe Check · 共识
                    </div>
                    <div style="font-family:'Cormorant Garamond',serif;font-size:1.45rem;
                        font-weight:300;color:#F2EDE4;line-height:1.3;
                        margin-bottom:0.4rem;">
                        ${prop.title}
                    </div>
                    ${prop.description ? `<p style="font-size:0.78rem;color:rgba(242,237,228,0.65);
                        line-height:1.6;margin:0;">${prop.description}</p>` : ''}
                </div>

                <div style="margin-bottom:0.75rem;">${optionsHtml}</div>

                <p id="hn-vote-status" style="min-height:1.2rem;font-size:0.75rem;
                    text-align:center;color:rgba(242,237,228,0.65);margin:0 0 0.5rem;"></p>

                <button id="hn-proposal-see-more"
                    style="width:100%;padding:0.6rem;background:transparent;border:none;
                        font-family:inherit;font-size:0.72rem;letter-spacing:0.1em;
                        text-transform:uppercase;color:rgba(242,237,228,0.65);cursor:pointer;
                        text-decoration:underline;text-underline-offset:3px;">
                    See all proposals →
                </button>`;

            overlay.appendChild(card);

            // Inject animation keyframes once
            if (!document.getElementById('hn-popup-style')) {
                const styleEl = document.createElement('style');
                styleEl.id = 'hn-popup-style';
                styleEl.textContent = `
                    @keyframes hn-pop-fade-in  { from { opacity:0; } to { opacity:1; } }
                    @keyframes hn-pop-slide-up { from { transform:translateY(20px);opacity:0; } to { transform:translateY(0);opacity:1; } }
                    .hn-vote-option-btn:hover  { background:#7EC8A4 !important; color:#fff !important; border-color:transparent !important; }
                    .hn-vote-option-btn:active { transform:scale(0.98); }
                    #hn-proposal-popup-close:hover { background:rgba(0,0,0,0.12) !important; }
                `;
                document.head.appendChild(styleEl);
            }

            document.body.appendChild(overlay);

            const closePopup = () => {
                overlay.style.opacity = '0';
                overlay.style.transition = 'opacity 0.22s';
                setTimeout(() => overlay.remove(), 220);
            };

            card.querySelector('#hn-proposal-popup-close').addEventListener('click', closePopup);
            overlay.addEventListener('click', e => { if (e.target === overlay) closePopup(); });

            card.querySelector('#hn-proposal-see-more').addEventListener('click', () => {
                closePopup();
                if (window._navigateToView) window._navigateToView('governance');
            });

            card.addEventListener('click', async e => {
                const btn = e.target.closest('.hn-vote-option-btn');
                if (!btn) return;
                const propId = btn.dataset.propId;
                const optIdx = parseInt(btn.dataset.optIdx);
                const status = card.querySelector('#hn-vote-status');

                // Disable all option buttons
                card.querySelectorAll('.hn-vote-option-btn').forEach(b => {
                    b.disabled = true;
                    b.style.opacity = '0.5';
                });
                btn.style.opacity = '1';
                btn.style.background = '#7EC8A4';
                btn.style.color = '#fff';
                btn.style.borderColor = 'transparent';
                status.textContent = 'Casting influence…';

                try {
                    const tok = await getToken();
                    const vRes = await fetch('/api/proposals/vote', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'X-Patron-Token': tok },
                        body: JSON.stringify({
                            member_code: memberCode,
                            prop_id:     propId,
                            option_idx:  optIdx
                        })
                    });
                    if (vRes.ok) {
                        const vData = await vRes.json();
                        btn.textContent += ' ✓';
                        status.textContent = `✓ Vote recorded — ${vData.weight || 1} influence cast`;
                        status.style.color = '#7EC8A4';
                        setTimeout(closePopup, 1800);
                    } else {
                        const errData = await vRes.json().catch(() => ({}));
                        status.textContent = errData.description || 'Already voted or error.';
                        status.style.color = '#c0392b';
                        card.querySelectorAll('.hn-vote-option-btn').forEach(b => {
                            b.disabled = false; b.style.opacity = '1';
                        });
                        btn.style.background = '';
                        btn.style.color = '';
                    }
                } catch(err) {
                    status.textContent = 'Connection error — try again.';
                    status.style.color = '#c0392b';
                }
            });
        } catch(e) {
            console.warn('Proposal popup error:', e);
        }
    }

    // ── Bootstrap ─────────────────────────────────────────────────────────────
    _injectPatronBell();
    _fetchPatronNotifs();
    _startPatronSSE();
    // ── END PATRON NOTIFICATION SYSTEM ────────────────────────────────────────
        
        // Initial Fetch — get token first, then load all portal data
        const _initToken = await getToken();
        const _authHdr = { 'X-Patron-Token': _initToken };
        Promise.all([
            fetch(`/api/patron/profile/${memberCode}`, { headers: _authHdr }),
            fetch(`/api/promotions`),
            fetch(`/api/products`),
            fetch(`/api/rewards/structure`)
        ]).then(async ([pRes, proRes, prdRes, rwdRes]) => {
            if(!pRes.ok) {
                if (pRes.status === 401) {
                    // Token stale or missing — clear cache and retry once
                    sessionStorage.removeItem('app_token');
                    const retryToken = await getToken();
                    const retryRes = await fetch(`/api/patron/profile/${memberCode}`, {
                        headers: { 'X-Patron-Token': retryToken }
                    });
                    if (!retryRes.ok) {
                        if (retryRes.status === 404) { sessionStorage.removeItem('member_code'); window.location.href = '/'; return; }
                        throw new Error("Authentication failed. Please reload the page.");
                    }
                    window.portalData.profile = await retryRes.json();
                } else if (pRes.status === 404) {
                    sessionStorage.removeItem('member_code'); window.location.href = '/'; return;
                } else {
                    throw new Error("Failed to load profile");
                }
            }

            // SET GLOBAL STATE (skip profile if already set by 401-retry handler above)
            if (!window.portalData.profile) window.portalData.profile = await pRes.json();
            window.portalData.promos = await proRes.json();
            window.portalData.products = await prdRes.json();
            if (rwdRes.ok) LOYALTY_REWARDS = await rwdRes.json();

            // RENDER
            // Update sidebar profile block if new shell is present
            if (typeof window._updateSidebarProfile === 'function' && window.portalData.profile) {
                window._updateSidebarProfile(window.portalData.profile);

                // ── Wire topbar QR button (persistent, always available) ──────
                const _patronKey = window.portalData.profile.patron_key;
                const _memberCode = window.portalData.patron?.member_code || '';
                const _qrBtn   = document.getElementById('topbar-qr-btn');
                const _qrOverlay = document.getElementById('topbar-qr-overlay');
                const _qrClose = document.getElementById('topbar-qr-close');
                const _qrImg   = document.getElementById('topbar-qr-img');
                const _qrCode  = document.getElementById('topbar-qr-code');
                if (_qrBtn && _qrOverlay && _patronKey) {
                    // Set QR image src
                    if (_qrImg) _qrImg.src = `/api/patrons/${encodeURIComponent(_patronKey)}/qrcode`;
                    if (_qrCode) _qrCode.textContent = _memberCode;
                    _qrBtn.addEventListener('click', () => _qrOverlay.classList.add('open'));
                    if (_qrClose) _qrClose.addEventListener('click', () => _qrOverlay.classList.remove('open'));
                    _qrOverlay.addEventListener('click', e => { if (e.target === _qrOverlay) _qrOverlay.classList.remove('open'); });
                }
            }
            applyTranslations(HN_I18N.currentLang); // This triggers renderPortalView('profile') or current

            // Setup Modal Logic
            initEditProfileModal(memberCode);

            // ── One-time new-proposal popup on login ──────────────────────
            setTimeout(() => _checkNewProposalPopup(memberCode), 1800);

        }).catch(err => mainContent.innerHTML = `<p>${err.message}</p><a href="/" class="button-link">Go Back</a>`);

        // NAV LISTENER
        nav.addEventListener('click', e => {
            const btn = e.target.closest('.pd-nav-btn');
            if(btn && !btn.classList.contains('active')) {
                // Clear chat polling interval if leaving message tab
                if (window.chatInterval) {
                     clearInterval(window.chatInterval);
                     window.chatInterval = null;
                }
                
                _navigateToView(btn.dataset.view);
            }
        });

        // ACTION LISTENERS (Event Delegation on Main Content)
        mainContent.addEventListener('click', async e => {
            const target = e.target;
            
            // Edit Profile Button
            if (target.closest('#edit-profile-btn')) {
                openEditProfileModal(); // Hoisted Function
            }
            // Expand Menu
            else if (target.closest('.menu-category-header')) {
                const h = target.closest('.menu-category-header');
                h.classList.toggle('collapsed');
                h.nextElementSibling.classList.toggle('collapsed');
            }
            // Image Preview
            else if (target.matches('.menu-item-thumbnail')) {
                const modal = document.getElementById('image-modal');
                const img = document.getElementById('enlarged-img');
                if(modal && img) { modal.style.display='flex'; img.src=target.src; }
            }
            // RSVP
            else if (target.matches('.rsvp-btn')) {
                const rsvpBtn = target;
                const eventId = rsvpBtn.dataset.eventId;
                const status  = rsvpBtn.dataset.status;
                rsvpBtn.closest('.rsvp-actions')?.style && (rsvpBtn.closest('.rsvp-actions').style.pointerEvents = 'none');
                try {
                    await fetch(`/api/event/${eventId}/rsvp`, {
                        method: 'POST', headers: authHeaders(),
                        body: JSON.stringify({ member_code: memberCode, status })
                    });
                    // Update local state immediately — no full re-fetch needed
                    if (window.portalData.profile?.details) {
                        window.portalData.profile.details.rsvps = window.portalData.profile.details.rsvps || {};
                        window.portalData.profile.details.rsvps[eventId] = status;
                    }
                    renderPortalView('events');
                } catch(e) {
                    alert(e.message);
                    rsvpBtn.closest('.rsvp-actions')?.style && (rsvpBtn.closest('.rsvp-actions').style.pointerEvents = 'auto');
                }
            }
            // Booking
            else if (target.matches('.book-event-btn')) {
                if (confirm("Book for ฿" + target.dataset.price + "?")) {
                    target.disabled = true;
                    try {
                        const res = await fetch(`/api/event/${target.dataset.eventId}/book`, {
                            method: 'POST', headers: authHeaders(),
                            body: JSON.stringify({ member_code: memberCode })
                        });
                        if (res.ok) {
                            // Update local RSVP state immediately for instant UI response
                            if (window.portalData.profile?.details) {
                                window.portalData.profile.details.rsvps = window.portalData.profile.details.rsvps || {};
                                window.portalData.profile.details.rsvps[target.dataset.eventId] = 'attending';
                            }
                            renderPortalView('events');
                            // Background-refresh full profile (for points/balance update) without blocking UI
                            fetch(`/api/patron/profile/${memberCode}`, { headers: authHeaders() })
                                .then(r => r.ok ? r.json() : null)
                                .then(d => { if (d) window.portalData.profile = d; })
                                .catch(() => {});
                        } else {
                            alert("Booking failed.");
                            target.disabled = false;
                        }
                    } catch(e) { alert(e.message); target.disabled = false; }
                }
            }
            // Rewards
            else if (target.matches('.redeem-reward-btn')) {
                if (confirm("Redeem?")) {
                    target.disabled = true;
                    target.textContent = "Processing...";
                    try {
                        const res = await fetch('/api/rewards/redeem', {
                            method: 'POST', headers: authHeaders(),
                            body: JSON.stringify({ member_code: memberCode, reward_id: target.dataset.rewardId })
                        });
                        if (res.ok) {
                            const result = await res.json();
                            // Deduct points locally for immediate UI update
                            if (window.portalData.profile?.details) {
                                const cost = parseInt(target.dataset.points, 10) || 0;
                                window.portalData.profile.details.current_points =
                                    Math.max(0, (window.portalData.profile.details.current_points || 0) - cost);
                            }
                            renderPortalView('rewards');
                            // Background-refresh for accurate server state
                            fetch(`/api/patron/profile/${memberCode}`, { headers: authHeaders() })
                                .then(r => r.ok ? r.json() : null)
                                .then(d => { if (d) window.portalData.profile = d; })
                                .catch(() => {});
                        } else {
                            alert("Redemption failed.");
                            target.disabled = false;
                            target.textContent = t('redeem');
                        }
                    } catch(e) { alert(e.message); target.disabled = false; target.textContent = t('redeem'); }
                }
            }
            // Connect
            else if (target.matches('.connect-btn')) {
                 const msg = prompt("Message to admin:");
                 if(msg) {
                    target.disabled=true; target.textContent = "Sending...";
                    fetch('/api/community/connect', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({requester_code:memberCode, target_key:target.dataset.targetKey, message:msg})})
                    .then(r=>{ 
                        if(r.ok) { alert("Sent"); target.textContent="Request Sent"; } 
                        else { target.disabled=false; target.textContent=t('connect'); alert("Failed"); }
                    });
                 }
            }
        });
        
        // Image Modal Close logic
        const imgModal = document.getElementById('image-modal');
        if(imgModal) {
            imgModal.onclick = (e) => { if(e.target === imgModal) imgModal.style.display='none'; }
            const close = imgModal.querySelector('.close-image-modal');
            if(close) close.onclick = () => imgModal.style.display='none';
        }
    }

    // Modal Init
    function initEditProfileModal(memberCode) {
        const modal = document.getElementById('edit-profile-modal');
        
        // Change Password button handler
        const changePwBtn = document.getElementById('change-password-btn');
        if (changePwBtn) {
            changePwBtn.addEventListener('click', async () => {
                const statusEl = document.getElementById('change-password-status');
                const currentPw = document.getElementById('edit-current-password').value;
                const newPw = document.getElementById('edit-new-password').value;
                const confirmPw = document.getElementById('edit-confirm-password').value;
                statusEl.textContent = '';
                if (!currentPw || !newPw || !confirmPw) { statusEl.textContent = 'Please fill in all password fields.'; statusEl.style.color = 'var(--error-red)'; return; }
                if (newPw.length < 6) { statusEl.textContent = 'New password must be at least 6 characters.'; statusEl.style.color = 'var(--error-red)'; return; }
                if (newPw !== confirmPw) { statusEl.textContent = 'New passwords do not match.'; statusEl.style.color = 'var(--error-red)'; return; }
                changePwBtn.disabled = true;
                changePwBtn.textContent = 'Updating...';
                try {
                    const token = await getToken();
                    const res = await fetch('/api/patron/change_password', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'X-Patron-Token': token },
                        body: JSON.stringify({ member_code: memberCode, current_password: currentPw, new_password: newPw })
                    });
                    const data = await res.json();
                    if (res.ok) {
                        statusEl.style.color = 'var(--forest)';
                        statusEl.textContent = '✓ Password updated successfully.';
                        document.getElementById('edit-current-password').value = '';
                        document.getElementById('edit-new-password').value = '';
                        document.getElementById('edit-confirm-password').value = '';
                    } else {
                        statusEl.style.color = 'var(--error-red)';
                        statusEl.textContent = data.description || 'Failed to update password.';
                    }
                } catch(err) {
                    statusEl.style.color = 'var(--error-red)';
                    statusEl.textContent = 'Connection error.';
                } finally {
                    changePwBtn.disabled = false;
                    changePwBtn.textContent = 'Update Password';
                }
            });
        }
        if(!modal) return;
        const closeBtn = document.getElementById('edit-profile-close-btn');
        closeBtn.onclick = () => modal.style.display = 'none';
        modal.onclick = (e) => { if(e.target===modal) modal.style.display='none'; }
        
        // Avatar upload and Profile Save Logic identical to before
        // Wire 'Request Change' buttons for email/phone (sensitive fields requiring admin approval)
        modal.querySelectorAll('.request-change-btn').forEach(btn => {
            btn.onclick = async () => {
                const field = btn.dataset.field;
                const inputEl = document.getElementById(`edit-${field}`);
                const value = inputEl ? inputEl.value.trim() : '';
                const statusEl = document.getElementById('edit-profile-status');
                if (!value) { statusEl.textContent = `Please enter a ${field} value first.`; statusEl.style.color = '#c0392b'; return; }
                btn.disabled = true; btn.textContent = '...';
                try {
                    const res = await fetch('/api/patron/request_change', {
                        method: 'POST',
                        headers: authHeaders(),
                        body: JSON.stringify({ member_code: memberCode, field, value })
                    });
                    const d = await res.json();
                    if (res.ok) {
                        statusEl.textContent = `${field.charAt(0).toUpperCase() + field.slice(1)} change requested — awaiting admin approval.`;
                        statusEl.style.color = 'var(--tea)';
                    } else {
                        throw new Error(d.description || 'Request failed.');
                    }
                } catch(err) {
                    statusEl.textContent = t('error') + ': ' + err.message;
                    statusEl.style.color = '#c0392b';
                } finally {
                    btn.disabled = false; btn.textContent = t('request');
                }
            };
        });

        const avatarUpload = document.getElementById('avatar-upload');
        avatarUpload.onchange = async () => {
             const file = avatarUpload.files[0]; if(!file) return;
             const fd = new FormData(); fd.append('avatar', file);
             document.getElementById('edit-profile-status').textContent = "Uploading...";
             try {
                const r = await fetch(`/api/patron/profile/${memberCode}/upload_avatar`,{method:'POST', body:fd});
                const d = await r.json();
                // Bump the stable session token so the new avatar is picked up
                const _pKey = window.portalData.profile?.patron_key || '';
                sessionStorage.setItem('avatar_ver_' + _pKey, Date.now().toString());
                document.getElementById('edit-avatar-preview').src = d.avatar_url + "?v=" + Date.now();
                document.getElementById('edit-profile-status').textContent = "Uploaded";
                // Update global data so switching tabs keeps image
                window.portalData.profile.details.profile.avatar_url = d.avatar_url;
                renderPortalView('profile'); // Refresh background
             } catch(e) { alert(e.message); }
        };

        document.getElementById('edit-profile-form').onsubmit = async (e) => {
            e.preventDefault();
            const statusEl = document.getElementById('edit-profile-status');
            statusEl.textContent = t('saving');
            statusEl.style.color = '#888';

            const selectedGenres = Array.from(document.querySelectorAll('#edit-music-genres input:checked'))
                .map(cb => cb.value).slice(0, 3);
            const meditatesVal = document.querySelector('#edit-meditates input:checked')?.value || 'No';

            const data = {
                dob:                     document.getElementById('edit-dob').value,
                origin:                  document.getElementById('edit-origin').value,
                occupation:              document.getElementById('edit-occupation').value,
                interests:               document.getElementById('edit-interests').value.trim(),
                religion:                document.getElementById('edit-religion').value.trim(),
                pronouns:                document.getElementById('edit-pronouns').value,
                music_genres:            selectedGenres,
                meditates:               meditatesVal,
                social_facebook:         document.getElementById('social-facebook').value.trim(),
                social_instagram:        document.getElementById('social-instagram').value.trim(),
                social_linkedin:         document.getElementById('social-linkedin').value.trim(),
                social_facebook_public:  document.getElementById('social-facebook-public').checked,
                social_instagram_public: document.getElementById('social-instagram-public').checked,
                social_linkedin_public:  document.getElementById('social-linkedin-public').checked,
            };

            try {
                const memberCode = sessionStorage.getItem('member_code');
                const res = await fetch(`/api/patron/profile/${memberCode}`, {
                    method: 'PUT',
                    headers: authHeaders(),
                    body: JSON.stringify(data)
                });
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.description || 'Save failed.');
                }
                // Refresh global profile data so the portal reflects changes immediately
                const freshRes = await fetch(`/api/patron/profile/${memberCode}`, { headers: authHeaders() });
                window.portalData.profile = await freshRes.json();

                statusEl.textContent = t('success_saved');
                statusEl.style.color = 'var(--tea)';

                setTimeout(() => {
                    document.getElementById('edit-profile-modal').style.display = 'none';
                    renderPortalView('profile');
                }, 800);
            } catch(err) {
                statusEl.textContent = t('error') + ': ' + err.message;
                statusEl.style.color = '#c0392b';
            }
        };
    }
});