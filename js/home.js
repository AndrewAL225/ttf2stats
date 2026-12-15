let _highlightsData = null;
let _recentData = null;

function absImg(path) {
    if (!path) return path;
    try {
        return new URL(path, document.baseURI).href;
    } catch (e) {
        return path;
    }
}

function timeAgo(unixSeconds) {
    const diffSec = Math.max(0, Math.floor(Date.now() / 1000) - unixSeconds);
    if (diffSec < 60) return t("time_just_now");
    const min = Math.floor(diffSec / 60);
    if (min < 60) return min + " " + t("time_min_ago");
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return hrs + " " + t("time_hour_ago");
    const days = Math.floor(hrs / 24);
    return days + " " + t("time_day_ago");
}

function hlIconOrImg(imgSrc, fallbackChar, isLogo) {
    if (imgSrc) {
        return isLogo
            ? `<div class="hl-icon-logo-wrap"><img class="hl-icon-logo" src="${imgSrc}" alt=""></div>`
            : `<img class="hl-icon" src="${imgSrc}" alt="">`;
    }
    return `<div class="hl-icon-txt">${fallbackChar}</div>`;
}

function renderHighlights() {
    const wrap = document.getElementById("heroHighlights");
    if (!wrap || !_highlightsData) return;
    const { top_player, top_map, top_mode, top_infantry_killer, top_titan_killer } = _highlightsData;

    const playerCard = top_player
        ? `<div class="hl-card hl-player">
            ${hlIconOrImg("img/icons/pilot.png", "★", true)}
            <div class="hl-body">
                <div class="hl-label">${t("hl_top_player")}</div>
                <div class="hl-value" data-fk="hl-player-name">${top_player.clan_tag ? `<span class="tag">[${esc(top_player.clan_tag)}]</span> ` : ""}${playerLink(top_player.name)}</div>
                <div class="hl-sub"><span class="accent-val" data-fk="hl-player-val">${fmt(top_player.matches)}</span> ${t("hl_top_player_sub")}</div>
            </div>
        </div>`
        : emptyHlCard(t("hl_top_player"), "hl-player");

    const mapInfo = top_map ? getMapInfo(top_map.map) : null;
    const mapCard = top_map
        ? `<div class="hl-card hl-map">
            ${hlIconOrImg(mapInfo.img, "🗺")}
            <div class="hl-body">
                <div class="hl-label">${t("hl_top_map")}</div>
                <div class="hl-value" data-fk="hl-map-name">${getMapDisplayName(mapInfo)}</div>
                <div class="hl-sub"><span class="accent-val" data-fk="hl-map-val">${top_map.pct}%</span> ${t("hl_pct_of_all")}</div>
            </div>
        </div>`
        : emptyHlCard(t("hl_top_map"), "hl-map");

    const modeImg = top_mode ? getModeImg(top_mode.mode) : null;
    const modeCard = top_mode
        ? `<div class="hl-card hl-mode">
            ${hlIconOrImg(modeImg, "⬢")}
            <div class="hl-body">
                <div class="hl-label">${t("hl_top_mode")}</div>
                <div class="hl-value" data-fk="hl-mode-name">${getModeName(top_mode.mode)}</div>
                <div class="hl-sub"><span class="accent-val" data-fk="hl-mode-val">${top_mode.pct}%</span> ${t("hl_pct_of_all")}</div>
            </div>
        </div>`
        : emptyHlCard(t("hl_top_mode"), "hl-mode");

    function killerCard(data, labelKey, posClass, modeKey) {
        const fk = "hl-" + labelKey;
        if (!data) return emptyHlCard(t(labelKey), posClass);
        return `<div class="hl-card ${posClass}">
            ${hlIconOrImg(getModeImg(modeKey), "⬢")}
            <div class="hl-body">
                <div class="hl-label">${t(labelKey)}</div>
                <div class="hl-value" data-fk="${fk}-name">${data.clan_tag ? `<span class="tag">[${esc(data.clan_tag)}]</span> ` : ""}${playerLink(data.name)}</div>
                <div class="hl-sub"><span class="accent-val" data-fk="${fk}-val">${fmt(data.value)}</span> ${t("podium_kills")}</div>
            </div>
        </div>`;
    }

    const infantryCard = killerCard(top_infantry_killer, "podium_npc_killer", "", "aitdm");
    const titanKillerCard = killerCard(top_titan_killer, "podium_titan_killer", "", "lts");

    const firstPaint = !wrap._painted;
    wrap._painted = true;
    swapHtml(wrap, playerCard + mapCard + modeCard);
    const killerWrap = document.getElementById("killerCards");
    if (killerWrap) swapHtml(killerWrap, infantryCard + titanKillerCard);
    if (firstPaint && motionAllowed()) {
        [wrap, killerWrap].forEach(box => {
            if (!box) return;
            box.classList.add("is-entering");
            setTimeout(() => box.classList.remove("is-entering"), 1400);
        });
    }
}

