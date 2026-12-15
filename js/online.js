const TZ_KEY = "tf2stats_tz";

let onlineRange = "day";
let liveData = null;
let currentOnline = null;
let monthsData = [];
let openedMonth = null;
let openedMonthData = null;
let selectedDay = null;
let daysWithData = new Map();
let calMonth = null;
let tzChoice = "0";
let lastDayKey = null;
let lastMonthKey = null;

function pad2(n) { return String(n).padStart(2, "0"); }

function autoTzMinutes() {
    const m = -new Date().getTimezoneOffset();
    return Math.max(-720, Math.min(840, m));
}

function tzMinutes() {
    return tzChoice === "auto" ? autoTzMinutes() : Number(tzChoice);
}

function tzOff() { return tzMinutes() * 60; }

function tzName(minutes) {
    const sign = minutes < 0 ? "-" : "+";
    const abs = Math.abs(minutes);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return "GMT" + sign + h + (m ? ":" + pad2(m) : "");
}

function tzLabel() { return tzName(tzMinutes()); }

function tzQuery() { return "tz=" + tzMinutes(); }

function shifted(ts) { return new Date((ts + tzOff()) * 1000); }

function loadTzChoice() {
    let saved = null;
    try { saved = localStorage.getItem(TZ_KEY); } catch (e) {}
    tzChoice = saved === "auto" ? "auto" : "0";
}

function saveTzChoice() {
    try { localStorage.setItem(TZ_KEY, tzChoice); } catch (e) {}
}

function tzZoneName() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; }
}

function updateTzUi() {
    const text = document.getElementById("tzText");
    const check = document.getElementById("tzCheck");
    const zone = tzChoice === "auto" ? tzZoneName() : "";
    if (text) text.textContent = t("online_tz_time").replace("{tz}", tzLabel() + (zone ? " (" + zone + ")" : ""));
    if (check) check.checked = tzChoice === "auto";
}

function clock(ts) {
    const d = shifted(ts);
    return pad2(d.getUTCHours()) + ":" + pad2(d.getUTCMinutes());
}

function dateLabel(ts) {
    const d = shifted(ts);
    return pad2(d.getUTCDate()) + "." + pad2(d.getUTCMonth() + 1) + "." + d.getUTCFullYear();
}

function monthLabel(ym) {
    const [y, m] = ym.split("-").map(Number);
    const name = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(currentLang === "ru" ? "ru-RU" : "en-US", {
        month: "long", timeZone: "UTC"
    });
    return name.charAt(0).toUpperCase() + name.slice(1) + " " + y;
}

function niceStep(max, ticks) {
    const raw = max / ticks;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / pow;
    const base = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return base * pow;
}

function chartGeometry(data) {
    const span = data.end - data.start;
    if (data.range === "hour") {
        return { min: data.start, max: data.end, xOf: p => p.t, slotOf: p => p.t };
    }
    const slots = Math.round(span / data.bucket);
    const slotOf = p => Math.round((p.t - data.start) / data.bucket);
    const xOf = p => {
        const live = data.now && data.now >= p.t && data.now < p.t + data.bucket;
        return live ? slotOf(p) + (data.now - p.t) / data.bucket : slotOf(p) + 1;
    };
    return { min: 0, max: slots, xOf, slotOf };
}

function xTicks(data, width) {
    const narrow = width < 480;
    if (data.range === "hour") {
        const step = narrow ? 900 : 600;
        const ticks = [];
        const off = tzOff();
        for (let t = Math.ceil((data.start + off) / step) * step - off; t <= data.end; t += step) ticks.push({ x: t, label: clock(t) });
        return ticks;
    }
    const slots = Math.round((data.end - data.start) / data.bucket);
    const ticks = [];
    if (data.range === "day") {
        const step = narrow ? 6 : 3;
        for (let h = 0; h <= slots; h += step) ticks.push({ x: h, label: pad2(h % 24) + ":00" });
        if (slots % step !== 0) ticks.push({ x: slots, label: "24:00" });
        return ticks.map(tk => tk.x === slots ? { x: slots, label: "24:00" } : tk);
    }
    const step = narrow ? 5 : slots > 20 ? 2 : 1;
    for (let d = step === 1 ? 1 : step; d <= slots; d += step) ticks.push({ x: d, label: String(d) });
    if (!ticks.some(tk => tk.x === 1)) ticks.unshift({ x: 1, label: "1" });
    return ticks;
}

