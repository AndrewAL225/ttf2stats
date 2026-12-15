let mapStats = [];
let selectedMap = null;
let mapsLoaded = false;

function renderMapGrid() {
    const grid = document.getElementById("mapGrid");
    grid.innerHTML = MAP_DATA.map(m => {
        const isActive = selectedMap === m.key;
        const name = getMapDisplayName(m);
        return `<div class="map-card ${isActive ? 'active' : ''}" onclick="selectMap('${m.key}'); scrollToDetail('mapDetail')">
            ${m.img
                ? `<img src="${m.img}" alt="${name}">`
                : `<div style="width:100%;height:100%;background:var(--border);display:flex;align-items:center;justify-content:center;color:var(--text-dim);font-size:calc(11px * var(--fs-scale, 1));font-family:var(--font-mono)">NO IMAGE</div>`}
            <div class="map-card-label">${name}</div>
        </div>`;
    }).join("");
}

async function selectMap(key, silent) {
    selectedMap = key;
    if (!silent) renderMapGrid();
    const map   = MAP_DATA.find(m => m.key === key);
    const stat  = mapStats.find(s => s.map === key);
    const count = stat ? stat.matches : 0;
    const total = mapStats.reduce((a, s) => a + s.matches, 0);
    const pct   = total > 0 ? Math.round(count / total * 100) : 0;

    let modesHtml = "";
    let speedHtml = "";
    let failed = false;

    const noModes = MAPS_WITHOUT_MODES.includes(key);
    const hiddenModes = SMALL_MAPS.includes(key) ? SMALL_MAP_HIDDEN_MODES : [];
    const [modesRes, speedRes] = await Promise.allSettled([
        noModes ? Promise.resolve(null) : apiFetch(`/api/stats/map/${key}/modes`),
        apiFetch(`/api/stats/map/${key}/speed`)
    ]);
    if (selectedMap !== key) return;

    if (modesRes.status === "fulfilled" && modesRes.value !== null) {
        const modesResp = modesRes.value;
        const MODE_ORDER = ["aitdm", "at", "cp", "lts", "ctf", "ps", "speedball", "ttdm"];
        const raw = (Array.isArray(modesResp) ? modesResp : (modesResp.modes || []))
            .map(m => ({ mode: canonMode(m.mode), matches: m.matches }));
        const modes = MODE_ORDER.filter(id => !hiddenModes.includes(id)).map(id => ({
            mode: id,
            matches: raw.filter(m => m.mode === id).reduce((a, m) => a + m.matches, 0)
        }));
        modes.push({
            mode: "other",
            matches: raw.filter(m => !MODE_ORDER.includes(m.mode)).reduce((a, m) => a + m.matches, 0)
        });
        modesHtml = `<div class="modes-in-map">
                <div class="modes-in-map-title">${t('detail_modes')}</div>
                <div class="modes-in-map-grid">
                    ${modes.map(m => {
                        const img = getModeImg(m.mode);
                        const nm = getModeName(m.mode);
                        return `<div class="mode-mini-card ${m.matches === 0 ? 'is-zero' : ''}" title="${nm}">
                            ${img ? `<img class="mode-mini-icon" src="${img}" alt="${nm}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'mode-mini-noimg',textContent:'${nm.slice(0,2)}'}))">` : `<div class="mode-mini-noimg">${nm.slice(0,2)}</div>`}
                            <div class="mode-mini-count">${fmt(m.matches)}</div>
                        </div>`;
                    }).join("")}
                </div>
            </div>`;
    } else if (modesRes.status === "rejected") {
        failed = true;
    }

    if (speedRes.status === "fulfilled") {
        const spd = speedRes.value;
        if (spd.avg_mph) {
            speedHtml = `
            <div class="detail-stat">
                <div class="detail-stat-val">${spd.avg_mph}</div>
                <div class="detail-stat-label">${t('avg_speed_mph')}</div>
            </div>
            <div class="detail-stat">
                <div class="detail-stat-val">${spd.avg_kmh}</div>
                <div class="detail-stat-label">${t('avg_speed_kmh')}</div>
            </div>`;
        }
    } else {
        failed = true;
    }

    if (silent && failed) return;

    setHtmlIfChanged(document.getElementById("mapDetail"), `
        ${map.img ? `<img class="detail-map-img" src="${map.img}" alt="${getMapDisplayName(map)}">` : ""}
        <div class="detail-header">
            <div>
                <div class="detail-title">${getMapDisplayName(map)}</div>
            </div>
        </div>
        <div class="detail-stats">
            <div class="detail-stat">
                <div class="detail-stat-val">${fmt(count)}</div>
                <div class="detail-stat-label">${t('detail_matches')}</div>
            </div>
            <div class="detail-stat">
                <div class="detail-stat-val">${pct}%</div>
                <div class="detail-stat-label">${t('detail_from')}</div>
            </div>
            ${speedHtml}
        </div>
        ${modesHtml}
    `);
}

async function loadMaps() {
    try {
        const data = await apiFetch("/api/stats/maps");
        const first = !mapsLoaded;
        mapStats = data;
        mapsLoaded = true;
        if (first) {
            renderMapGrid();
            if (MAP_DATA.length > 0) selectMap(MAP_DATA[0].key);
        } else if (selectedMap) {
            selectMap(selectedMap, true);
        }
    } catch(e) {
        if (!mapsLoaded) {
            document.getElementById("mapGrid").innerHTML = "";
            setError(document.getElementById("mapDetail"), e.message);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadMaps();
    registerAutoRefresh(loadMaps);
});

const _origSetLangMaps = window.setLang;
if (typeof _origSetLangMaps === "function") {
    window.setLang = function (lang) {
        _origSetLangMaps(lang);
        renderMapGrid();
        if (selectedMap) selectMap(selectedMap);
    };
}