function emptyHlCard(label, posClass) {
    return `<div class="hl-card ${posClass}">
        ${hlIconOrImg(null, "?")}
        <div class="hl-body">
            <div class="hl-label">${label}</div>
            <div class="hl-value" style="color:var(--text-dim)">${t("hl_no_data")}</div>
        </div>
    </div>`;
}

function computeScore(p) {
    return p.pilot_kills * 5 + p.titan_kills * 10 + p.npc_kills * 1;
}

const COLUMN_DEFS = {
    pilot: { headKey: "recent_col_pilot", fullKey: "recent_col_pilot_full", value: p => p.pilot_kills },
    titan: { headKey: "recent_col_titan", fullKey: "recent_col_titan_full", value: p => p.titan_kills },
    npc:   { headKey: "recent_col_inf",   fullKey: "recent_col_inf_full",   value: p => p.npc_kills },
    score: { headKey: "recent_col_score", fullKey: "recent_col_score_full", value: p => computeScore(p) },
    kills: { headKey: "recent_col_kills", fullKey: "recent_col_kills_full", value: p => (p.pilot_kills || 0) + (p.titan_kills || 0) },
    deaths: { headKey: "recent_col_deaths", fullKey: "recent_col_deaths_full", value: p => p.deaths },
    damage: { headKey: "recent_col_damage", fullKey: "recent_col_damage_full", value: p => p.damage },
    flags: { headKey: "recent_col_flags", fullKey: "recent_col_flags_full", value: p => p.flag_captures },
    assault: { headKey: "recent_col_assault", fullKey: "recent_col_assault_full", value: p => p.hp_assault },
    defense: { headKey: "recent_col_defense", fullKey: "recent_col_defense_full", value: p => p.hp_defense },
    cash: { headKey: "recent_col_cash", fullKey: "recent_col_cash_full", value: p => p.bounty_cash },
    flag_cap: { headKey: "recent_col_flag_cap", fullKey: "recent_col_flag_cap_full", value: p => p.flag_captures },
    flag_ret: { headKey: "recent_col_flag_ret", fullKey: "recent_col_flag_ret_full", value: p => p.flag_returns },
};

const MODE_COLUMNS = {
    aitdm: ["pilot", "titan", "npc", "score"],
    at:    ["cash", "pilot"],
    cp:    ["assault", "defense", "pilot"],
    ctf:   ["flag_cap", "flag_ret", "pilot"],
    ttdm:  ["kills", "deaths", "damage"],
    ps:    ["pilot", "score"],
    lts:   ["kills", "deaths", "damage"],
    speedball: ["kills", "flags", "deaths"],
};

function getModeColumns(mode) {
    return MODE_COLUMNS[canonMode(mode)] || ["pilot", "titan", "npc", "score"];
}

function renderStatsHead(cols) {
    return `<div class="recent-table-head">
        <span class="rt-name"></span>
        ${cols.map(id => `<span class="rt-col" title="${t(COLUMN_DEFS[id].fullKey)}">${t(COLUMN_DEFS[id].headKey)}</span>`).join("")}
    </div>`;
}

function formatCell(value, id) {
    if (value === null || value === undefined) return "–";
    if (id === "assault" || id === "defense" || id === "cash" || id === "flag_cap" || id === "flag_ret" || id === "damage" || id === "flags") return String(value);
    return fmt(value);
}

function nameCompare(a, b) {
    return String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" });
}