function pointTitle(data, p) {
    if (data.range === "hour") return clock(p.t) + " – " + clock(p.t + data.bucket) + " " + tzLabel();
    if (data.range === "day") {
        const live = data.now && data.now >= p.t && data.now < p.t + data.bucket;
        const end = live ? clock(data.now) : (p.t + data.bucket - data.start >= 86400 ? "24:00" : clock(p.t + data.bucket));
        return (data.day ? dayLabel(data.day) + " " : "") + clock(p.t) + " – " + end + " " + tzLabel();
    }
    return dateLabel(p.t);
}

function buildLines(points, geo, sx, sy, maxGap) {
    let avg = "";
    let peak = "";
    let area = "";
    let prev = null;
    let runStart = null;
    let lastX = null;
    points.forEach(p => {
        const x = sx(geo.xOf(p));
        const gap = prev !== null && geo.slotOf(p) - prev > maxGap;
        if (prev === null || gap) {
            if (runStart !== null) area += `L${lastX},${sy(0)}L${runStart},${sy(0)}Z`;
            avg += `M${x},${sy(p.avg)}`;
            peak += `M${x},${sy(p.peak)}`;
            area += `M${x},${sy(p.avg)}`;
            runStart = x;
        } else {
            avg += `L${x},${sy(p.avg)}`;
            peak += `L${x},${sy(p.peak)}`;
            area += `L${x},${sy(p.avg)}`;
        }
        prev = geo.slotOf(p);
        lastX = x;
    });
    if (runStart !== null) area += `L${lastX},${sy(0)}L${runStart},${sy(0)}Z`;
    return { avg, peak, area };
}

function chartPoints(data) {
    if (data.range === "day" && data.open) {
        const anchor = { t: data.start - data.bucket, avg: data.open.players, peak: data.open.players, anchor: true, at: data.open.t };
        return [anchor].concat(data.points);
    }
    return data.points;
}

function setNowLegend(container, data, visible) {
    const card = container.closest(".chart-card");
    const legend = card && card.querySelector(".legend-now");
    if (!legend) return;
    legend.hidden = !visible;
    if (visible) legend.querySelector(".legend-now-text").textContent = t("online_now_line") + " · " + clock(data.now) + " " + tzLabel();
}

