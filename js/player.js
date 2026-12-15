const PROFILE_TILES = 6;

let profileData = null;

function profileNameParam() {
    return (new URLSearchParams(location.search).get("name") || "").trim();
}

function profileDate(ts) {
    if (!ts) return "—";
    return new Date(ts * 1000).toLocaleDateString(currentLang === "ru" ? "ru-RU" : "en-GB", { year: "numeric", month: "2-digit", day: "2-digit" });
}

function weaponTiles(data) {
    const raw = (data.weapons || []).map(w => ({ weapon: w.weapon, total: w.count }));
    return buildWeaponStats(raw).filter(w => w.total > 0).sort((a, b) => b.total - a.total).slice(0, PROFILE_TILES);
}

function tileImage(src, fallback, cls) {
    return `<div class="profile-tile-imgbox"><img class="profile-tile-img${cls ? " " + cls : ""}" src="${src}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'profile-tile-noimg',textContent:${JSON.stringify(fallback).replace(/"/g, "&quot;")}}))"></div>`;
}

function renderWeaponsSection(data) {
    const tiles = weaponTiles(data);
    if (!tiles.length) return `<div class="profile-note">${t("profile_no_loadout")}</div>`;
    return `<div class="profile-grid-3">${tiles.map((w, i) => `<div class="profile-tile">
        <span class="profile-tile-rank">${i + 1}</span>
        ${tileImage(getWeaponImg(w.id), getWeaponCatalogName(w), "is-weapon")}
        <div class="profile-tile-name">${esc(getWeaponCatalogName(w))}</div>
        <div class="profile-tile-count">${fmt(w.total)}</div>
    </div>`).join("")}</div>`;
}

function renderTitansSection(data) {
    const titans = (data.titans || []).filter(x => x.titan && getTitanImg(x.titan));
    if (!titans.length) return `<div class="profile-note">${t("profile_no_loadout")}</div>`;
    return `<div class="profile-grid-titans">${titans.map((x, i) => `<div class="profile-tile">
        <span class="profile-tile-rank">${i + 1}</span>
        ${tileImage(getTitanImg(x.titan), getTitanName(x.titan))}
        <div class="profile-tile-name">${esc(getTitanName(x.titan))}</div>
        <div class="profile-tile-count">${fmt(x.count)}</div>
    </div>`).join("")}</div>`;
}

function renderMapsSection(data) {
    const maps = (data.maps || []).slice(0, PROFILE_TILES);
    if (!maps.length) return `<div class="profile-note">${t("no_data_yet")}</div>`;
    return `<div class="profile-grid-3">${maps.map((m, i) => {
        const info = getMapInfo(m.map);
        const name = getMapDisplayName(info);
        const img = info.img ? `<img class="profile-map-img" src="${info.img}" alt="" loading="lazy">` : `<div class="profile-map-img"></div>`;
        return `<div class="profile-tile is-map">
            <span class="profile-tile-rank">${i + 1}</span>
            ${img}
            <div class="profile-map-body">
                <div class="profile-tile-name">${esc(name)}</div>
                <div class="profile-tile-count">${fmt(m.count)} ${t("profile_matches_word")}</div>
            </div>
        </div>`;
    }).join("")}</div>`;
}

function renderCard(data) {
    const top = (data.tactics || []).find(x => TACTICS_BY_KEY[x.tactic]);
    const tac = top ? TACTICS_BY_KEY[top.tactic] : null;
    const pilot = tac
        ? `<div class="pilot-stage profile-pilot"><img class="pilot-anim" src="${tac.pilot}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'pilot-soon',textContent:t('pilot_soon')}))"></div>`
        : `<div class="pilot-stage profile-pilot"><div class="pilot-soon">${t("profile_no_tactic")}</div></div>`;
    const fav = tac
        ? `<div class="profile-fav"><img src="${tac.img}" alt=""><div><div class="profile-fav-label">${t("profile_fav_tactic")}</div><div class="profile-fav-name">${esc(getTacticName(top.tactic))}</div><div class="profile-fav-count">${fmt(top.count)} ${t("profile_uses")}</div></div></div>`
        : "";
    const tag = data.clan_tag ? `<span class="tag">[${esc(data.clan_tag)}]</span> ` : "";
    return `<aside class="profile-card">
        <div class="profile-rank">${t("profile_rank")}<b>#${fmt(data.rank)}</b></div>
        <div class="profile-name">${data.cheater ? cheaterBadge(data.cheater_status) : ""}${tag}${esc(data.name)}</div>
        ${pilot}
        ${fav}
        <div class="profile-stats">
            <div class="profile-stat"><div class="profile-stat-val">${fmt(data.matches)}</div><div class="profile-stat-label">${t("tbl_matches")}</div></div>
            <div class="profile-stat"><div class="profile-stat-val">${fmt(data.pilot_kills)}</div><div class="profile-stat-label">${t("tbl_pkills")}</div></div>
            <div class="profile-stat"><div class="profile-stat-val">${fmt(data.titan_kills)}</div><div class="profile-stat-label">${t("tbl_tkills")}</div></div>
            <div class="profile-stat"><div class="profile-stat-val">${fmt(data.npc_kills)}</div><div class="profile-stat-label">${t("tbl_npc")}</div></div>
            <div class="profile-stat" style="grid-column: span 2"><div class="profile-stat-val">${fmt(data.total_score)}</div><div class="profile-stat-label">${t("tbl_score")}</div></div>
        </div>
        <div class="profile-dates">${t("profile_first")}: ${profileDate(data.first_match)}<br>${t("profile_last")}: ${profileDate(data.last_match)}</div>
        ${(data.cheater_status || (data.cheater ? "confirmed" : null)) === "confirmed" ? "" : `<button type="button" class="profile-report-btn" id="profileReportBtn" data-name="${esc(data.name)}"><img src="img/ui/report.png" alt="" draggable="false"><span>${t("report_btn")}</span></button>`}
    </aside>`;
}