function playerSorter(cols) {
    if (cols.includes("assault") && cols.includes("defense")) {
        return (a, b) => (((b.hp_assault || 0) + (b.hp_defense || 0)) - ((a.hp_assault || 0) + (a.hp_defense || 0))) || nameCompare(a, b);
    }
    if (cols.includes("flag_cap") && cols.includes("flag_ret")) {
        return (a, b) => (((b.flag_captures || 0) + (b.flag_returns || 0)) - ((a.flag_captures || 0) + (a.flag_returns || 0))) || nameCompare(a, b);
    }
    if (cols.includes("cash")) {
        return (a, b) => ((b.bounty_cash || 0) - (a.bounty_cash || 0)) || nameCompare(a, b);
    }
    if (cols.includes("kills")) {
        return (a, b) => {
            const ak = (a.pilot_kills || 0) + (a.titan_kills || 0);
            const bk = (b.pilot_kills || 0) + (b.titan_kills || 0);
            return (bk - ak) || nameCompare(a, b);
        };
    }
    return (a, b) => (computeScore(b) - computeScore(a)) || nameCompare(a, b);
}

function renderPlayerRow(p, cols, mk) {
    return `<div class="recent-table-row">
        <span class="rt-name">${p.cheater ? cheaterBadge(p.cheater_status) : ""}${p.clan_tag ? `<span class="tag">[${esc(p.clan_tag)}]</span> ` : ""}${playerLink(p.name)}</span>
        ${cols.map(id => `<span class="rt-col${id === "score" ? " rt-score" : ""}" data-fk="${esc(mk + "|" + p.name + "|" + id)}">${formatCell(COLUMN_DEFS[id].value(p), id)}</span>`).join("")}
    </div>`;
}

const RECENT_TEAM_ROWS = 6;

function renderTeamTable(players, cols, mk) {
    const sorted = [...players].sort(playerSorter(cols));
    const hidden = Math.max(sorted.length - RECENT_TEAM_ROWS, 0);
    sorted.length = Math.min(sorted.length, RECENT_TEAM_ROWS);
    const colClass = "cols-" + cols.length;
    if (!sorted.length) {
        return `<div class="recent-table ${colClass}"><div class="recent-table-row"><span class="rt-name" style="color:var(--text-dim)">—</span></div></div>`;
    }
    const more = hidden ? `<div class="recent-more">${t("recent_more").replace("{n}", hidden)}</div>` : "";
    return `<div class="recent-table ${colClass}">${renderStatsHead(cols)}${sorted.map(p => renderPlayerRow(p, cols, mk)).join("")}${more}</div>`;
}

function renderRecentMatches() {
    const wrap = document.getElementById("recentList");
    if (!wrap || !_recentData) return;

    if (!_recentData.length) {
        setEmpty(wrap);
        wrap.querySelector(".empty-state").textContent = t("recent_empty");
        return;
    }

    const html = _recentData.map(m => {
        const mk = matchKeyOf(m);
        const mapInfo = getMapInfo(m.map);
        const cols = getModeColumns(m.mode);
        const bg = mapInfo.img ? mapInfo.img : "";

        return `<div class="recent-match" data-mk="${esc(mk)}" style="--bg-img:url('${absImg(bg)}')">
            <div class="recent-match-bg"></div>
            <div class="recent-match-overlay"></div>
            <div class="recent-match-content">
                <div class="recent-match-top">
                    <div class="recent-meta">
                        <div class="recent-map">${getMapDisplayName(mapInfo)}</div>
                        <div class="recent-mode">${getModeName(m.mode)}</div>
                    </div>
                    <div class="recent-time" data-ts="${m.ended_at}"></div>
                </div>
                <div class="recent-teams">
                    <div class="recent-team">
                        <div class="recent-team-title">${t("recent_team_a")}</div>
                        ${renderTeamTable(m.team_a, cols, mk)}
                    </div>
                    <div class="recent-vs">VS</div>
                    <div class="recent-team">
                        <div class="recent-team-title">${t("recent_team_b")}</div>
                        ${renderTeamTable(m.team_b, cols, mk)}
                    </div>
                </div>
            </div>
        </div>`;
    }).join("");
    const knownKeys = wrap._knownMatches;
    const currentKeys = _recentData.map(matchKeyOf);
    const changed = setHtmlIfChanged(wrap, html);
    wrap._knownMatches = new Set(currentKeys);
    if (changed && motionAllowed()) {
        if (!knownKeys) {
            wrap.classList.add("is-entering");
            setTimeout(() => wrap.classList.remove("is-entering"), 1600);
        } else {
            wrap.querySelectorAll(".recent-match[data-mk]").forEach(el => {
                if (!knownKeys.has(el.dataset.mk)) flashEl(el, "is-fresh");
            });
        }
    }
    refreshRecentTimes();
}

