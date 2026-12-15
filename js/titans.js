const TITANS = [
    { key: "ion",       name: "Ion",       img: "img/titans/IonIcon.webp", anim: "img/titans/ion.webp" },
    { key: "scorch",    name: "Scorch",    img: "img/titans/ScorchIcon.webp", anim: "img/titans/scorch.webp" },
    { key: "northstar", name: "Northstar", img: "img/titans/NorthstarIcon.webp", anim: "img/titans/northstar.webp" },
    { key: "ronin",     name: "Ronin",     img: "img/titans/RoninIcon.webp", anim: "img/titans/ronin.webp" },
    { key: "tone",      name: "Tone",      img: "img/titans/ToneIcon.webp", anim: "img/titans/tone.webp" },
    { key: "legion",    name: "Legion",    img: "img/titans/LegionIcon.webp", anim: "img/titans/legion.webp" },
    { key: "monarch",   name: "Monarch",   img: "img/titans/MonarchIcon.webp", anim: "img/titans/monarch.webp" },
];

let titanStats = [];
let selectedTitan = null;

function renderTitanList() {
    const list = document.getElementById("titanList");
    list.innerHTML = TITANS.map(t => {
        const stat  = titanStats.find(s => s.titan_used === t.key);
        const count = stat ? stat.count : 0;
        return `<div class="titan-item ${selectedTitan === t.key ? 'active' : ''}" data-titan="${t.key}" onclick="selectTitan('${t.key}'); scrollToDetail('titanDetail')">
            <img src="${t.img}" alt="${t.name}">
            <div class="titan-item-info">
                <div class="titan-item-name">${getTitanName(t.key)}</div>
                <div class="titan-item-count">${fmt(count)}</div>
            </div>
        </div>`;
    }).join("");
}

function titanNumbers(key) {
    const stat  = titanStats.find(s => s.titan_used === key);
    const count = stat ? stat.count : 0;
    const total = titanStats.reduce((a, s) => a + s.count, 0);
    const pct   = total > 0 ? Math.round(count / total * 100) : 0;
    return { count, pct };
}

function updateTitanStats() {
    document.querySelectorAll("#titanList .titan-item[data-titan]").forEach(item => {
        const stat = titanStats.find(s => s.titan_used === item.dataset.titan);
        const el = item.querySelector(".titan-item-count");
        const text = fmt(stat ? stat.count : 0);
        if (el && el.textContent !== text) el.textContent = text;
    });
    if (!selectedTitan) return;
    const { count, pct } = titanNumbers(selectedTitan);
    const detail = document.getElementById("titanDetail");
    const countEl = detail.querySelector('[data-stat="count"]');
    const pctEl = detail.querySelector('[data-stat="pct"]');
    if (countEl) countEl.textContent = fmt(count);
    if (pctEl) pctEl.textContent = pct + "%";
}

function selectTitan(key) {
    selectedTitan = key;
    renderTitanList();
    const titan = TITANS.find(t => t.key === key);
    const { count, pct } = titanNumbers(key);

    const animHtml = titan.anim
        ? `<img class="titan-anim" style="${titanFitStyle(titan.key, 'stage')}" src="${titan.anim}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'pilot-soon',textContent:t('titan_soon')}))">`
        : `<div class="pilot-soon">${t('titan_soon')}</div>`;

    document.getElementById("titanDetail").innerHTML = `
        <div class="titan-panel">
        <div class="titan-info">
        <div class="detail-header">
            <img class="detail-img" src="${titan.img}" alt="${titan.name}">
            <div>
                <div class="detail-title">${getTitanName(titan.key)}</div>
            </div>
        </div>
        ${getTitanDesc(titan.key) ? `<div class="tactic-desc">${getTitanDesc(titan.key)}</div>` : ""}
        <div class="detail-stats">
            <div class="detail-stat">
                <div class="detail-stat-val" data-stat="count">${fmt(count)}</div>
                <div class="detail-stat-label">${t('detail_matches')}</div>
            </div>
            <div class="detail-stat">
                <div class="detail-stat-val" data-stat="pct">${pct}%</div>
                <div class="detail-stat-label">${t('detail_from')}</div>
            </div>
        </div>
        </div>
        <div class="titan-stage">${animHtml}</div>
        </div>
    `;
}

async function loadTitans() {
    try {
        const data = await apiFetchChanged("titans", "/api/stats/titans");
        if (!data) return;
        titanStats = data;
        if (!selectedTitan && TITANS.length > 0) {
            renderTitanList();
            selectTitan(TITANS[0].key);
        } else {
            updateTitanStats();
        }
    } catch(e) {
        if (!selectedTitan) {
            document.getElementById("titanList").innerHTML = "";
            setError(document.getElementById("titanDetail"), e.message);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadTitans();
    registerAutoRefresh(loadTitans);
});

const _origSetLangTitans = window.setLang;
if (typeof _origSetLangTitans === "function") {
    window.setLang = function (lang) {
        _origSetLangTitans(lang);
        if (selectedTitan) selectTitan(selectedTitan);
    };
}
