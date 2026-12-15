const NEWS_SEEN_KEY = "tf2stats_news_seen2";
const NEWS_DISMISSED_KEY = "tf2stats_news_dismissed2";
const NEWS_PANEL_COUNT = 3;

let newsItems = [];
let newsExpanded = false;
let newsOpenId = null;
const newsBlobs = new Map();

let newsSeenSnapshot = null;
let newsGalleryIndex = 0;
const newsMemoryLists = {};

function newsKey(n) {
    return n.id + ":" + n.created_at;
}

function newsMediaList(item) {
    if (Array.isArray(item.media_list) && item.media_list.length) return item.media_list;
    return item.media ? [item.media] : [];
}

function newsLoadList(key) {
    const ids = [];
    const add = x => { if (typeof x === "string" && x.includes(":") && !ids.includes(x)) ids.push(x); };
    try {
        const list = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(list)) list.forEach(add);
    } catch (e) {}
    try {
        const entry = document.cookie.split("; ").find(c => c.startsWith(key + "="));
        if (entry) decodeURIComponent(entry.slice(key.length + 1)).split(",").forEach(add);
    } catch (e) {}
    (newsMemoryLists[key] || []).forEach(add);
    return ids;
}

function newsSaveList(key, list) {
    const ids = list.slice(-100);
    newsMemoryLists[key] = ids;
    try { localStorage.setItem(key, JSON.stringify(ids)); } catch (e) {}
    try { document.cookie = key + "=" + encodeURIComponent(ids.join(",")) + ";path=/;max-age=31536000;SameSite=Lax"; } catch (e) {}
}

function newsText(value) {
    if (value && typeof value === "object") return value[currentLang] || value.ru || value.en || "";
    return value || "";
}