function matchKeyOf(m) {
    return [m.id !== undefined ? m.id : "", m.ended_at, m.map, m.mode].join("-");
}

function refreshRecentTimes() {
    document.querySelectorAll(".recent-time[data-ts]").forEach(el => {
        const text = timeAgo(Number(el.dataset.ts));
        if (el.textContent !== text) el.textContent = text;
    });
}

async function loadHighlights() {
    try {
        const data = await apiFetchChanged("highlights", "/api/stats/highlights");
        if (!data) return;
        _highlightsData = data;
        renderHighlights();
    } catch (e) {}
}

let _cheaterMap = null;
let _cheaterMapAt = 0;
let _cheaterFetch = null;
let _apiCheaterFlags = null;

const CHEATER_MAP_TTL_MS = 120000;

function cheaterMapFresh() {
    return _cheaterMap !== null && (Date.now() - _cheaterMapAt) < CHEATER_MAP_TTL_MS;
}

function fetchCheaterMap(force) {
    if (!force && cheaterMapFresh()) return Promise.resolve(_cheaterMap);
    if (!_cheaterFetch) {
        _cheaterFetch = apiFetch("/api/stats/players?cheaters=1&limit=1000")
            .then(rows => {
                _cheaterMap = new Map((rows || []).map(r => [String(r.name).toLowerCase(), r.cheater_status || "confirmed"]));
                _cheaterMapAt = Date.now();
                return _cheaterMap;
            })
            .catch(() => _cheaterMap)
            .finally(() => { _cheaterFetch = null; });
    }
    return _cheaterFetch;
}

async function applyCheaterFlags(matches, force) {
    if (!matches || !matches.length) return false;
    if (_apiCheaterFlags === null) {
        const players = matches.flatMap(m => [...(m.team_a || []), ...(m.team_b || [])]);
        _apiCheaterFlags = players.length > 0 && players.every(p => p.cheater !== undefined);
    }
    if (_apiCheaterFlags) return false;
    const map = await fetchCheaterMap(force);
    if (!map) return false;
    let changed = false;
    matches.forEach(m => {
        [...(m.team_a || []), ...(m.team_b || [])].forEach(p => {
            const status = map.get(String(p.name).toLowerCase());
            const isCheater = status !== undefined;
            const nextStatus = status || null;
            if (p.cheater !== isCheater || p.cheater_status !== nextStatus) changed = true;
            p.cheater = isCheater;
            p.cheater_status = nextStatus;
        });
    });
    return changed;
}

async function loadRecentMatches() {
    const wrap = document.getElementById("recentList");
    try {
        const data = await apiFetchChanged("recent", "/api/stats/recent?limit=6");
        if (!data) {
            refreshRecentTimes();
            applyCheaterFlags(_recentData).then(changed => { if (changed) renderRecentMatches(); });
            return;
        }
        _recentData = data;
        renderRecentMatches();
        applyCheaterFlags(data, true).then(changed => { if (changed) renderRecentMatches(); });
    } catch (e) {
        if (wrap && !_recentData) setError(wrap, e.message);
    }
}

let _tacticsData = null;
let _titansData = null;

function animBBox(animSrc) {
    const m = animSrc && animSrc.match(/img\/(pilots|titans)\/([a-z_-]+)\.webp$/);
    if (!m || typeof ANIM_BBOX === "undefined") return null;
    return ANIM_BBOX[m[1] + "/" + m[2]] || null;
}

