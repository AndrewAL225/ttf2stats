const REPORT_ERROR_CODES = ["bad_link", "need_details", "slow_down", "too_many", "duplicate", "player_not_found", "busy"];
let reportPlayer = "";
let reportSending = false;

function reportBuildModal() {
    let modal = document.getElementById("reportModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "reportModal";
    modal.className = "rp-modal";
    modal.hidden = true;
    modal.innerHTML = `<div class="rp-box" role="dialog" aria-modal="true">
        <button type="button" class="rp-close" id="rpClose" aria-label="close">×</button>
        <h2 class="rp-title" data-i18n="report_title">${t("report_title")}</h2>
        <div class="rp-player" id="rpPlayer"></div>
        <div id="rpForm">
            <label class="rp-label" for="rpLink" data-i18n="report_link">${t("report_link")}</label>
            <input class="rp-input" id="rpLink" type="url" inputmode="url" maxlength="300" autocomplete="off" placeholder="https://">
            <div class="rp-hint" data-i18n="report_link_hint">${t("report_link_hint")}</div>
            <label class="rp-label" for="rpDesc"><span data-i18n="report_desc">${t("report_desc")}</span><span class="rp-count" id="rpCount">0 / 500</span></label>
            <textarea class="rp-text" id="rpDesc" maxlength="500"></textarea>
            <div class="rp-hint" data-i18n="report_desc_hint">${t("report_desc_hint")}</div>
            <div class="rp-hp" aria-hidden="true"><input id="rpWebsite" type="text" tabindex="-1" autocomplete="off"></div>
            <div class="rp-warn" data-i18n="report_warn">${t("report_warn")}</div>
        </div>
        <div class="rp-msg" id="rpMsg" hidden></div>
        <div class="rp-actions">
            <button type="button" class="rp-cancel" id="rpCancel" data-i18n="report_cancel">${t("report_cancel")}</button>
            <button type="button" class="rp-send" id="rpSend" data-i18n="report_send">${t("report_send")}</button>
        </div>
    </div>`;
    modal.addEventListener("click", e => { if (e.target === modal) reportClose(); });
    modal.querySelector("#rpClose").addEventListener("click", reportClose);
    modal.querySelector("#rpCancel").addEventListener("click", reportClose);
    modal.querySelector("#rpSend").addEventListener("click", reportSubmit);
    modal.querySelector("#rpDesc").addEventListener("input", e => {
        modal.querySelector("#rpCount").textContent = e.target.value.length + " / 500";
    });
    document.body.appendChild(modal);
    return modal;
}

function reportShowMessage(kind, text) {
    const box = document.getElementById("rpMsg");
    box.className = "rp-msg " + (kind === "ok" ? "is-ok" : "is-error");
    box.textContent = text;
    box.hidden = false;
}

function reportClose() {
    const modal = document.getElementById("reportModal");
    if (modal) modal.hidden = true;
    document.body.classList.remove("rp-open");
}

function openReportModal(player) {
    const modal = reportBuildModal();
    reportPlayer = player;
    reportSending = false;
    modal.querySelector("#rpPlayer").textContent = player;
    modal.querySelector("#rpLink").value = "";
    modal.querySelector("#rpDesc").value = "";
    modal.querySelector("#rpWebsite").value = "";
    modal.querySelector("#rpCount").textContent = "0 / 500";
    modal.querySelector("#rpMsg").hidden = true;
    modal.querySelector("#rpForm").hidden = false;
    const send = modal.querySelector("#rpSend");
    send.hidden = false;
    send.disabled = false;
    modal.querySelector("#rpCancel").textContent = t("report_cancel");
    modal.hidden = false;
    document.body.classList.add("rp-open");
    modal.querySelector("#rpLink").focus();
}

async function reportSubmit() {
    if (reportSending) return;
    const modal = document.getElementById("reportModal");
    const send = modal.querySelector("#rpSend");
    const link = modal.querySelector("#rpLink").value.trim();
    const desc = modal.querySelector("#rpDesc").value.trim();
    if (!link && desc.length < 20) {
        reportShowMessage("error", t("report_err_need_details"));
        return;
    }
    reportSending = true;
    send.disabled = true;
    const res = await apiPost("/api/report", {
        player: reportPlayer,
        evidence_url: link || null,
        description: desc || null,
        website: modal.querySelector("#rpWebsite").value,
    });
    reportSending = false;
    if (res.status === 200 && res.data && res.data.ok) {
        modal.querySelector("#rpForm").hidden = true;
        send.hidden = true;
        modal.querySelector("#rpCancel").textContent = t("report_close");
        reportShowMessage("ok", t(res.data.already ? "report_already" : "report_ok"));
        return;
    }
    send.disabled = false;
    const code = res.data && res.data.code;
    reportShowMessage("error", t(REPORT_ERROR_CODES.includes(code) ? "report_err_" + code : "report_err_generic"));
}

document.addEventListener("click", e => {
    const btn = e.target.closest && e.target.closest("#profileReportBtn");
    if (btn) openReportModal(btn.dataset.name || "");
});

document.addEventListener("keydown", e => {
    if (e.key === "Escape") reportClose();
});