function newsEscape(text) {
    return String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function newsFormat(text) {
    return newsEscape(text)
        .replace(/(https?:\/\/[^\s<]+)/g, '<a class="news-link" href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
        .replace(/\n/g, "<br>");
}

function newsDate(ts) {
    if (!ts) return "";
    return new Date(ts * 1000).toLocaleDateString(currentLang === "ru" ? "ru-RU" : "en-GB", { year: "numeric", month: "2-digit", day: "2-digit" });
}

function newsIsSeen(item) {
    return newsLoadList(NEWS_SEEN_KEY).includes(newsKey(item));
}

function newsMarkSeen(item) {
    const seen = newsLoadList(NEWS_SEEN_KEY);
    const key = newsKey(item);
    if (!seen.includes(key)) newsSaveList(NEWS_SEEN_KEY, seen.concat(key));
}

function newsMarkAllSeen() {
    const seen = newsLoadList(NEWS_SEEN_KEY);
    const merged = seen.concat(newsItems.map(newsKey).filter(key => !seen.includes(key)));
    if (merged.length !== seen.length) newsSaveList(NEWS_SEEN_KEY, merged);
}

function newsUnseenCount() {
    const seen = newsLoadList(NEWS_SEEN_KEY);
    return newsItems.filter(n => !seen.includes(newsKey(n))).length;
}

function newsRenderBell() {
    const dot = document.getElementById("newsDot");
    if (!dot) return;
    const count = newsUnseenCount();
    const bell = document.getElementById("newsBell");
    if (bell && count > (dot._lastCount || 0) && dot._lastCount !== undefined) {
        bell.classList.remove("is-ringing");
        void bell.offsetWidth;
        bell.classList.add("is-ringing");
    }
    dot._lastCount = count;
    dot.hidden = count === 0;
    dot.textContent = count > 9 ? "9+" : String(count);
}

function newsRenderPanel() {
    const panel = document.getElementById("newsPanel");
    if (!panel) return;
    const visible = newsExpanded ? newsItems : newsItems.slice(0, NEWS_PANEL_COUNT);
    const rows = visible.map(n => {
        const unseen = newsSeenSnapshot ? !newsSeenSnapshot.includes(newsKey(n)) : !newsIsSeen(n);
        const media = newsMediaList(n);
        const mark = media.length ? `<span class="news-row-mark">${media[0].type === "video" ? "▶" : "▣"}${media.length > 1 ? " ×" + media.length : ""}</span>` : "";
        return `<button type="button" class="news-row ${unseen ? "is-new" : ""}" data-news-id="${n.id}">
            <span class="news-row-dot"></span>
            <span class="news-row-body"><span class="news-row-title">${newsEscape(newsText(n.title))}</span><span class="news-row-date">${newsEscape(newsDate(n.created_at))}</span></span>
            ${mark}
        </button>`;
    }).join("");
    const toggle = newsItems.length > NEWS_PANEL_COUNT
        ? `<button type="button" class="news-toggle" id="newsToggle">${newsExpanded ? t("news_less") : t("news_all") + " (" + newsItems.length + ")"}</button>`
        : "";
    panel.innerHTML = `<div class="news-panel-title">${t("news_title")}</div>` +
        (newsItems.length ? rows + toggle : `<div class="news-empty">${t("news_empty")}</div>`);
    panel.querySelectorAll(".news-row").forEach(el => el.addEventListener("click", () => newsOpen(Number(el.dataset.newsId))));
    const toggleBtn = document.getElementById("newsToggle");
    if (toggleBtn) toggleBtn.addEventListener("click", e => {
        e.stopPropagation();
        newsExpanded = !newsExpanded;
        newsRenderPanel();
    });
}

function newsRenderBanner() {
    const old = document.getElementById("newsBanner");
    if (old) old.remove();
    const dismissed = newsLoadList(NEWS_DISMISSED_KEY);
    const seen = newsLoadList(NEWS_SEEN_KEY);
    const item = newsItems.find(n => n.important && !dismissed.includes(newsKey(n)) && !seen.includes(newsKey(n)));
    if (!item) return;
    const el = document.createElement("div");
    el.id = "newsBanner";
    el.className = "news-banner";
    el.innerHTML = `<button type="button" class="news-banner-open"><span class="news-banner-title">${newsEscape(newsText(item.title))}</span><span class="news-banner-text">${newsEscape(newsText(item.text)).replace(/\n/g, " ")}</span></button><button type="button" class="news-banner-close" aria-label="close">×</button>`;
    el.querySelector(".news-banner-open").addEventListener("click", () => newsOpen(item.id));
    el.querySelector(".news-banner-close").addEventListener("click", () => {
        newsSaveList(NEWS_DISMISSED_KEY, newsLoadList(NEWS_DISMISSED_KEY).concat(newsKey(item)));
        el.remove();
    });
    const anchor = document.querySelector(".api-banner") || document.querySelector(".navbar");
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor.nextSibling);
}

function newsRefreshAll() {
    newsRenderBell();
    newsRenderBanner();
    const panel = document.getElementById("newsPanel");
    if (panel && !panel.hidden) newsRenderPanel();
}

function newsBuildModal() {
    let modal = document.getElementById("newsModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "newsModal";
    modal.className = "news-modal";
    modal.hidden = true;
    modal.innerHTML = `<div class="news-modal-box" role="dialog" aria-modal="true">
        <button type="button" class="news-modal-close" aria-label="close">×</button>
        <div class="news-modal-head">
            <div class="news-modal-date" id="newsModalDate"></div>
            <h2 class="news-modal-title" id="newsModalTitle"></h2>
        </div>
        <div class="news-modal-media" id="newsModalMedia" hidden>
            <div class="news-gallery-stage" id="newsGalleryStage"></div>
            <button type="button" class="news-gallery-nav is-prev" id="newsGalleryPrev" aria-label="prev" hidden>‹</button>
            <button type="button" class="news-gallery-nav is-next" id="newsGalleryNext" aria-label="next" hidden>›</button>
            <div class="news-gallery-count" id="newsGalleryCount" hidden></div>
            <div class="news-gallery-dots" id="newsGalleryDots" hidden></div>
        </div>
        <div class="news-modal-text" id="newsModalText"></div>
    </div>`;
    modal.addEventListener("click", e => { if (e.target === modal) newsClose(); });
    modal.querySelector(".news-modal-close").addEventListener("click", newsClose);
    modal.querySelector("#newsGalleryPrev").addEventListener("click", () => newsStep(-1));
    modal.querySelector("#newsGalleryNext").addEventListener("click", () => newsStep(1));
    newsAttachSwipe(modal.querySelector("#newsGalleryStage"));
    document.body.appendChild(modal);
    return modal;
}

async function newsBlobUrl(path) {
    let url = newsBlobs.get(path);
    if (!url) {
        url = URL.createObjectURL(await apiFetchBlob(path));
        newsBlobs.set(path, url);
    }
    return url;
}

function newsCurrentItem() {
    return newsItems.find(n => n.id === newsOpenId) || null;
}

function newsStep(delta) {
    const item = newsCurrentItem();
    if (!item) return;
    if (newsMediaList(item).length < 2) return;
    newsGoTo(item, newsGalleryIndex + delta, false);
}

function newsRenderGalleryChrome(count) {
    const multi = count > 1;
    document.getElementById("newsGalleryPrev").hidden = !multi;
    document.getElementById("newsGalleryNext").hidden = !multi;
    const counter = document.getElementById("newsGalleryCount");
    const dots = document.getElementById("newsGalleryDots");
    counter.hidden = !multi;
    dots.hidden = !multi;
    if (!multi) { dots.innerHTML = ""; return; }
    dots.innerHTML = Array.from({ length: count }, (_, i) => `<button type="button" class="news-gallery-dot" data-i="${i}" aria-label="${i + 1}"></button>`).join("");
    dots.querySelectorAll(".news-gallery-dot").forEach(el => el.addEventListener("click", () => {
        const item = newsCurrentItem();
        if (item) newsGoTo(item, Number(el.dataset.i), true);
    }));
}

function newsBuildTrack(item) {
    const list = newsMediaList(item);
    const stage = document.getElementById("newsGalleryStage");
    stage.innerHTML = `<div class="news-track" id="newsTrack">${list.map((m, i) => `<div class="news-slide-wrap" data-i="${i}"><div class="news-media-loading"></div></div>`).join("")}</div>`;
}

async function newsLoadSlide(item, i) {
    const list = newsMediaList(item);
    const wrap = document.querySelector(`#newsTrack .news-slide-wrap[data-i="${i}"]`);
    if (!wrap || wrap.dataset.state) return;
    wrap.dataset.state = "loading";
    try {
        const url = await newsBlobUrl(list[i].url);
        if (newsOpenId !== item.id || !wrap.isConnected) return;
        wrap.innerHTML = list[i].type === "video"
            ? `<video class="news-slide" src="${url}" loop muted playsinline preload="auto" disablepictureinpicture disableremoteplayback></video>`
            : `<img class="news-slide" src="${url}" alt="" draggable="false">`;
        wrap.dataset.state = "ready";
        newsSyncPlayback();
    } catch (e) {
        if (newsOpenId !== item.id) return;
        delete wrap.dataset.state;
        if (list.length === 1) {
            const box = document.getElementById("newsModalMedia");
            const modalBox = document.querySelector(".news-modal-box");
            if (box) box.hidden = true;
            if (modalBox) modalBox.classList.remove("has-media");
        }
    }
}

function newsSyncPlayback() {
    document.querySelectorAll("#newsTrack .news-slide-wrap").forEach((wrap, i) => {
        const video = wrap.querySelector("video");
        if (!video) return;
        if (newsOpenId !== null && i === newsGalleryIndex) {
            const p = video.play();
            if (p && p.catch) p.catch(() => {});
        } else {
            video.pause();
        }
    });
}

function newsGoTo(item, index, clamp) {
    const n = newsMediaList(item).length;
    if (!n) return;
    const idx = clamp ? Math.min(Math.max(index, 0), n - 1) : ((index % n) + n) % n;
    newsGalleryIndex = idx;
    const track = document.getElementById("newsTrack");
    if (track) {
        track.classList.remove("is-dragging");
        track.style.transform = `translateX(${-idx * 100}%)`;
    }
    document.getElementById("newsGalleryCount").textContent = (idx + 1) + " / " + n;
    document.querySelectorAll("#newsGalleryDots .news-gallery-dot").forEach((el, i) => el.classList.toggle("is-active", i === idx));
    [idx - 1, idx, idx + 1].forEach(j => { if (j >= 0 && j < n) newsLoadSlide(item, j); });
    newsSyncPlayback();
}

function newsAttachSwipe(stage) {
    let startX = 0, startY = 0, dx = 0, dragging = false, axis = null, pid = null;
    stage.addEventListener("pointerdown", e => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        startX = e.clientX;
        startY = e.clientY;
        dx = 0;
        axis = null;
        dragging = true;
        pid = e.pointerId;
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener("pointermove", e => {
        if (!dragging || e.pointerId !== pid) return;
        const mx = e.clientX - startX;
        const my = e.clientY - startY;
        if (axis === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
        if (axis !== "x") return;
        const item = newsCurrentItem();
        const track = document.getElementById("newsTrack");
        if (!item || !track) return;
        const n = newsMediaList(item).length;
        dx = mx;
        const atEdge = (newsGalleryIndex === 0 && dx > 0) || (newsGalleryIndex === n - 1 && dx < 0);
        const offset = atEdge ? dx / 3 : dx;
        track.classList.add("is-dragging");
        track.style.transform = `translateX(calc(${-newsGalleryIndex * 100}% + ${offset}px))`;
    });
    const finish = e => {
        if (!dragging || e.pointerId !== pid) return;
        dragging = false;
        if (axis !== "x") return;
        const item = newsCurrentItem();
        if (!item) return;
        const threshold = Math.min(70, (stage.clientWidth || 300) * 0.18);
        const step = Math.abs(dx) > threshold ? (dx < 0 ? 1 : -1) : 0;
        newsGoTo(item, newsGalleryIndex + step, true);
    };
    stage.addEventListener("pointerup", finish);
    stage.addEventListener("pointercancel", finish);
}

function newsOpen(id) {
    const item = newsItems.find(n => n.id === id);
    if (!item) return;
    const modal = newsBuildModal();
    newsOpenId = id;
    newsMarkSeen(item);
    document.getElementById("newsModalDate").textContent = newsDate(item.created_at);
    document.getElementById("newsModalTitle").textContent = newsText(item.title);
    document.getElementById("newsModalText").innerHTML = newsFormat(newsText(item.text));
    const box = document.getElementById("newsModalMedia");
    const list = newsMediaList(item);
    const modalBox = modal.querySelector(".news-modal-box");
    modalBox.classList.toggle("has-media", list.length > 0);
    modalBox.scrollTop = 0;
    box.hidden = list.length === 0;
    newsGalleryIndex = 0;
    newsRenderGalleryChrome(list.length);
    if (list.length) {
        newsBuildTrack(item);
        newsGoTo(item, 0, true);
    } else {
        document.getElementById("newsGalleryStage").innerHTML = "";
    }
    modal.hidden = false;
    modal.classList.remove("is-open");
    void modal.offsetWidth;
    modal.classList.add("is-open");
    document.body.classList.add("news-modal-open");
    const panel = document.getElementById("newsPanel");
    if (panel) panel.hidden = true;
    newsSeenSnapshot = null;
    newsRefreshAll();
}

function newsClose() {
    const modal = document.getElementById("newsModal");
    if (modal) modal.hidden = true;
    newsOpenId = null;
    document.body.classList.remove("news-modal-open");
    document.querySelectorAll("#newsTrack video").forEach(v => v.pause());
    const stage = document.getElementById("newsGalleryStage");
    if (stage) stage.innerHTML = "";
}

function newsBuildBell() {
    if (document.getElementById("newsBell")) return;
    const host = document.querySelector(".nav-left");
    if (!host) return;
    const langSwitcher = host.querySelector(".lang-switcher");
    const wrap = document.createElement("div");
    wrap.className = "news-wrap";
    wrap.innerHTML = `<button type="button" class="news-bell" id="newsBell" aria-label="news">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>
            <span class="news-dot" id="newsDot" hidden></span>
        </button>
        <div class="news-panel" id="newsPanel" hidden></div>`;
    if (langSwitcher) host.insertBefore(wrap, langSwitcher);
    else host.appendChild(wrap);
    document.getElementById("newsBell").addEventListener("click", e => {
        e.stopPropagation();
        const panel = document.getElementById("newsPanel");
        if (panel.hidden) {
            newsSeenSnapshot = newsLoadList(NEWS_SEEN_KEY);
            newsRenderPanel();
            panel.hidden = false;
            newsMarkAllSeen();
            newsRenderBell();
            newsRenderBanner();
        } else {
            panel.hidden = true;
            newsSeenSnapshot = null;
        }
    });
    document.addEventListener("click", e => {
        const panel = document.getElementById("newsPanel");
        if (panel && !panel.hidden && !panel.contains(e.target)) {
            panel.hidden = true;
            newsSeenSnapshot = null;
        }
    });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") newsClose();
        else if (newsOpenId !== null && e.key === "ArrowLeft") newsStep(-1);
        else if (newsOpenId !== null && e.key === "ArrowRight") newsStep(1);
    });
}

async function loadNews() {
    let list;
    try {
        list = await apiFetch("/api/news");
    } catch (e) {
        return;
    }
    newsItems = (Array.isArray(list) ? list : []).filter(n => n && n.id !== undefined);
    newsBuildBell();
    newsRefreshAll();
}

document.addEventListener("DOMContentLoaded", () => {
    newsBuildBell();
    loadNews();
    if (typeof registerAutoRefresh === "function") registerAutoRefresh(loadNews);
});

window.addEventListener("storage", e => {
    if (e.key === NEWS_SEEN_KEY || e.key === NEWS_DISMISSED_KEY) newsRefreshAll();
});

window.addEventListener("pageshow", e => {
    if (e.persisted) newsRefreshAll();
});

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) newsRefreshAll();
});

const _origSetLangNews = window.setLang;
if (typeof _origSetLangNews === "function") {
    window.setLang = function (lang) {
        _origSetLangNews(lang);
        newsRefreshAll();
        if (newsOpenId !== null) {
            const item = newsItems.find(n => n.id === newsOpenId);
            if (item) {
                document.getElementById("newsModalDate").textContent = newsDate(item.created_at);
                document.getElementById("newsModalTitle").textContent = newsText(item.title);
                document.getElementById("newsModalText").innerHTML = newsFormat(newsText(item.text));
            }
        }
    };
}