function renderProfile() {
    const wrap = document.getElementById("profileWrap");
    const data = profileData;
    if (!data) return;
    document.title = data.name + " · TTF2 Stats";
    wrap.innerHTML = `<div class="profile-layout">
        ${renderCard(data)}
        <div class="profile-main">
            <section><div class="profile-section-title">${t("profile_weapons")}</div>${renderWeaponsSection(data)}</section>
            <section><div class="profile-section-title">${t("profile_titans")}</div>${renderTitansSection(data)}</section>
            <section><div class="profile-section-title">${t("profile_maps")}</div>${renderMapsSection(data)}</section>
        </div>
    </div>`;
}

const TACTICS_BY_KEY = {
    "cloak": { img: "img/tactics/Tacbanner_cloak.webp", pilot: "img/pilots/cloak.webp" },
    "pulse_blade": { img: "img/tactics/Tacbanner_pulseblade.webp", pilot: "img/pilots/pulse_blade.webp" },
    "grapple": { img: "img/tactics/Tacbanner_grapple.webp", pilot: "img/pilots/grapple.webp" },
    "stim": { img: "img/tactics/Tacbanner_stim.webp", pilot: "img/pilots/stim.webp" },
    "a-wall": { img: "img/tactics/Tacbanner_awall.webp", pilot: "img/pilots/a-wall.webp" },
    "phase_shift": { img: "img/tactics/Tacbanner_phaseshift.webp", pilot: "img/pilots/phase_shift.webp" },
    "holo_pilot": { img: "img/tactics/Tacbanner_holopilot.webp", pilot: "img/pilots/holo_pilot.webp" },
};

async function loadProfile() {
    const wrap = document.getElementById("profileWrap");
    const name = profileNameParam();
    if (!name) {
        wrap.innerHTML = `<div class="empty-state">${t("profile_not_found")}</div>`;
        return;
    }
    let data;
    try {
        data = await apiFetch("/api/stats/player?name=" + encodeURIComponent(name));
    } catch (e) {
        if (e.message === "HTTP 404") wrap.innerHTML = `<div class="empty-state">${t("profile_not_found")}</div>`;
        else if (!profileData) setError(wrap, e.message);
        return;
    }
    profileData = data;
    try {
        renderProfile();
    } catch (e) {
        setError(wrap, e.message);
    }
}

function profileReferrer() {
    try {
        if (!document.referrer) return null;
        const ref = new URL(document.referrer);
        if (ref.origin !== location.origin) return null;
        if (ref.pathname === location.pathname && ref.search === location.search) return null;
        return ref.href;
    } catch (e) {
        return null;
    }
}

function setupBackButton() {
    const btn = document.getElementById("profileBack");
    if (!btn) return;
    const ref = profileReferrer();
    if (ref) btn.href = ref;
    btn.addEventListener("click", e => {
        e.preventDefault();
        const canGoBack = history.length > 1 && (ref || location.protocol === "file:");
        if (canGoBack) {
            history.back();
            setTimeout(() => { location.href = ref || "players.html"; }, 700);
        } else {
            location.href = ref || "players.html";
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    setupBackButton();
    loadProfile();
});

const _origSetLangProfile = window.setLang;
if (typeof _origSetLangProfile === "function") {
    window.setLang = function (lang) {
        _origSetLangProfile(lang);
        renderProfile();
    };
}
