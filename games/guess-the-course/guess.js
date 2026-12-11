(function () {
  const ROUNDS = 10;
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
  let deck, round, score, layers, locked;

  function haversineMi(a, b) {
    const R = 3958.8, toR = Math.PI / 180;
    const dLat = (b[0] - a[0]) * toR, dLon = (b[1] - a[1]) * toR;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * toR) * Math.cos(b[0] * toR) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function quip(mi) {
    if (mi < 15) return "🏆 ACE!!! Were you THERE?";
    if (mi < 75) return "Parked it! Tap-in birdie.";
    if (mi < 250) return "Circle 2. Solid par.";
    if (mi < 600) return "Scramble par. Your caddie is sighing.";
    if (mi < 1500) return "Bogey. Wrong region, right continent.";
    if (mi < 3000) return "OB. Re-tee from the drop zone.";
    return "You threw it into the ocean. Like, an actual ocean.";
  }

  function start() {
    deck = [...COURSES].sort(() => Math.random() - 0.5).slice(0, ROUNDS);
    round = 0; score = 0;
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
  }

  map.on("click", (e) => {
    if (locked || !deck) return;
    locked = true;
    const c = deck[round];
    const guess = [e.latlng.lat, ((e.latlng.lng + 540) % 360) - 180];
    const truth = [c[5], c[6]];
    const mi = haversineMi(guess, truth);
    const pts = Math.round(1000 * Math.exp(-mi / 400));
    score += pts;
    layers.push(L.marker(e.latlng, { icon: discIcon("#ff2e88") }).addTo(map));
    layers.push(L.marker(truth, { icon: basketIcon }).addTo(map));
    layers.push(L.polyline([e.latlng, truth], { color: "#ffe14d", weight: 3, dashArray: "6 6" }).addTo(map));
    map.fitBounds(L.latLngBounds([e.latlng, truth]).pad(0.3), { maxZoom: 7 });
    $("score").textContent = `Score: ${score.toLocaleString()}`;
    $("result").innerHTML = `<b style="font-size:15px;color:var(--yellow)">${quip(mi)}</b><br>
      <b>${c[0]}</b> is in ${c[1]}, ${c[2]}. Home of the <i>${c[3]}</i> (${c[4]}).<br>
      You were <b>${Math.round(mi).toLocaleString()} miles</b> off. +${pts} points.`;
    if (mi < 15) window.Frolf && Frolf.discRain(30);
    $("next").disabled = false;
  });

  let finished = false;
  $("next").addEventListener("click", () => {
    if (finished) { finished = false; start(); return; }
    if (round < ROUNDS - 1) { round++; show(); return; }
    const max = ROUNDS * 1000;
    const title = score > 8500 ? "Certified Tour Nerd 🤓" : score > 6500 ? "Touring Pro (in your mind)" :
      score > 4000 ? "Weekend Warrior" : score > 2000 ? "Lost in the Rough" : "Has Never Seen a Map";
    $("name").textContent = `FINAL: ${score.toLocaleString()} / ${max.toLocaleString()}`;
    $("result").innerHTML = `<b style="font-size:16px;color:var(--teal)">Your rank: ${title}</b>`;
    $("next").textContent = "Play again »";
    finished = true;
    locked = true;
    if (score > 6500) window.Frolf && Frolf.discRain(50);
  });

  start();
})();
