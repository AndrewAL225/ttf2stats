function toggleMenu() {
    const m = document.getElementById("mobileMenu");
    if (m) m.classList.toggle("open");
}

document.addEventListener("click", e => {
    const m = document.getElementById("mobileMenu");
    if (!m || !m.classList.contains("open")) return;
    if (m.contains(e.target) || e.target.closest(".nav-burger")) return;
    m.classList.remove("open");
});

document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const m = document.getElementById("mobileMenu");
    if (m) m.classList.remove("open");
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
        const m = document.getElementById("mobileMenu");
        if (m) m.classList.remove("open");
    }
});

const API_TIMEOUT_MS = 15000;
const AUTO_REFRESH_MS = 30000;

let apiBannerEl = null;
let apiBannerDismissed = false;

function apiNavOffset() {
    const nav = document.querySelector(".navbar");
    return nav ? nav.offsetHeight : 0;
}

function ensureApiBanner() {
    if (apiBannerEl) return apiBannerEl;
    const el = document.createElement("div");
    el.className = "api-banner";
    el.setAttribute("role", "alert");
    el.hidden = true;
    el.innerHTML = '<span class="api-banner-icon">!</span><span class="api-banner-text" data-i18n="api_down_msg"></span><button type="button" class="api-banner-close" aria-label="close">×</button>';
    el.querySelector(".api-banner-close").addEventListener("click", () => {
        apiBannerDismissed = true;
        el.hidden = true;
    });
    const nav = document.querySelector(".navbar");
    if (nav && nav.parentNode) nav.parentNode.insertBefore(el, nav.nextSibling);
    else document.body.insertBefore(el, document.body.firstChild);
    apiBannerEl = el;
    return el;
}

function reportApiDown() {
    if (apiBannerDismissed) return;
    const el = ensureApiBanner();
    el.querySelector(".api-banner-text").textContent = t("api_down_msg");
    el.style.top = apiNavOffset() + "px";
    el.hidden = false;
}

function reportApiUp() {
    apiBannerDismissed = false;
    if (apiBannerEl) apiBannerEl.hidden = true;
}

async function apiFetch(path) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), API_TIMEOUT_MS);
    try {
        let res;
        try {
            res = await fetch(API_BASE + path, {
                headers: { "ngrok-skip-browser-warning": "true" },
                cache: "no-store",
                signal: ctrl.signal
            });
        } catch (e) {
            reportApiDown();
            throw new Error(e && e.name === "AbortError" ? "timeout" : "network");
        }
        const isJson = (res.headers.get("content-type") || "").toLowerCase().includes("json");
        if (res.status >= 500 || (!isJson && !res.ok)) {
            reportApiDown();
            throw new Error("HTTP " + res.status);
        }
        if (!res.ok) {
            reportApiUp();
            throw new Error("HTTP " + res.status);
        }
        if (!isJson) {
            reportApiDown();
            throw new Error("bad response");
        }
        let data;
        try {
            data = await res.json();
        } catch (e) {
            reportApiDown();
            throw new Error("bad response");
        }
        reportApiUp();
        return data;
    } finally {
        clearTimeout(timer);
    }
}

async function apiFetchBlob(path) {
    const res = await fetch(API_BASE + path, { headers: { "ngrok-skip-browser-warning": "true" } });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.blob();
}

const _apiSignatures = new Map();

async function apiFetchChanged(key, path) {
    const data = await apiFetch(path);
    const sig = JSON.stringify(data);
    if (_apiSignatures.get(key) === sig) return null;
    _apiSignatures.set(key, sig);
    return data;
}

const _autoRefreshers = [];
let _autoRefreshLast = Date.now();
let _autoRefreshBusy = false;

function registerAutoRefresh(fn) {
    _autoRefreshers.push(fn);
}

async function runAutoRefresh() {
    if (_autoRefreshBusy) return;
    _autoRefreshBusy = true;
    _autoRefreshLast = Date.now();
    try {
        await Promise.all(_autoRefreshers.map(fn => Promise.resolve().then(fn).catch(() => {})));
    } finally {
        _autoRefreshBusy = false;
    }
}

setInterval(() => {
    if (document.hidden) return;
    if (Date.now() - _autoRefreshLast >= AUTO_REFRESH_MS) runAutoRefresh();
}, 1000);

document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - _autoRefreshLast >= AUTO_REFRESH_MS) runAutoRefresh();
});

function motionAllowed() {
    return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function flashEl(el, cls) {
    if (!motionAllowed()) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._flashTimer);
    el._flashTimer = setTimeout(() => el.classList.remove(cls), 1200);
}

function swapHtml(el, html) {
    const prev = new Map();
    el.querySelectorAll("[data-fk]").forEach(n => prev.set(n.dataset.fk, n.textContent));
    el.innerHTML = html;
    if (!prev.size) return;
    el.querySelectorAll("[data-fk]").forEach(n => {
        const old = prev.get(n.dataset.fk);
        if (old !== undefined && old !== n.textContent) flashEl(n, "value-flash");
    });
}

function setHtmlIfChanged(el, html) {
    if (el._lastHtml === html) return false;
    swapHtml(el, html);
    el._lastHtml = html;
    return true;
}

function setTextFlash(el, text) {
    if (el.textContent === text) return;
    const had = el.textContent !== "" && el.textContent !== "—";
    el.textContent = text;
    if (had) flashEl(el, "value-flash");
}