function podiumPlace(rank, imgSrc, name, valueText, animSrc, fitStyle) {
    let visual = "";
    if (animSrc) {
        const fallback = imgSrc || "";
        const bb = animBBox(animSrc);
        const cls = "podium-anim";
        const extra = bb ? ` data-bb="${bb.join(",")}"` : "";
        const style = fitStyle || "";
        visual = `<img class="${cls}" style="${style}"${extra} data-fallback="${fallback}" src="${animSrc}" alt="" loading="lazy" onerror="fallbackPodiumAnim(this)">`;
    } else if (imgSrc) {
        visual = `<img class="podium-icon" src="${imgSrc}" alt="">`;
    }
    return `<div class="podium-place place-${rank}">
        ${visual}
        <div class="podium-medal">${rank}</div>
        <div class="podium-name">${name}</div>
        <div class="podium-value">${valueText}</div>
        <div class="podium-bar"></div>
    </div>`;
}

function fallbackPodiumAnim(el) {
    const fb = el.dataset.fallback;
    if (!fb) { el.remove(); return; }
    const img = document.createElement("img");
    img.className = "podium-icon";
    img.alt = "";
    img.src = fb;
    el.replaceWith(img);
}

function layoutPodiumFigures(root) {
    const narrow = window.innerWidth <= 600;
    const base = [230, 162, 148];
    root.querySelectorAll(".podium-anim[data-bb]").forEach(el => {
        if (narrow) return;
        el.classList.remove("is-fit");
        ["--fig", "--ar", "--fh", "--fb", "--fcx", "--fshift"].forEach(p => el.style.removeProperty(p));
    });
    if (!narrow) return;
    root.querySelectorAll(".podium").forEach(pod => {
        const items = [...pod.querySelectorAll(".podium-place")].map(pl => ({
            pl,
            el: pl.querySelector(".podium-anim[data-bb]"),
            rank: Number((pl.className.match(/place-(\d)/) || [])[1] || 3),
        })).sort((a, b) => a.rank - b.rank);
        let prev = Infinity;
        items.forEach(it => {
            if (!it.el || !it.el.dataset.bb) return;
            const [ar, x0, y0, x1, y1] = it.el.dataset.bb.split(",").map(Number);
            const fh = y1 - y0, fw = x1 - x0;
            let fig = base[Math.min(it.rank, 3) - 1];
            const w = it.pl.clientWidth || 100;
            const widthK = it.rank === 1 ? 1.15 : 1.0;
            fig = Math.min(fig, widthK * w * fh / (ar * fw));
            fig = Math.min(fig, prev * 0.95);
            prev = fig;
            it.el.classList.add("is-fit");
            it.el.style.setProperty("--fshift", "0px");
            it.el.style.setProperty("--fig", fig.toFixed(1) + "px");
            it.el.style.setProperty("--ar", String(ar));
            it.el.style.setProperty("--fh", String(fh));
            it.el.style.setProperty("--fb", String(1 - y1));
            it.el.style.setProperty("--fcx", String((x0 + x1) / 2));
        });
    });
    root.querySelectorAll(".podium").forEach(pod => {
        const card = pod.closest(".podium-card") || pod.parentElement;
        const cr = card.getBoundingClientRect();
        pod.querySelectorAll(".podium-anim.is-fit").forEach(el => {
            const [, x0, , x1] = el.dataset.bb.split(",").map(Number);
            const r = el.getBoundingClientRect();
            const left = r.left + x0 * r.width;
            const right = r.left + x1 * r.width;
            const pad = 12;
            let shift = 0;
            if (right > cr.right - pad) shift = cr.right - pad - right;
            if (left + shift < cr.left + pad) shift = cr.left + pad - left;
            el.style.setProperty("--fshift", shift.toFixed(1) + "px");
        });
    });
}

let _podiumResizeTimer = null;
window.addEventListener("resize", () => {
    clearTimeout(_podiumResizeTimer);
    _podiumResizeTimer = setTimeout(() => {
        const wrap = document.getElementById("collectionPodiums");
        if (wrap) layoutPodiumFigures(wrap);
    }, 150);
});

function podiumCard(titleKey, items, footerHref, footerKey, extraClass) {
    const footer = footerHref
        ? `<div class="podium-card-footer"><a href="${footerHref}" class="btn-secondary">${t(footerKey)}</a></div>`
        : "";
    if (!items || !items.length) {
        return `<div class="podium-card">
            <div class="podium-card-title">${t(titleKey)}</div>
            <div class="empty-state">${t("podium_no_data")}</div>
            ${footer}
        </div>`;
    }
    const ranked = items.slice(0, 3);
    const places = ranked.map((it, i) => podiumPlace(i + 1, it.img, it.name, it.value, it.anim, it.fit)).join("");
    return `<div class="podium-card ${extraClass || ""}">
        <div class="podium-card-title">${t(titleKey)}</div>
        <div class="podium">${places}</div>
        ${footer}
    </div>`;
}

