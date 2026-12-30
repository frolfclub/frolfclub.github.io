// Frolf Club shared chaos. No frameworks, no build step, no shame.
(function () {
  const COLORS = ["#ff4f79", "#ffd23f", "#4fc3ff", "#9b5cff", "#ff8a3d", "#5cff9d", "#ffffff"];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------- Toasts ----------
  let toastEl, toastTimer;
  function toast(msg, ms = 2200) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
  }

  // ---------- Disc throwing ----------
  const THROW_CALLS = [
    "HYZER!", "ANHYZER!", "Roller... oh no.", "Grip lock!", "That's a turnover", "FORE!",
    "Parked it!", "Tree kick!", "Big skip!", "OB, re-tee", "Chains? Chains?!", "Sidearm sorcery",
    "Flex shot!", "Thumber?!", "Smooth release", "Into the pond. Again.",
  ];

  function throwDisc(x, y, opts = {}) {
    const d = document.createElement("div");
    d.className = "disc";
    d.style.background = opts.color || pick(COLORS);
    document.body.appendChild(d);

    const W = window.innerWidth, H = window.innerHeight;
    const dir = opts.dir ?? (Math.random() < 0.5 ? -1 : 1);
    const dist = W * (0.6 + Math.random() * 0.6);
    const fade = Math.random() * 0.5 + 0.3; // how hard it fades at the end
    const height = H * (0.2 + Math.random() * 0.35);
    const duration = opts.duration || 1400 + Math.random() * 900;
    const start = performance.now();

    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      // Straight-ish flight, then a late fade (hyzer curve)
      const dx = dir * dist * t;
      const dy = -height * Math.sin(Math.PI * t) + fade * H * 0.25 * t * t * t;
      const curve = -dir * fade * 140 * t * t; // late fade back
      const spin = t * 1440 * dir;
      const scale = 1 - 0.4 * Math.sin(Math.PI * t) * 0.5;
      d.style.transform =
        `translate(${x - 27 + dx + curve}px, ${y - 27 + dy}px) rotate(${spin}deg) scaleY(${0.55 + 0.45 * (1 - Math.sin(Math.PI * t))}) scale(${scale})`;
      d.style.left = "0"; d.style.top = "0";
      if (t < 1) requestAnimationFrame(frame);
      else d.remove();
    }
    requestAnimationFrame(frame);
  }

  function discRain(n = 40) {
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        throwDisc(Math.random() * window.innerWidth, window.innerHeight * (0.3 + Math.random() * 0.6));
      }, i * 60);
    }
  }

  let throwCount = 0;
  document.addEventListener("click", (e) => {
    if (e.target.closest("a, button, input, select, textarea, .no-throw")) return;
    throwDisc(e.clientX, e.clientY);
    throwCount++;
    const SC = window.SITE_COPY || {};
    if (SC.throwCalls && SC.throwCalls.length && Math.random() < (SC.throwCallChance || 0)) toast(pick(SC.throwCalls), 1200);
    if (throwCount === 25) toast("25 throws. Your arm is fine. Probably.");
    if (throwCount === 100) { toast("💯 100 THROWS. Tennis elbow unlocked."); discRain(60); }
    if (throwCount === 420) toast("Nice. Now go outside and play a real round.");
  });

  // ---------- Easter eggs ----------
  // 1. Konami code = ACE
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let kIdx = 0;
  // 2. Typed words
  let typed = "";
  const WORDS = {
    fore: () => { document.body.classList.add("upside"); toast("FORE!!! 🙃"); setTimeout(() => document.body.classList.remove("upside"), 2500); },
    ace: () => { discRain(50); toast("🏆 ACE! Drinks are on you."); },
    chains: () => toast("🔗 *ching ching ching ching*"),
    mulligan: () => toast("Mulligans are for golfers with carts."),
    frolf: () => toast("You said the word. Welcome to the club. 🥏"),
    vhs: () => { document.body.classList.add("vhs"); toast("📼 Be kind, rewind."); setTimeout(() => document.body.classList.remove("vhs"), 2000); },
    // Secret decade switcher: type a year
    "1975": () => { toast("✌ Far out. Taking you back to 1975…"); setTimeout(() => (location.search = "?decade=70s"), 900); },
    "1983": () => { toast("📼 1983: short shorts and neon. Rewinding…"); setTimeout(() => (location.search = "?decade=80s"), 900); },
    "1995": () => { toast("💾 Dialing up 1995… *screech*"); setTimeout(() => (location.search = "?decade=90s"), 900); },
    "2026": () => { toast("Back to the present. It's grimy here."); setTimeout(() => (location.search = "?decade=park"), 900); },
    beer: () => toast("🍺 The tip jar is coming soon. Honest."),
  };
  document.addEventListener("keydown", (e) => {
    kIdx = e.key === KONAMI[kIdx] ? kIdx + 1 : (e.key === KONAMI[0] ? 1 : 0);
    if (kIdx === KONAMI.length) {
      kIdx = 0;
      discRain(80);
      toast("⬆⬆⬇⬇⬅➡⬅➡🅱🅰 — INFINITE MULLIGANS ACTIVATED (not really)", 3500);
    }
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-12);
      for (const w in WORDS) if (typed.endsWith(w)) { WORDS[w](); typed = ""; }
    }
  });

  // 3. Click the banner sky 5 times
  let logoClicks = 0, logoTimer;
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#banner svg")) return;
    if (++logoClicks >= 5) {
      logoClicks = 0;
      toast("☀️ You poked the sun 5 times. Secret clubhouse found: it's a parking lot with a cooler. 🧊", 3500);
      document.querySelectorAll("#banner svg").forEach(s => s.style.filter = s.style.filter ? "" : "hue-rotate(160deg)");
    }
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => (logoClicks = 0), 1500);
  });

  // 4. The Tree. It is always there. It is always hungry.
  const TREE_LINES = [
    "🌲 The tree says: 'Mine now.'",
    "🌲 90% air. The tree is the other 10%.",
    "🌲 Tree kick to the right! It went... into another tree.",
    "🌲 This tree has eaten 4,817 discs. Yours is #4,818.",
    "🌲 *rustles smugly*",
    "🌲 You hit the only tree in the field. Impressive.",
  ];
  let treeHits = 0;
  function addTree() {
    const planted = document.getElementById("the-tree"); // the home page has its own
    const t = planted || document.createElement("div");
    t.title = "Do not trust this tree";
    if (!planted) { t.className = "tree no-throw"; t.textContent = "🌲"; }
    t.addEventListener("click", () => {
      treeHits++;
      t.classList.remove("shake"); void t.offsetWidth; t.classList.add("shake");
      if (treeHits === 10) {
        toast("🌲 FINE. Here are all your discs back.", 3000);
        const r = t.getBoundingClientRect();
        for (let i = 0; i < 30; i++) setTimeout(() => throwDisc(r.left + r.width / 2, r.top + 30, { dir: -1 }), i * 50);
      } else {
        toast(pick(TREE_LINES));
      }
    });
    if (!planted) document.body.appendChild(t);
  }

  // 5. Console greeting for the nerds
  console.log("%c🥏 FROLF CLUB 🥏", "font-size:28px;font-weight:900;color:#ff4f79");
  console.log("Snooping in the console? Try typing 'ace', 'fore' or the Konami code on the page.");

  document.addEventListener("DOMContentLoaded", addTree);
  window.Frolf = { throwDisc, discRain, toast, pick };
})();