function esc(value) {
    return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function playerUrl(name) {
    return "player.html?name=" + encodeURIComponent(name);
}

function playerLink(name, cls) {
    return `<a class="${cls || "player-link"}" href="${playerUrl(name)}">${esc(name)}</a>`;
}

function fmt(n) {
    if (n === null || n === undefined) return "—";
    return Number(n).toLocaleString(currentLang === "ru" ? "ru-RU" : "en-US");
}

function setError(el, msg) { el._lastHtml = null; el.innerHTML = '<div class="error-state">' + t('error_label') + ': ' + msg + '</div>'; }
function setEmpty(el) { el._lastHtml = null; el.innerHTML = '<div class="empty-state">' + t('no_data_yet') + '</div>'; }

function animateCount(el, target) {
    el._countValue = target;
    if (el._countTimer) clearInterval(el._countTimer);
    let cur = 0;
    const step = Math.max(1, Math.floor(target / 40));
    el._countTimer = setInterval(() => {
        cur = Math.min(cur + step, target);
        el.textContent = fmt(cur);
        if (cur >= target) { clearInterval(el._countTimer); el._countTimer = null; }
    }, 30);
}

function setCountNow(el, value) {
    if (el._countTimer) { clearInterval(el._countTimer); el._countTimer = null; }
    const prev = Number(el._countValue);
    el._countValue = value;
    if (!motionAllowed() || !Number.isFinite(prev) || prev === value) {
        el.textContent = fmt(value);
        return;
    }
    const from = prev;
    const start = performance.now();
    const duration = 900;
    flashEl(el, "value-flash");
    el._countTimer = setInterval(() => {
        const k = Math.min((performance.now() - start) / duration, 1);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(Math.round(from + (value - from) * eased));
        if (k >= 1) { clearInterval(el._countTimer); el._countTimer = null; }
    }, 30);
}

let _indexStatsShown = false;

async function loadIndexStats() {
    const mEl = document.getElementById("totalMatches");
    const pEl = document.getElementById("totalPlayers");
    if (!mEl || !pEl) return;
    try {
        const d = await apiFetch("/api/stats/total");
        if (!_indexStatsShown) {
            animateCount(mEl, d.total_matches);
            animateCount(pEl, d.total_players);
            _indexStatsShown = true;
        } else {
            setCountNow(mEl, d.total_matches);
            setCountNow(pEl, d.total_players);
        }
    } catch(e) {
        if (!_indexStatsShown) {
            mEl.textContent = "?";
            pEl.textContent = "?";
        }
    }
}

function openContact() {
    const m = document.getElementById("contactModal");
    if (m) m.classList.add("open");
}

function closeContact() {
    const m = document.getElementById("contactModal");
    if (m) m.classList.remove("open");
}

document.addEventListener("DOMContentLoaded", () => {
    loadIndexStats();
    registerAutoRefresh(loadIndexStats);
});

function scrollToDetail(id) {
    if (window.innerWidth > 900) return;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

(function restoreScrollOnBack() {
    const key = "tf2stats_scroll:" + location.pathname + location.search;
    try { history.scrollRestoration = "manual"; } catch (e) {}
    window.addEventListener("pagehide", () => {
        try { sessionStorage.setItem(key, String(Math.round(window.scrollY))); } catch (e) {}
    });
    const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (!nav || nav.type !== "back_forward") return;
    let target = 0;
    try { target = Number(sessionStorage.getItem(key)) || 0; } catch (e) {}
    if (!target) return;
    let tries = 0;
    const stop = () => clearInterval(timer);
    const timer = setInterval(() => {
        window.scrollTo({ top: target, behavior: "instant" });
        tries += 1;
        if (Math.abs(window.scrollY - target) < 4 || tries > 30) stop();
    }, 150);
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(ev => window.addEventListener(ev, stop, { once: true, passive: true }));
})();


async function apiPost(path, body) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), API_TIMEOUT_MS);
    try {
        const res = await fetch(API_BASE + path, {
            method: "POST",
            headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
            body: JSON.stringify(body),
            signal: ctrl.signal,
        });
        let data = null;
        try { data = await res.json(); } catch (e) {}
        return { status: res.status, data };
    } catch (e) {
        return { status: 0, data: null };
    } finally {
        clearTimeout(timer);
    }
}

function cheaterBadge(status) {
    const suspected = status === "suspected";
    const tipKey = suspected ? "cheat_tip_suspected" : "cheat_tip";
    const icon = suspected ? "img/ui/cheater_suspect.png" : "img/ui/cheater.png";
    return `<span class="cheater-badge${suspected ? " is-suspected" : ""}" tabindex="0" role="img" aria-label="${esc(t(tipKey))}" data-tip="${esc(t(tipKey))}"><img src="${icon}" alt="" draggable="false"></span>`;
}

(function initCheaterTips() {
    let tip = null;
    let hideTimer = null;
    function show(el) {
        if (!tip) {
            tip = document.createElement("div");
            tip.className = "cheater-tip";
            document.body.appendChild(tip);
        }
        tip.textContent = el.dataset.tip || "";
        tip.style.display = "block";
        const r = el.getBoundingClientRect();
        const w = tip.offsetWidth;
        const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
        tip.style.left = left + "px";
        tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8) + "px";
        clearTimeout(hideTimer);
    }
    function hide() {
        if (tip) tip.style.display = "none";
    }
    document.addEventListener("mouseover", e => { const el = e.target.closest && e.target.closest(".cheater-badge"); if (el) show(el); });
    document.addEventListener("mouseout", e => { if (e.target.closest && e.target.closest(".cheater-badge")) hide(); });
    document.addEventListener("focusin", e => { const el = e.target.closest && e.target.closest(".cheater-badge"); if (el) show(el); });
    document.addEventListener("focusout", hide);
    document.addEventListener("click", e => {
        const el = e.target.closest && e.target.closest(".cheater-badge");
        if (!el) { hide(); return; }
        show(el);
        hideTimer = setTimeout(hide, 2500);
    });
    window.addEventListener("scroll", hide, { passive: true });
})();