function drawChart(container, data) {
    container.innerHTML = "";
    setNowLegend(container, data, false);
    if (!data || !data.points.length) {
        container.innerHTML = `<div class="empty-state">${t("online_no_data")}</div>`;
        return;
    }
    const width = Math.max(container.clientWidth, 260);
    const height = Math.round(Math.min(Math.max(width * 0.5, 230), 380));
    const margin = { left: width < 480 ? 40 : 52, right: 24, top: 14, bottom: 28 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const geo = chartGeometry(data);
    const pts = chartPoints(data);
    const peakMax = Math.max(...pts.map(p => p.peak));
    const step = niceStep(peakMax * 1.06, 4);
    const yMax = Math.ceil(peakMax * 1.06 / step) * step;
    const sx = v => margin.left + ((v - geo.min) / (geo.max - geo.min)) * plotW;
    const sy = v => margin.top + plotH - (v / yMax) * plotH;
    const maxGap = data.range === "hour" ? 300 : 1;
    const lines = buildLines(pts, geo, sx, sy, maxGap);

    let grid = "";
    for (let v = 0; v <= yMax + 1e-9; v += step) {
        grid += `<line class="grid-line" x1="${margin.left}" x2="${width - margin.right}" y1="${sy(v)}" y2="${sy(v)}"/>`;
        grid += `<text class="axis-label" x="${margin.left - 8}" y="${sy(v) + 4}" text-anchor="end">${fmt(Math.round(v))}</text>`;
    }
    let xAxis = "";
    xTicks(data, width).forEach(tk => {
        xAxis += `<line class="tick-line" x1="${sx(tk.x)}" x2="${sx(tk.x)}" y1="${margin.top + plotH}" y2="${margin.top + plotH + 4}"/>`;
        xAxis += `<text class="axis-label" x="${sx(tk.x)}" y="${height - 8}" text-anchor="middle">${tk.label}</text>`;
    });
    let nowMark = "";
    if (data.range !== "hour" && data.now >= data.start && data.now <= data.end && !data.month) {
        const frac = (data.now - data.start) / (data.end - data.start);
        const nx = sx(geo.min + frac * (geo.max - geo.min));
        nowMark = `<line class="now-line" x1="${nx}" x2="${nx}" y1="${margin.top}" y2="${margin.top + plotH}"/>`;
    }
    setNowLegend(container, data, nowMark !== "");

    const wrap = document.createElement("div");
    wrap.className = "chart-svg-wrap";
    wrap.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
        <defs><linearGradient id="avgFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#00c8ff" stop-opacity="0.35"/><stop offset="100%" stop-color="#00c8ff" stop-opacity="0"/></linearGradient></defs>
        ${grid}${xAxis}${nowMark}
        <path d="${lines.area}" fill="url(#avgFill)" stroke="none"/>
        <path class="line-peak" d="${lines.peak}"/>
        <path class="line-avg" d="${lines.avg}"/>
        <rect class="period-band" id="periodBand" y="${margin.top}" height="${plotH}" visibility="hidden"/>
        <line class="period-line" id="periodStart" y1="${margin.top}" y2="${margin.top + plotH}" visibility="hidden"/>
        <line class="period-line" id="periodEnd" y1="${margin.top}" y2="${margin.top + plotH}" visibility="hidden"/>
        <line class="hover-line" id="hoverLine" y1="${margin.top}" y2="${margin.top + plotH}" visibility="hidden"/>
        <circle class="hover-dot dot-peak" id="hoverPeak" r="4" visibility="hidden"/>
        <circle class="hover-dot dot-avg" id="hoverAvg" r="4" visibility="hidden"/>
        <rect class="hover-capture" x="${margin.left}" y="${margin.top}" width="${plotW}" height="${plotH}"/>
    </svg><div class="chart-tooltip" hidden></div>`;
    container.appendChild(wrap);

    const svg = wrap.querySelector("svg");
    const tip = wrap.querySelector(".chart-tooltip");
    const hoverLine = svg.querySelector("#hoverLine");
    const hoverPeak = svg.querySelector("#hoverPeak");
    const hoverAvg = svg.querySelector("#hoverAvg");
    const capture = svg.querySelector(".hover-capture");
    const periodBand = svg.querySelector("#periodBand");
    const periodStart = svg.querySelector("#periodStart");
    const periodEnd = svg.querySelector("#periodEnd");
    const periodEls = [periodBand, periodStart, periodEnd];
    const plotLeft = margin.left;
    const plotRight = margin.left + plotW;
    const coords = pts.map(p => sx(geo.xOf(p)));

    function show(clientX) {
        const rect = svg.getBoundingClientRect();
        const x = (clientX - rect.left) * (width / rect.width);
        let best = 0;
        for (let i = 1; i < coords.length; i++) {
            if (Math.abs(coords[i] - x) < Math.abs(coords[best] - x)) best = i;
        }
        const p = pts[best];
        const px = coords[best];
        hoverLine.setAttribute("x1", px);
        hoverLine.setAttribute("x2", px);
        hoverPeak.setAttribute("cx", px);
        hoverPeak.setAttribute("cy", sy(p.peak));
        hoverAvg.setAttribute("cx", px);
        hoverAvg.setAttribute("cy", sy(p.avg));
        [hoverLine, hoverPeak, hoverAvg].forEach(el => el.setAttribute("visibility", "visible"));
        if (p.anchor) {
            periodEls.forEach(el => el.setAttribute("visibility", "hidden"));
        } else {
            const x0 = data.range === "hour" ? sx(p.t) : sx(geo.slotOf(p));
            const x1 = data.range === "hour" ? sx(p.t + data.bucket) : sx(geo.xOf(p));
            const left = Math.max(plotLeft, Math.min(x0, x1));
            const right = Math.min(plotRight, Math.max(x0, x1));
            periodBand.setAttribute("x", left);
            periodBand.setAttribute("width", Math.max(right - left, 0));
            periodStart.setAttribute("x1", left);
            periodStart.setAttribute("x2", left);
            periodEnd.setAttribute("x1", right);
            periodEnd.setAttribute("x2", right);
            periodEls.forEach(el => el.setAttribute("visibility", "visible"));
        }
        tip.innerHTML = p.anchor
            ? `<div class="tip-title">${clock(p.at)} ${tzLabel()}</div>
            <div class="tip-row"><i class="legend-swatch swatch-avg"></i>${t("online_open")}: <b>${fmt(p.avg)}</b></div>`
            : `<div class="tip-title">${pointTitle(data, p)}</div>
            <div class="tip-row"><i class="legend-swatch swatch-avg"></i>${t("online_avg")}: <b>${fmt(p.avg)}</b></div>
            <div class="tip-row"><i class="legend-swatch swatch-peak"></i>${t("online_peak")}: <b>${fmt(p.peak)}</b></div>`;
        tip.hidden = false;
        const scale = rect.width / width;
        const tipW = tip.offsetWidth;
        let left = px * scale + 12;
        if (left + tipW > rect.width) left = px * scale - tipW - 12;
        tip.style.left = Math.max(left, 0) + "px";
        tip.style.top = Math.max(sy(p.peak) * scale - 10, 0) + "px";
    }

    function hide() {
        [hoverLine, hoverPeak, hoverAvg].concat(periodEls).forEach(el => el.setAttribute("visibility", "hidden"));
        tip.hidden = true;
    }

    capture.addEventListener("pointermove", e => show(e.clientX));
    capture.addEventListener("pointerdown", e => show(e.clientX));
    capture.addEventListener("pointerleave", hide);
    capture.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") setTimeout(hide, 1800); });
}

function summaryCards(data, includeCurrent) {
    const s = data && data.summary;
    const none = "—";
    let peakWhen = "";
    if (s && s.peak_at) {
        peakWhen = data.range === "hour" || data.range === "day" && !data.month
            ? clock(s.peak_at) + " " + tzLabel()
            : dateLabel(s.peak_at) + " " + clock(s.peak_at);
    }
    const cards = [];
    if (includeCurrent) {
        cards.push(`<div class="stat-card stat-current"><div class="stat-label">${t("online_current")}</div><div class="stat-value online-green">${currentOnline && !currentOnline.stale ? fmt(currentOnline.players) : none}</div></div>`);
    }
    cards.push(`<div class="stat-card"><div class="stat-label">${t("online_avg")}</div><div class="stat-value">${s && s.avg !== null ? fmt(s.avg) : none}</div></div>`);
    cards.push(`<div class="stat-card"><div class="stat-label">${t("online_peak")}</div><div class="stat-value">${s && s.peak !== null ? fmt(s.peak) : none}</div>${peakWhen ? `<div class="stat-note">${peakWhen}</div>` : ""}</div>`);
    return cards.join("");
}

function dayLabel(ymd) {
    const [y, m, d] = ymd.split("-");
    return d + "." + m + "." + y;
}

function updateDayUi() {
    const banner = document.getElementById("dayBanner");
    const btn = document.getElementById("calBtn");
    btn.title = t("online_calendar");
    btn.setAttribute("aria-label", t("online_calendar"));
    btn.classList.toggle("has-day", !!selectedDay);
    if (selectedDay) {
        banner.hidden = false;
        document.getElementById("dayBannerText").textContent = t("online_day_stats") + " " + dayLabel(selectedDay) + " · " + tzLabel();
    } else {
        banner.hidden = true;
    }
}

function renderLive() {
    document.getElementById("liveSummary").innerHTML = summaryCards(liveData, !selectedDay);
    drawChart(document.getElementById("liveChart"), liveData);
    updateDayUi();
}

function todayYmd() {
    const d = shifted(Math.floor(Date.now() / 1000));
    return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
}

function calWeekdays() {
    const locale = currentLang === "ru" ? "ru-RU" : "en-US";
    const names = [];
    for (let i = 0; i < 7; i++) {
        names.push(new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" }));
    }
    return currentLang === "ru" ? names : [names[6]].concat(names.slice(0, 6));
}

function renderCalendar() {
    const pop = document.getElementById("calPop");
    if (!calMonth || !daysWithData.size) {
        pop.innerHTML = `<div class="empty-state">${t("online_no_data")}</div>`;
        return;
    }
    const keys = Array.from(daysWithData.keys());
    const minMonth = keys[0].slice(0, 7);
    const maxMonth = keys[keys.length - 1].slice(0, 7);
    const [y, m] = calMonth.split("-").map(Number);
    const first = new Date(Date.UTC(y, m - 1, 1));
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    let offset = first.getUTCDay();
    offset = currentLang === "ru" ? (offset + 6) % 7 : offset;
    const today = todayYmd();
    let cells = "";
    for (let i = 0; i < offset; i++) cells += `<span class="cal-cell cal-empty"></span>`;
    for (let d = 1; d <= daysInMonth; d++) {
        const ymd = calMonth + "-" + pad2(d);
        const has = daysWithData.has(ymd);
        const cls = ["cal-cell", has ? "cal-has" : "cal-no", ymd === selectedDay || (!selectedDay && ymd === today) ? "cal-selected" : "", ymd === today ? "cal-today" : ""].join(" ");
        cells += has
            ? `<button type="button" class="${cls}" data-day="${ymd}" title="${fmt(daysWithData.get(ymd))}">${d}</button>`
            : `<span class="${cls}">${d}</span>`;
    }
    pop.innerHTML = `
        <div class="cal-head">
            <button type="button" class="cal-nav" id="calPrev" ${calMonth <= minMonth ? "disabled" : ""} aria-label="prev">‹</button>
            <div class="cal-title">${monthLabel(calMonth)}</div>
            <button type="button" class="cal-nav" id="calNext" ${calMonth >= maxMonth ? "disabled" : ""} aria-label="next">›</button>
        </div>
        <div class="cal-grid cal-week">${calWeekdays().map(w => `<span>${w}</span>`).join("")}</div>
        <div class="cal-grid">${cells}</div>`;
    pop.querySelector("#calPrev").addEventListener("click", () => shiftCalMonth(-1));
    pop.querySelector("#calNext").addEventListener("click", () => shiftCalMonth(1));
    pop.querySelectorAll("[data-day]").forEach(b => b.addEventListener("click", () => pickDay(b.dataset.day)));
}

function shiftCalMonth(delta) {
    const [y, m] = calMonth.split("-").map(Number);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    calMonth = d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1);
    renderCalendar();
}

function toggleCalendar(force) {
    const pop = document.getElementById("calPop");
    const open = typeof force === "boolean" ? force : pop.hidden;
    pop.hidden = !open;
    document.getElementById("calBtn").setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
        const base = selectedDay || todayYmd();
        const keys = Array.from(daysWithData.keys());
        calMonth = (keys.length && base.slice(0, 7) > keys[keys.length - 1].slice(0, 7)) ? keys[keys.length - 1].slice(0, 7) : base.slice(0, 7);
        renderCalendar();
    }
}

async function pickDay(ymd) {
    toggleCalendar(false);
    if (ymd === todayYmd()) { setRange("day"); return; }
    selectedDay = ymd;
    onlineRange = "day";
    document.querySelectorAll(".range-tab").forEach(b => b.classList.toggle("active", b.dataset.range === "day"));
    document.getElementById("liveChart").innerHTML = `<div class="loading-state">${t("loading")}</div>`;
    await loadLive();
}

async function loadDays() {
    try {
        const res = await apiFetch("/api/online/days?" + tzQuery());
        daysWithData = new Map(res.days.map(x => [x.d, x.n]));
    } catch (e) {
        daysWithData = new Map();
    }
}

function sparkline(month) {
    const w = 180;
    const h = 52;
    const points = month.points;
    const max = Math.max(...points.map(p => p.peak), 1);
    const sx = d => 4 + (d / month.days) * (w - 8);
    const sy = v => h - 4 - (v / max) * (h - 10);
    let path = "";
    points.forEach((p, i) => {
        const day = Math.round((p.t - month.start) / 86400) + 1;
        path += (i === 0 ? "M" : "L") + sx(day).toFixed(1) + "," + sy(p.avg).toFixed(1);
    });
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${path}"/></svg>`;
}

function renderMonths() {
    const grid = document.getElementById("monthsGrid");
    if (!monthsData.length) {
        grid.innerHTML = `<div class="empty-state">${t("online_no_data")}</div>`;
        return;
    }
    grid.innerHTML = monthsData.map(m => `
        <button class="month-card" data-month="${m.month}">
            <div class="month-card-title">${monthLabel(m.month)}</div>
            ${sparkline(m)}
            <div class="month-card-stats">
                <span>${t("online_avg_short")} <b>${fmt(m.avg)}</b></span>
                <span>${t("online_peak_short")} <b>${fmt(m.peak)}</b></span>
            </div>
        </button>`).join("");
    grid.querySelectorAll(".month-card").forEach(btn => btn.addEventListener("click", () => openMonth(btn.dataset.month)));
}

function renderMonthDetail() {
    if (!openedMonth || !openedMonthData) return;
    document.getElementById("monthTitle").textContent = monthLabel(openedMonth);
    document.getElementById("monthSummary").innerHTML = summaryCards(Object.assign({ month: true }, openedMonthData), false);
    drawChart(document.getElementById("monthChart"), Object.assign({ month: true }, openedMonthData));
}

async function openMonth(ym) {
    openedMonth = ym;
    openedMonthData = null;
    document.getElementById("liveView").hidden = true;
    document.getElementById("historySection").hidden = true;
    document.getElementById("monthView").hidden = false;
    document.getElementById("monthChart").innerHTML = `<div class="loading-state">${t("loading")}</div>`;
    document.getElementById("monthTitle").textContent = monthLabel(ym);
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
        openedMonthData = await apiFetch("/api/online/month/" + ym + "?" + tzQuery());
        renderMonthDetail();
    } catch (e) {
        setError(document.getElementById("monthChart"), e.message);
    }
}

