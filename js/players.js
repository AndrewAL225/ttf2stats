const PLAYERS_PAGE = 50;
const PLAYERS_MAX = 200;
const PLAYERS_CHUNK = PLAYERS_MAX;
const SEARCH_DEBOUNCE_MS = 350;
const SEARCH_MIN_LEN = 2;

let currentData = [];
let allLoaded   = false;
let playersLoaded = false;
let playersSig = "";
let searchQuery = "";
let searchResults = null;
let searchSig = "";
let searchSeq = 0;
let searchTimer = null;
let noteKey = null;
let cheatOnly = false;
let cheatersData = [];
let cheatersLoaded = false;
let cheatersSig = "";

function sortByScore(rows) {
    return [...rows].sort((a, b) =>
        (b.total_score || 0) - (a.total_score || 0) ||
        String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" })
    );
}

function renderTable(data, ranked) {
    const rows = ranked ? data : sortByScore(data);
    const wrap = document.getElementById("playersWrap");
    const html = `<div class="table-scroll"><table class="data-table">
        <thead>
            <tr class="group-row">
                <th colspan="7"></th>
                <th class="group-divider"><span class="group-label">${t('tbl_grp_bh')}</span></th>
                <th colspan="2" class="group-divider"><span class="group-label">${t('tbl_grp_at')}</span></th>
                <th colspan="2" class="group-divider"><span class="group-label">${t('tbl_grp_ctf')}</span></th>
            </tr>
            <tr>
                <th></th>
                <th>${t('tbl_pilot')}</th>
                <th>${t('tbl_matches')}</th>
                <th>${t('tbl_pkills')}</th>
                <th>${t('tbl_tkills')}</th>
                <th>${t('tbl_npc')}</th>
                <th>${t('tbl_score')}</th>
                <th class="group-divider">${t('tbl_bounty')}</th>
                <th class="group-divider">${t('tbl_hp_atk')}</th>
                <th>${t('tbl_hp_def')}</th>
                <th class="group-divider">${t('tbl_flag_cap')}</th>
                <th>${t('tbl_flag_ret')}</th>
            </tr>
        </thead>
        <tbody>${rows.map((p,i) => {
            const tag = p.clan_tag ? `<span class="tag">[${esc(p.clan_tag)}]</span> ` : "";
            const rank = ranked && p.rank ? p.rank : i + 1;
            return `<tr>
                <td class="rank">${rank}</td>
                <td class="name-cell">${p.cheater ? cheaterBadge(p.cheater_status) : ""}${tag}${playerLink(p.name)}</td>
                <td>${fmt(p.matches)}</td>
                <td class="accent-val">${fmt(p.pilot_kills)}</td>
                <td>${fmt(p.titan_kills)}</td>
                <td>${fmt(p.npc_kills)}</td>
                <td>${fmt(p.total_score)}</td>
                <td class="group-divider">${fmt(p.bounty_cash)}</td>
                <td class="group-divider">${fmt(p.hp_assault)}</td>
                <td>${fmt(p.hp_defense)}</td>
                <td class="group-divider">${fmt(p.flag_captures)}</td>
                <td>${fmt(p.flag_returns)}</td>
            </tr>`;
        }).join("")}</tbody>
    </table></div>`;
    setHtmlIfChanged(wrap, html);
}

function setNote(key) {
    noteKey = key;
    const el = document.getElementById("playersNote");
    if (!key) { el.hidden = true; el.textContent = ""; return; }
    el.textContent = t(key);
    el.hidden = false;
}

function updateLoadMore() {
    const btn = document.getElementById("loadMoreBtn");
    const show = !cheatOnly && !searchQuery && !allLoaded && currentData.length >= PLAYERS_PAGE;
    btn.style.display = show ? "inline-block" : "none";
}

function renderMain() {
    const wrap = document.getElementById("playersWrap");
    if (cheatOnly) {
        if (!cheatersLoaded) {
            wrap._lastHtml = null;
            wrap.innerHTML = `<div class="loading-state">${t("loading")}</div>`;
            return;
        }
        if (!cheatersData.length) {
            wrap._lastHtml = null;
            wrap.innerHTML = `<div class="empty-state">${t("cheat_none")}</div>`;
            return;
        }
        renderTable(cheatersData, true);
        return;
    }
    if (!currentData.length) { setEmpty(wrap); return; }
    renderTable(currentData, false);
}

function renderSearch() {
    const wrap = document.getElementById("playersWrap");
    if (!searchResults) return;
    const rows = cheatOnly ? searchResults.filter(p => p.cheater) : searchResults;
    if (!rows.length) {
        wrap._lastHtml = null;
        wrap.innerHTML = `<div class="empty-state">${t("players_search_none")}</div>`;
        return;
    }
    renderTable(rows, true);
}

async function loadCheaters() {
    try {
        const data = await apiFetch(`/api/stats/players?cheaters=1&limit=${PLAYERS_MAX}`);
        const sig = JSON.stringify(data);
        if (cheatersLoaded && sig === cheatersSig) return;
        cheatersSig = sig;
        cheatersLoaded = true;
        cheatersData = data;
        if (cheatOnly && !searchQuery) renderMain();
    } catch (e) {
        if (!cheatersLoaded) setError(document.getElementById("playersWrap"), e.message);
    }
}

