(function () {
    const FLAKES_DESKTOP = 70;
    const FLAKES_MOBILE = 36;
    const params = new URLSearchParams(location.search);
    const forced = params.get("snow");

    function inSeason() {
        const month = new Date().getMonth();
        return month === 11 || month === 0 || month === 1;
    }

    function disabledByUser() {
        try { return localStorage.getItem("tf2stats_snow") === "off"; } catch (e) { return false; }
    }

    if (forced === "0") { try { localStorage.setItem("tf2stats_snow", "off"); } catch (e) {} }
    if (forced === "1") { try { localStorage.removeItem("tf2stats_snow"); } catch (e) {} }
    const active = forced === "1" || (inSeason() && !disabledByUser());
    if (!active || forced === "0") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches && forced !== "1") return;

    const canvas = document.createElement("canvas");
    canvas.className = "snow-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let ratio = 1;
    let flakes = [];
    let running = true;
    let last = 0;

    function resize() {
        ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * ratio);
        canvas.height = Math.floor(height * ratio);
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        const target = width < 700 ? FLAKES_MOBILE : FLAKES_DESKTOP;
        while (flakes.length < target) flakes.push(makeFlake(true));
        flakes.length = target;
    }

    function makeFlake(randomY) {
        const size = 1.2 + Math.random() * 3;
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -10 - Math.random() * 40,
            r: size,
            speed: 25 + size * 14 + Math.random() * 20,
            drift: (Math.random() - 0.5) * 24,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.45 + Math.random() * 0.5,
        };
    }

    function frame(now) {
        if (!running) return;
        const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
        last = now;
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#fff";
        for (const f of flakes) {
            f.y += f.speed * dt;
            f.phase += dt * 1.2;
            f.x += (f.drift + Math.sin(f.phase) * 14) * dt;
            if (f.y > height + 10) Object.assign(f, makeFlake(false));
            if (f.x > width + 10) f.x = -10;
            if (f.x < -10) f.x = width + 10;
            ctx.globalAlpha = f.alpha;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(frame);
    }

    function start() {
        document.body.appendChild(canvas);
        resize();
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", () => {
            running = !document.hidden;
            if (running) { last = performance.now(); requestAnimationFrame(frame); }
        });
        requestAnimationFrame(frame);
    }

    if (document.body) start();
    else document.addEventListener("DOMContentLoaded", start);
})();