function renderCollectionPodiums() {
    const wrap = document.getElementById("collectionPodiums");
    if (!wrap || !_tacticsData || !_titansData) return;

    const tacticItems = _tacticsData.filter(r => Object.hasOwn(TACTIC_NAMES, r.tactic_used)).slice(0, 3).map(r => ({
        img: getTacticImg(r.tactic_used),
        anim: `img/pilots/${r.tactic_used}.webp`,
        name: getTacticName(r.tactic_used),
        value: fmt(r.count) + " " + t("podium_uses"),
    }));
    const titanItems = _titansData.filter(r => Object.hasOwn(TITAN_NAMES, String(r.titan_used).toLowerCase())).slice(0, 3).map(r => ({
        img: getTitanImg(r.titan_used),
        anim: `img/titans/${r.titan_used}.webp`,
        fit: titanFitStyle(r.titan_used, "pod"),
        name: getTitanName(r.titan_used),
        value: fmt(r.count) + " " + t("podium_uses"),
    }));

    const sig = currentLang + "|" + tacticItems.map(i => i.name).join(",") + "|" + titanItems.map(i => i.name).join(",");
    const values = tacticItems.concat(titanItems).map(i => i.value);
    const valueEls = wrap.querySelectorAll(".podium-value");
    if (wrap._podiumSig === sig && valueEls.length === values.length) {
        valueEls.forEach((el, i) => setTextFlash(el, values[i]));
        return;
    }
    wrap._podiumSig = sig;
    wrap.innerHTML =
        podiumCard("podium_top_tactics", tacticItems, "tactics.html", "btn_view_tactics", "podium-big") +
        podiumCard("podium_top_titans", titanItems, "titans.html", "btn_view_titans", "podium-big");
    layoutPodiumFigures(wrap);
    if (!wrap._painted && motionAllowed()) {
        wrap.classList.add("is-entering");
        setTimeout(() => wrap.classList.remove("is-entering"), 1600);
    }
    wrap._painted = true;
}

async function loadSummary() {
    const collectionWrap = document.getElementById("collectionPodiums");
    const [tac, tit] = await Promise.allSettled([
        apiFetchChanged("home_tactics", "/api/stats/tactics"),
        apiFetchChanged("home_titans", "/api/stats/titans"),
    ]);
    let changed = false;
    if (tac.status === "fulfilled" && tac.value) { _tacticsData = tac.value; changed = true; }
    if (tit.status === "fulfilled" && tit.value) { _titansData = tit.value; changed = true; }
    if (changed) renderCollectionPodiums();
    if (!_tacticsData || !_titansData) {
        const failed = tac.status === "rejected" ? tac : tit.status === "rejected" ? tit : null;
        if (failed && collectionWrap) {
            collectionWrap._podiumSig = null;
            setError(collectionWrap, failed.reason.message);
        }
    }
}

const _origSetLang = window.setLang;
if (typeof _origSetLang === "function") {
    window.setLang = function (lang) {
        _origSetLang(lang);
        renderHighlights();
        renderRecentMatches();
        renderCollectionPodiums();
    };
}

document.addEventListener("DOMContentLoaded", () => {
    loadHighlights();
    loadRecentMatches();
    loadSummary();
    registerAutoRefresh(loadHighlights);
    registerAutoRefresh(loadRecentMatches);
    registerAutoRefresh(loadSummary);
});

async function loadOnlineNow() {
    const pill = document.getElementById("onlinePill");
    if (!pill) return;
    try {
        const data = await apiFetch("/api/online/now");
        if (data.players && !data.stale) {
            setTextFlash(document.getElementById("onlineCount"), fmt(data.players));
            pill.hidden = false;
        } else {
            pill.hidden = true;
        }
    } catch (e) {
        pill.hidden = true;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadOnlineNow();
    registerAutoRefresh(loadOnlineNow);
});