function closeMonth() {
    openedMonth = null;
    openedMonthData = null;
    document.getElementById("monthView").hidden = true;
    document.getElementById("liveView").hidden = false;
    document.getElementById("historySection").hidden = false;
    renderLive();
}

async function loadLive(silent) {
    const seqTz = tzChoice;
    const seqDay = selectedDay;
    const seqRange = onlineRange;
    try {
        const [chart, now] = await Promise.all([
            selectedDay ? apiFetch("/api/online/day/" + selectedDay + "?" + tzQuery()) : apiFetch("/api/online/chart?range=" + onlineRange + "&" + tzQuery()),
            apiFetch("/api/online/now")
        ]);
        if (seqTz !== tzChoice || seqDay !== selectedDay || seqRange !== onlineRange) return;
        liveData = chart;
        currentOnline = now;
        if (!openedMonth) renderLive();
    } catch (e) {
        if (seqTz !== tzChoice || seqDay !== selectedDay || seqRange !== onlineRange) return;
        if (!silent || !liveData) setError(document.getElementById("liveChart"), e.message);
    }
}

async function loadMonths() {
    const seqTz = tzChoice;
    try {
        const res = await apiFetch("/api/online/months?" + tzQuery());
        if (seqTz !== tzChoice) return;
        monthsData = res.months;
        renderMonths();
    } catch (e) {
        if (seqTz === tzChoice && !monthsData.length) setError(document.getElementById("monthsGrid"), e.message);
    }
}