function setCheatFilter(on) {
    cheatOnly = on;
    const btn = document.getElementById("cheatFilterBtn");
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
    try {
        const url = new URL(location.href);
        if (on) url.searchParams.set("cheaters", "1"); else url.searchParams.delete("cheaters");
        history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {}
    if (searchQuery) renderSearch();
    else renderMain();
    updateLoadMore();
    if (on) loadCheaters();
}

async function fetchPlayers(total) {
    const parts = [];
    for (let offset = 0; offset < total; offset += PLAYERS_CHUNK) {
        const limit = Math.min(PLAYERS_CHUNK, total - offset);
        parts.push(await apiFetch(`/api/stats/players?limit=${limit}&offset=${offset}`));
    }
    return [].concat(...parts);
}

async function loadPlayers() {
    if (searchQuery) return;
    const wrap = document.getElementById("playersWrap");
    try {
        const total = playersLoaded ? Math.min(Math.max(currentData.length, PLAYERS_PAGE), PLAYERS_MAX) : PLAYERS_PAGE;
        const data = await fetchPlayers(total);
        if (searchQuery) return;
        const sig = JSON.stringify(data);
        if (playersLoaded && sig === playersSig) return;
        playersSig = sig;
        playersLoaded = true;
        currentData = data;
        renderMain();
        updateLoadMore();
    } catch(e) {
        if (!playersLoaded) setError(wrap, e.message);
    }
}

async function loadMore() {
    const btn = document.getElementById("loadMoreBtn");
    if (allLoaded) return;
    btn.disabled = true;
    btn.textContent = t('loading');
    try {
        const data = await apiFetch(`/api/stats/players?limit=${PLAYERS_MAX - PLAYERS_PAGE}&offset=${PLAYERS_PAGE}`);
        currentData = currentData.slice(0, PLAYERS_PAGE).concat(data);
        playersSig = JSON.stringify(currentData);
        allLoaded = true;
        if (!searchQuery) renderMain();
        updateLoadMore();
    } catch(e) {
        btn.disabled = false;
        btn.textContent = t('load_more');
    }
    btn.disabled = false;
    btn.textContent = t('load_more');
}

async function runSearch(silent) {
    const input = document.getElementById("playerSearch");
    const q = input.value.trim();
    const clearBtn = document.getElementById("playerSearchClear");
    clearBtn.hidden = input.value.length === 0;
    if (!q) { exitSearch(); return; }
    if (q.length < SEARCH_MIN_LEN) {
        if (searchQuery) leaveSearchMode();
        setNote("players_search_min");
        return;
    }
    const seq = ++searchSeq;
    const wasSearching = searchQuery === q;
    searchQuery = q;
    setNote(null);
    updateLoadMore();
    const wrap = document.getElementById("playersWrap");
    if (!silent && !wasSearching) {
        wrap._lastHtml = null;
        wrap.innerHTML = `<div class="loading-state">${t("loading")}</div>`;
    }
    try {
        const data = await apiFetch("/api/stats/players/search?q=" + encodeURIComponent(q));
        if (seq !== searchSeq || searchQuery !== q) return;
        const sig = q + "|" + JSON.stringify(data);
        if (silent && sig === searchSig) return;
        searchSig = sig;
        searchResults = data;
        renderSearch();
    } catch(e) {
        if (seq !== searchSeq || searchQuery !== q) return;
        if (!silent || !searchResults) setError(wrap, e.message);
    }
}

function leaveSearchMode() {
    searchSeq++;
    searchQuery = "";
    searchResults = null;
    searchSig = "";
    if (playersLoaded) renderMain();
    updateLoadMore();
    loadPlayers();
}

function exitSearch() {
    const input = document.getElementById("playerSearch");
    const wasSearching = !!searchQuery;
    input.value = "";
    document.getElementById("playerSearchClear").hidden = true;
    setNote(null);
    if (wasSearching) leaveSearchMode();
}

function refreshPlayers() {
    if (searchQuery) return runSearch(true);
    if (cheatOnly) return loadCheaters();
    return loadPlayers();
}

document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("playerSearch");
    input.addEventListener("input", () => {
        clearTimeout(searchTimer);
        document.getElementById("playerSearchClear").hidden = input.value.length === 0;
        searchTimer = setTimeout(() => runSearch(false), SEARCH_DEBOUNCE_MS);
    });
    input.addEventListener("keydown", e => {
        if (e.key === "Enter") {
            clearTimeout(searchTimer);
            runSearch(false);
        } else if (e.key === "Escape") {
            clearTimeout(searchTimer);
            exitSearch();
        }
    });
    document.getElementById("playerSearchClear").addEventListener("click", () => {
        clearTimeout(searchTimer);
        exitSearch();
        input.focus();
    });
    document.getElementById("cheatFilterBtn").addEventListener("click", () => setCheatFilter(!cheatOnly));
    if (new URLSearchParams(location.search).get("cheaters") === "1") setCheatFilter(true);
    loadPlayers();
    registerAutoRefresh(refreshPlayers);
});

const _origSetLangPlayers = window.setLang;
if (typeof _origSetLangPlayers === "function") {
    window.setLang = function (lang) {
        _origSetLangPlayers(lang);
        if (noteKey) setNote(noteKey);
        if (searchQuery) renderSearch();
        else if (currentData.length) renderMain();
    };
}
