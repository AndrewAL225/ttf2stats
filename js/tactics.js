
const TACTICS = [
    { key: "cloak",       img: "img/tactics/Tacbanner_cloak.webp", pilot: "img/pilots/cloak.webp" },
    { key: "pulse_blade", img: "img/tactics/Tacbanner_pulseblade.webp", pilot: "img/pilots/pulse_blade.webp" },
    { key: "grapple",     img: "img/tactics/Tacbanner_grapple.webp", pilot: "img/pilots/grapple.webp" },
    { key: "stim",        img: "img/tactics/Tacbanner_stim.webp", pilot: "img/pilots/stim.webp" },
    { key: "a-wall",      img: "img/tactics/Tacbanner_awall.webp", pilot: "img/pilots/a-wall.webp" },
    { key: "phase_shift", img: "img/tactics/Tacbanner_phaseshift.webp", pilot: "img/pilots/phase_shift.webp" },
    { key: "holo_pilot",  img: "img/tactics/Tacbanner_holopilot.webp", pilot: "img/pilots/holo_pilot.webp" },
];

function tacticDisplayName(key) {
    return getTacticName(key);
}

let tacticStats = [];
let selectedTactic = null;

function renderTacticGrid() {
    const grid = document.getElementById("tacticGrid");
    grid.innerHTML = TACTICS.map(tac => {
        return `<div class="tactic-card ${selectedTactic === tac.key ? 'active' : ''}" onclick="selectTactic('${tac.key}'); scrollToDetail('tacticDetail')">
            <img src="${tac.img}" alt="${tacticDisplayName(tac.key)}">
        </div>`;
    }).join("");
}

function tacticNumbers(key) {
    const stat  = tacticStats.find(s => s.tactic_used === key);
    const count = stat ? stat.count : 0;
    const total = tacticStats.reduce((a, s) => a + s.count, 0);
    const pct   = total > 0 ? Math.round(count / total * 100) : 0;
    return { count, pct };
}

function updateTacticStats() {
    if (!selectedTactic) return;
    const { count, pct } = tacticNumbers(selectedTactic);
    const detail = document.getElementById("tacticDetail");
    const countEl = detail.querySelector('[data-stat="count"]');
    const pctEl = detail.querySelector('[data-stat="pct"]');
    if (countEl) countEl.textContent = fmt(count);
    if (pctEl) pctEl.textContent = pct + "%";
}

function selectTactic(key) {
    selectedTactic = key;
    renderTacticGrid();
    const tac   = TACTICS.find(x => x.key === key);
    const { count, pct } = tacticNumbers(key);

    const desc = getTacticDesc(key);
    const pilotHtml = tac.pilot
        ? `<img class="pilot-anim" src="${tac.pilot}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'pilot-soon',textContent:t('pilot_soon')}))">`
        : `<div class="pilot-soon">${t('pilot_soon')}</div>`;

    document.getElementById("tacticDetail").innerHTML = `
        <div class="tactic-info">
            <div class="detail-header">
                <img class="detail-img-wide" src="${tac.img}" alt="${tacticDisplayName(key)}">
                <div><div class="detail-title">${tacticDisplayName(key)}</div></div>
            </div>
            <div class="detail-stats">
                <div class="detail-stat">
                    <div class="detail-stat-val" data-stat="count">${fmt(count)}</div>
                    <div class="detail-stat-label">${t('tbl_matches')}</div>
                </div>
                <div class="detail-stat">
                    <div class="detail-stat-val" data-stat="pct">${pct}%</div>
                    <div class="detail-stat-label">${t('detail_from')}</div>
                </div>
            </div>
            ${desc ? `<div class="tactic-desc">${desc}</div>` : ""}
        </div>
        <div class="pilot-stage">${pilotHtml}</div>
    `;
}

let _weaponsRaw = null;

function renderWeapons() {
    const wrap = document.getElementById("weaponsWrap");
    if (!wrap || !_weaponsRaw) return;
    const stats = buildWeaponStats(_weaponsRaw);

    const sorted = [...stats].sort((a, b) => {
        if (b.total !== a.total) return b.total - a.total;
        return a.en.localeCompare(b.en, "en");
    });

    const top5Rank = {};
    for (let i = 0; i < 5 && i < sorted.length; i++) {
        if (sorted[i].total > 0) top5Rank[sorted[i].id] = i + 1;
    }

    wrap.innerHTML = `<div class="weapons-grid">${sorted.map(w => {
        const rank = top5Rank[w.id];
        return `<div class="weapon-cell${rank ? " top5" : ""}">
            ${rank ? `<span class="weapon-badge">TOP ${rank}</span>` : ""}
            <div class="weapon-info">
                <span class="weapon-name">${getWeaponCatalogName(w)}</span>
                <span class="weapon-cat">${getWeaponCategoryName(w.category)}</span>
            </div>
            <span class="weapon-count">${fmt(w.total)}</span>
        </div>`;
    }).join("")}</div>`;
}

async function loadWeapons() {
    const wrap = document.getElementById("weaponsWrap");
    try {
        const data = await apiFetchChanged("weapons", "/api/stats/weapons");
        if (!data) return;
        _weaponsRaw = data;
        renderWeapons();
    } catch(e) {
        if (!_weaponsRaw) setError(wrap, e.message);
    }
}

async function loadTactics() {
    try {
        const data = await apiFetchChanged("tactics", "/api/stats/tactics");
        if (!data) return;
        tacticStats = data;
        if (!selectedTactic && TACTICS.length > 0) {
            renderTacticGrid();
            selectTactic(TACTICS[0].key);
        } else {
            updateTacticStats();
        }
    } catch(e) {
        if (!selectedTactic) {
            document.getElementById("tacticGrid").innerHTML = "";
            setError(document.getElementById("tacticDetail"), e.message);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadTactics();
    loadWeapons();
    registerAutoRefresh(loadTactics);
    registerAutoRefresh(loadWeapons);
});

const _origSetLangTactics = window.setLang;
if (typeof _origSetLangTactics === "function") {
    window.setLang = function (lang) {
        _origSetLangTactics(lang);
        renderWeapons();
        renderTacticGrid();
        if (selectedTactic) selectTactic(selectedTactic);
    };
}