function currentMonthKey() {
    return todayYmd().slice(0, 7);
}

async function refreshOnline() {
    const day = todayYmd();
    const month = currentMonthKey();
    if (lastDayKey !== null && day !== lastDayKey) loadDays();
    if (lastMonthKey !== null && month !== lastMonthKey) loadMonths();
    lastDayKey = day;
    lastMonthKey = month;
    if (!selectedDay && !openedMonth) await loadLive(true);
}

async function changeTz(value) {
    tzChoice = value;
    saveTzChoice();
    updateTzUi();
    selectedDay = null;
    toggleCalendar(false);
    if (openedMonth) {
        openedMonth = null;
        openedMonthData = null;
        document.getElementById("monthView").hidden = true;
        document.getElementById("liveView").hidden = false;
        document.getElementById("historySection").hidden = false;
    }
    liveData = null;
    monthsData = [];
    daysWithData = new Map();
    lastDayKey = todayYmd();
    lastMonthKey = currentMonthKey();
    document.getElementById("liveChart").innerHTML = `<div class="loading-state">${t("loading")}</div>`;
    document.getElementById("monthsGrid").innerHTML = `<div class="loading-state">${t("loading")}</div>`;
    updateDayUi();
    await Promise.all([loadLive(), loadMonths(), loadDays()]);
}

