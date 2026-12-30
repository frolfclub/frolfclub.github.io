// Home page: text from copy.js, stats, the ?preview=1 list, and the disc that crosses the top bar as you scroll.
(function () {
  const $ = (id) => document.getElementById(id), C = window.SITE_COPY || {};
  if (C.tagline) $("tagline").textContent = C.tagline;
  $("fine").textContent = `© ${new Date().getFullYear()} FrolfClub.com${C.footer ? " · " + C.footer : ""}`;

  // ?preview=1 lists the unfinished pages (same switch as layout.js); ?preview=0 turns it off
  let preview = false;
  try {
    const q = new URLSearchParams(location.search).get("preview");
    if (q !== null) sessionStorage.setItem("fc_preview", q === "0" ? "" : "1");
    preview = !!sessionStorage.getItem("fc_preview");
  } catch (e) {}
  if (preview) {
    $("unfinished").hidden = false;
    $("unfinished").innerHTML = "Unfinished: " + ["/games/pin-the-disc/", "/tools/putting-practice/", "/tools/skins/", "/tools/spice/", "/quizzes/which-disc/", "/quizzes/alter-ego/", "/interactive/bag-tags/", "/interactive/wall/", "/interactive/hall-of-fame/", "/world/"]
      .map((p) => `<a href="${p}">${p.split("/").filter(Boolean).pop().replace(/-/g, " ")}</a>`).join(" · ");
  }

  if (C.goatcounter && /(^|\.)frolfclub\.com$/.test(location.hostname)) {
    const gc = document.createElement("script");
    gc.async = true; gc.src = "//gc.zgo.at/count.js";
    gc.dataset.goatcounter = `https://${C.goatcounter}.goatcounter.com/count`;
    document.body.appendChild(gc);
  }

  const bar = $("flight"), puck = $("puck"), chains = $("chains"), still = matchMedia("(prefers-reduced-motion: reduce)");
  let queued = false, landed = false;
  function fly() {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const q = max > 4 ? Math.min(1, Math.max(0, (scrollY / max) * 1.03)) : 0;
    puck.style.transform = `translate3d(${(bar.clientWidth - 36) * q}px,0,0) rotate(${still.matches ? 0 : q * 1080}deg)`;
    if (q >= 0.995 && !landed) { landed = true; chains.classList.add("jingle"); }
    if (q < 0.95 && landed) { landed = false; chains.classList.remove("jingle"); }
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(fly); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  addEventListener("pageshow", ask);
  ask();
})();
