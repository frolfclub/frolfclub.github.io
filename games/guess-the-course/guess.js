(function () {
  const ROUNDS = 10;
  // Decode the course list into this closure only (not a global), then drop the blob.
  const COURSES = (() => {
    const key = "chains-not-frisbee-" + 1983;
    const bin = atob(window.__FC_CD.split("").reverse().join(""));
    const bytes = Uint8Array.from(bin, (ch, i) => ch.charCodeAt(0) ^ key.charCodeAt(i % key.length) ^ ((i * 31) & 255));
    delete window.__FC_CD;
    return JSON.parse(new TextDecoder().decode(bytes));
  })();
  // Keyless tile sources. Hard mode: satellite with no labels. Easy mode: OpenStreetMap with labels.
  const noLabels = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 12, attribution: "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community" });
  const withLabels = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 12, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' });

  const map = L.map("map", { worldCopyJump: true, minZoom: 2 }).setView([45, -45], 2);
  noLabels.addTo(map);
  document.getElementById("labels").addEventListener("change", (e) => {
    if (e.target.checked) { map.removeLayer(noLabels); withLabels.addTo(map); }
    else { map.removeLayer(withLabels); noLabels.addTo(map); }
  });

  const discIcon = (color) => L.divIcon({ className: "", iconSize: [22, 22], iconAnchor: [11, 11],
    html: `<div style="width:22px;height:22px;border-radius:50%;background:${color};border:3px solid #000;box-shadow:0 0 0 2px #fff"></div>` });
  const basketIcon = L.divIcon({ className: "", iconSize: [28, 28], iconAnchor: [14, 26], html: '<div style="font-size:26px;line-height:1">🧺</div>' });

  const $ = (id) => document.getElementById(id);
  let deck, round, score, layers, locked, mode = "random", results = [];
  // Speed + honesty: PDGA-style 30-second rule per course, faster = more points, leaving the tab = "caught Googling"
  const SHOT_CLOCK = 30, FREE_SECS = 5;
  // Bot check: nobody reads a course name, finds it and clicks in under this many seconds
  const HUMAN_MIN_SECS = 0.8;
  let roundStart = 0, clockTimer = null, tabbed = false;
  const speedMult = (secs) => (secs <= FREE_SECS ? 1 : Math.max(0.5, 1 - ((secs - FREE_SECS) / (SHOT_CLOCK - FREE_SECS)) * 0.5));
  document.addEventListener("visibilitychange", () => { if (document.hidden && deck && !locked) tabbed = true; });
  window.addEventListener("blur", () => { if (deck && !locked) tabbed = true; });
  // Seeded randomness so the Daily Course Check is the same 10 courses for everyone today
  const todayKey = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const hashStr = (str) => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  function haversineMi(a, b) {
    const R = 3958.8, toR = Math.PI / 180;
    const dLat = (b[0] - a[0]) * toR, dLon = (b[1] - a[1]) * toR;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * toR) * Math.cos(b[0] * toR) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function quip(mi) {
    if (mi < 15) return "🎯 ACE! Were you there?";
    if (mi < 75) return "Parked it. Tap-in birdie.";
    if (mi < 250) return "Circle 2. Solid par.";
    if (mi < 600) return "Scramble par.";
    if (mi < 1500) return "Bogey. Right continent, wrong region.";
    if (mi < 3000) return "OB. Re-tee.";
    return "That one's in the ocean.";
  }

  function start(m) {
    mode = m || mode;
    const rnd = mode === "daily" ? mulberry32(hashStr("frolfclub-guess-" + todayKey())) : Math.random;
    const pool = [...COURSES];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    deck = pool.slice(0, ROUNDS);
    round = 0; score = 0; results = []; finished = false;
    $("board").innerHTML = ""; $("board").style.display = "none";
    $("mapwrap").style.display = ""; $("q").style.display = ""; setTimeout(() => map.invalidateSize(), 0); $("next").style.display = "";
    document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
    $("modeName").textContent = mode === "daily" ? `Daily Course Check · ${todayKey()}` : "Random 10";
    show();
  }

  function show() {
    if (layers) layers.forEach((l) => map.removeLayer(l));
    layers = []; locked = false;
    const c = deck[round];
    $("name").textContent = c[0];
    $("round").textContent = `Round ${round + 1} / ${ROUNDS}`;
    $("score").textContent = `Score: ${score.toLocaleString()}`;
    $("result").innerHTML = "";
    $("next").disabled = true;
    $("next").textContent = round === ROUNDS - 1 ? "See final score »" : "Next course »";
    map.setView([45, -45], 2);
    tabbed = false; roundStart = performance.now();
    clearInterval(clockTimer);
    clockTimer = setInterval(tick, 100); tick();
  }

  function voidRound(secs) {
    finished = true; locked = true; clearInterval(clockTimer);
    $("clock").textContent = "";
    $("q").style.display = "none"; $("mapwrap").style.display = "none"; $("next").style.display = "none";
    $("result").innerHTML = "";
    $("board").style.display = "block";
    $("board").innerHTML = `
      <h2 style="margin-top:0">🤖 Round voided</h2>
      <p>That guess came in after ${secs.toFixed(2)} seconds, which is faster than a human can read a course name and click the map. This round doesn't count and no score was saved.</p>
      <p style="text-align:center"><button class="btn" id="again">Start over</button></p>`;
    $("again").onclick = () => start(mode);
  }

  function tick() {
    if (locked) return;
    const secs = (performance.now() - roundStart) / 1000, left = Math.max(0, SHOT_CLOCK - secs);
    $("clock").textContent = `⏱ ${left.toFixed(1)}s · ${Math.round(speedMult(secs) * 100)}%`;
    $("clock").className = left < 10 ? "clock hurry" : "clock";
    if (left <= 0) timeViolation();
  }

  function timeViolation() {
    locked = true; clearInterval(clockTimer);
    const c = deck[round];
    results.push({ name: c[0], where: `${c[1]}, ${c[2]}`, mi: null, pts: 0, secs: SHOT_CLOCK, tabbed });
    layers.push(L.marker([c[5], c[6]], { icon: basketIcon }).addTo(map));
    map.setView([c[5], c[6]], 5);
    $("clock").textContent = "⏱ TIME!";
    $("result").innerHTML = `<b style="font-size:15px">⏰ Time's up (${SHOT_CLOCK}-second clock).</b><br>
      <b>${c[0]}</b> is in ${c[1]}, ${c[2]}. 0 points.`;
    $("next").disabled = false;
  }

  map.on("click", (e) => {
    if (locked || !deck) return;
    locked = true; clearInterval(clockTimer);
    const secs = (performance.now() - roundStart) / 1000;
    const c = deck[round];
    const guess = [e.latlng.lat, ((e.latlng.lng + 540) % 360) - 180];
    const truth = [c[5], c[6]];
    const mi = haversineMi(guess, truth);
    const scripted = !(e.originalEvent && e.originalEvent.isTrusted);
    if (scripted || secs < HUMAN_MIN_SECS || (mi < 2 && secs < 1.5)) return voidRound(secs);
    const base = Math.round(1000 * Math.exp(-mi / 400)), mult = speedMult(secs);
    const pts = Math.round(base * mult * (tabbed ? 0.5 : 1));
    score += pts;
    results.push({ name: c[0], where: `${c[1]}, ${c[2]}`, mi, pts, secs, tabbed });
    layers.push(L.marker(e.latlng, { icon: discIcon("#ff2e88") }).addTo(map));
    layers.push(L.marker(truth, { icon: basketIcon }).addTo(map));
    layers.push(L.polyline([e.latlng, truth], { color: "#ffe14d", weight: 3, dashArray: "6 6" }).addTo(map));
    map.fitBounds(L.latLngBounds([e.latlng, truth]).pad(0.3), { maxZoom: 7 });
    $("score").textContent = `Score: ${score.toLocaleString()}`;
    $("result").innerHTML = `<b style="font-size:15px;color:var(--yellow)">${quip(mi)}</b><br>
      <b>${c[0]}</b> is in ${c[1]}, ${c[2]}. Home of the <i>${c[3]}</i> (${c[4]}).<br>
      You were <b>${Math.round(mi).toLocaleString()} miles</b> off in <b>${secs.toFixed(1)}s</b>.
      ${base} distance pts × ${Math.round(mult * 100)}% speed${tabbed ? " × 50% 🕵️ (left the page. Googling?)" : ""} = <b>+${pts}</b>`;
    if (mi < 15) window.Frolf && Frolf.discRain(30);
    $("next").disabled = false;
  });

  let finished = false;
  $("next").addEventListener("click", () => {
    if (finished) { start(); return; }
    if (round < ROUNDS - 1) { round++; show(); return; }
    endGame();
  });
  document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => start(b.dataset.mode)));

  // ---------- End-of-round scoreboard (same idea as the putting game) ----------
  const normCdf = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const icon = (mi) => (mi === null ? "⏰" : mi < 15 ? "🎯" : mi < 75 ? "⛓️" : mi < 250 ? "🥏" : mi < 1500 ? "🌳" : "💀");

  function endGame() {
    finished = true; locked = true; clearInterval(clockTimer); $("clock").textContent = "";
    // 10,000 simulated players for the percentile and histogram.
    const mu = 3800, sd = 1400;
    const better = Math.max(0, Math.min(100, Math.round(100 * normCdf((score - mu) / sd))));
    const title = score > 8500 ? "Certified Tour Nerd" : score > 6500 ? "Touring Pro" :
      score > 4500 ? "Weekend Warrior" : score > 2500 ? "Lost in the Rough" : "Needs a Map";
    const key = mode === "daily" ? "fc_guess_daily_" + todayKey() : "fc_guess_best_random";
    let best = null, newBest = false;
    try { best = +localStorage.getItem(key) || null; if (!best || score > best) { localStorage.setItem(key, score); best = score; newBest = true; } } catch (e) {}
    const icons = results.map((r) => icon(r.mi) + (r.tabbed ? "🕵️" : "")).join("");
    const avgSecs = results.reduce((a, r) => a + r.secs, 0) / results.length;
    const googled = results.filter((r) => r.tabbed).length;
    // Suspected caddie: most guesses near-perfect AND think times suspiciously steady
    const guessed = results.filter((r) => r.mi !== null);
    const close = guessed.filter((r) => r.mi < 25).length;
    const times = guessed.map((r) => r.secs), tMean = times.reduce((a, b) => a + b, 0) / (times.length || 1);
    const tCv = times.length ? Math.sqrt(times.reduce((a, t) => a + (t - tMean) ** 2, 0) / times.length) / (tMean || 1) : 1;
    const caddie = close >= 7 && (tCv < 0.35 || close >= 9);
    const timesLine = results.map((r) => (r.mi === null ? "—" : r.secs.toFixed(1))).join(" ");
    $("q").style.display = "none"; $("mapwrap").style.display = "none";
    $("result").innerHTML = "";
    $("board").style.display = "block";
    $("board").innerHTML = `
      <h2 style="margin-top:0">${title}</h2>
      <p><b>${score.toLocaleString()}</b> / ${(ROUNDS * 1000).toLocaleString()} points · ${mode === "daily" ? "Daily Course Check · " + todayKey() : "Random 10"} · ${icons}</p>
      <table class="grid"><tr><th>#</th><th>Course</th><th>Actually in</th><th>Miles off</th><th>Time</th><th>Pts</th></tr>
        ${results.map((r, i) => `<tr><td>${icon(r.mi)} ${i + 1}</td><td>${r.name}</td><td>${r.where}</td><td>${r.mi === null ? "—" : Math.round(r.mi).toLocaleString()}</td><td>${r.secs.toFixed(1)}s${r.tabbed ? " 🕵️" : ""}</td><td>${r.pts}</td></tr>`).join("")}
        <tr><th colspan="5" style="text-align:right">TOTAL · avg ${avgSecs.toFixed(1)}s per course${googled ? ` · left the page ${googled}x` : ""}</th><th>${score.toLocaleString()}</th></tr></table>
      ${caddie ? '<p class="caddie">🤖 Suspected caddie</p>' : ""}
      <canvas id="dist" style="width:100%;height:100px;margin-top:10px"></canvas>
            <p>You beat <b>${better}%</b> of 10,000 simulated frolfers.<br><small>(Simulated players. They wear jorts.)</small></p>
      ${newBest ? '<p class="stamp">PERSONAL BEST!</p>' : `<p><small>Your best ${mode === "daily" ? "today" : "in Random 10"}: ${(+best).toLocaleString()}</small></p>`}
      <p style="text-align:center">
        <button class="btn" id="again">Run it back</button>
        ${mode === "daily" ? '<button class="btn alt" id="share">Copy score</button>' : '<button class="btn alt" id="toDaily">Try the Daily Course Check</button>'}
      </p>`;
    drawDist(mu, sd, score);
    $("again").onclick = () => start(mode);
    if ($("toDaily")) $("toDaily").onclick = () => start("daily");
    if ($("share")) $("share").onclick = () => {
      const txt = `FrolfClub Guess the Course ${todayKey()}\n${score.toLocaleString()}/${ROUNDS * 1000} · ${avgSecs.toFixed(1)}s avg · beat ${better}% of simulated players${caddie ? "\n🤖 Suspected caddie" : ""}\n${icons}\n⏱ ${timesLine}\nfrolfclub.com/games/guess-the-course/`;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => ($("share").textContent = "Copied!")).catch(() => prompt("Copy this:", txt));
    };
    $("next").style.display = "none";
    if (score > 6500) window.Frolf && Frolf.discRain(50);
    $("board").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function drawDist(mu, sd, you) {
    const c = $("dist"), r = window.devicePixelRatio || 1, w = c.clientWidth, h = 100;
    c.width = w * r; c.height = h * r; const g = c.getContext("2d"); g.scale(r, r);
    const step = 500, lo = 0, hi = ROUNDS * 1000, n = (hi - lo) / step, bw = w / n;
    const pdf = (x) => Math.exp(-((x - mu) ** 2) / (2 * sd * sd));
    const mine = Math.min(n - 1, Math.floor(you / step));
    const css = getComputedStyle(document.body);
    g.font = '11px "Special Elite", monospace'; g.textAlign = "center";
    for (let i = 0; i < n; i++) {
      const x = lo + i * step + step / 2, bh = Math.max(2, pdf(x) * (h - 32));
      g.fillStyle = i === mine ? "#8a3a12" : i < mine ? "#a89a78" : "#3a5a2e";
      g.fillRect(i * bw + 1, h - 16 - bh, bw - 2, bh);
      if (i === mine) { g.fillStyle = css.color; g.fillText("you", i * bw + bw / 2, h - 20 - bh); }
      if (i % 4 === 0) { g.fillStyle = css.color; g.fillText((lo + i * step) / 1000 + "k", i * bw + bw / 2, h - 3); }
    }
  }

  start("random");
})();