function setRange(range) {
    selectedDay = null;
    onlineRange = range;
    document.querySelectorAll(".range-tab").forEach(b => b.classList.toggle("active", b.dataset.range === range));
    document.getElementById("liveChart").innerHTML = `<div class="loading-state">${t("loading")}</div>`;
    loadLive();
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".range-tab").forEach(b => b.addEventListener("click", () => setRange(b.dataset.range)));
    document.getElementById("monthBack").addEventListener("click", closeMonth);
    loadTzChoice();
    updateTzUi();
    document.getElementById("tzCheck").addEventListener("change", e => changeTz(e.target.checked ? "auto" : "0"));
    lastDayKey = todayYmd();
    lastMonthKey = currentMonthKey();
    loadLive();
    loadMonths();
    loadDays();
    updateDayUi();
    registerAutoRefresh(refreshOnline);
    document.getElementById("calBtn").addEventListener("click", e => { e.stopPropagation(); toggleCalendar(); });
    document.getElementById("dayReset").addEventListener("click", () => setRange("day"));
    document.addEventListener("click", e => {
        const wrap = document.querySelector(".cal-wrap");
        if (wrap && !e.composedPath().includes(wrap)) toggleCalendar(false);
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") toggleCalendar(false); });
    let resizeTimer = null;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (openedMonth) renderMonthDetail(); else renderLive();
        }, 150);
    });
});

const _origSetLangOnline = window.setLang;
if (typeof _origSetLangOnline === "function") {
    window.setLang = function (lang) {
        _origSetLangOnline(lang);
        updateTzUi();
        renderMonths();
        if (!document.getElementById("calPop").hidden) renderCalendar();
        if (openedMonth) renderMonthDetail(); else if (liveData) renderLive();
    };
}
