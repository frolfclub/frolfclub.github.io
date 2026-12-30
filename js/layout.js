// Wraps each page's <div id="content"> in the FrolfClub portal chrome.
// Pages set <body data-section="games|tools|quizzes|interactive|world|home">.
(function () {
  const SECTIONS = [
    ["home", "/", "Home"],
    ["games", "/games/", "Games"],
    ["tools", "/tools/", "Tools"],
    ["quizzes", "/quizzes/", "Quizzes"],
    ["interactive", "/interactive/", "FrolfClub Interactive"],
    ["world", "/world/", "Frolf World"],
  ];
  const NAV = {
    Games: [
      ["/games/arcade/", "Frolf Club Super Arcade", "new"],
      ["/games/putt/", "Chain Gang Putting", "hot"],
      ["/games/guess-the-course/", "Guess the Course", "new"],
      ["/games/pin-the-disc/", "Pin the Disc on the Basket", "new"],
    ],
    Tools: [
      ["/tools/putting-practice/", "Backyard Putting Drills", "new"],
      ["/tools/skins/", "Skins Tracker", "new"],
      ["/tools/spice/", "Spice Up Your Round"],
    ],
    Quizzes: [
      ["/quizzes/which-disc/", "Which Disc Are You?"],
      ["/quizzes/alter-ego/", "Your Frolf Alter Ego", "new"],
    ],
    Interactive: [
      ["/interactive/bag-tags/", "Get Your Bag Tag", "new"],
      ["/interactive/wall/", "The Infinite Scorecard Wall"],
      ["/interactive/hall-of-fame/", "Hall of Fame"],
    ],
  };
  const C = window.SITE_COPY || {};
  const TICKER = (C.ticker || []).join("   ✦   ");
  const DOD = C.discOfTheDay || [];
  const dod = DOD.length ? DOD[Math.floor(Date.now() / 86400000) % DOD.length] : null;

  const section = document.body.dataset.section || "home";
  const qp = new URLSearchParams(location.search);
  if (qp.has("decade")) sessionStorage.setItem("fc_decade", qp.get("decade"));
  const qd = qp.has("decade") ? qp.get("decade") : sessionStorage.getItem("fc_decade");
  if (qd && ["70s", "80s", "90s", "park"].includes(qd)) document.body.dataset.theme = qd;
  if (document.body.dataset.theme === "80s") delete document.body.dataset.theme; // base CSS is the 80s look
  const theme = document.body.dataset.theme || "80s"; // pages default to data-theme="park"; ?decade=80s|70s|90s overrides
  const content = document.getElementById("content");

  // The park look is a one-page site: the home page board links to everything, so the section
  // lists send people there. The full portal below is only for the secret decades and ?preview=1.
  if (qp.has("preview")) sessionStorage.setItem("fc_preview", qp.get("preview") === "0" ? "" : "1");
  const preview = !!sessionStorage.getItem("fc_preview");
  const onePage = theme === "park" && !preview;
  if (theme === "park" && location.pathname === "/retro/") { location.replace("/"); return; }
  if (onePage && ["/games/", "/tools/", "/quizzes/", "/interactive/"].includes(location.pathname)) { location.replace("/"); return; }

  const sideList = (title, items) => `
    <div class="box"><h3>${title}</h3><div class="in"><ul>
      ${items.map(([href, label, badge]) => `<li><a href="${href}">${label}</a>${badge ? `<span class="${badge}">${badge.toUpperCase()}!</span>` : ""}</li>`).join("")}
    </ul></div></div>`;



  const banner80 = `
  <div id="banner">
    <svg viewBox="0 0 1000 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2a0b4f"/><stop offset=".45" stop-color="#b3176f"/>
          <stop offset=".75" stop-color="#ff7a18"/><stop offset="1" stop-color="#ffd23f"/>
        </linearGradient>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe14d"/><stop offset="1" stop-color="#ff2e88"/>
        </linearGradient>
        <clipPath id="sunclip"><circle cx="640" cy="95" r="62"/></clipPath>
      </defs>
      <rect width="1000" height="150" fill="url(#sky)"/>
      <g clip-path="url(#sunclip)">
        <rect x="570" y="30" width="140" height="130" fill="url(#sun)"/>
        ${[78, 90, 100, 109, 117, 124].map((y, i) => `<rect x="570" y="${y}" width="140" height="${2 + i}" fill="#b3176f"/>`).join("")}
      </g>
      <path d="M0 115 L90 70 L160 100 L260 55 L360 105 L470 65 L560 110 L700 60 L820 105 L900 75 L1000 108 V150 H0Z" fill="#3b1060" opacity=".9"/>
      <rect y="118" width="1000" height="32" fill="#14361f"/>
      ${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 83}" y1="118" x2="${500 + (i * 83 - 500) * 2.4}" y2="150" stroke="#19f0d8" stroke-opacity=".5"/>`).join("")}
      <line x1="0" y1="126" x2="1000" y2="126" stroke="#19f0d8" stroke-opacity=".4"/>
      <line x1="0" y1="137" x2="1000" y2="137" stroke="#19f0d8" stroke-opacity=".4"/>
      ${[[455, 1], [500, 1.3], [535, .9], [930, 1.4], [975, 1.1], [880, .8]].map(([x, s]) =>
        `<g transform="translate(${x} 122) scale(${s})" fill="#0b2a16"><path d="M0 -60 L14 -30 L7 -30 L18 -10 L-18 -10 L-7 -30 L-14 -30Z"/><rect x="-3" y="-10" width="6" height="10" fill="#3a1e0e"/></g>`).join("")}
      <!-- the basket -->
      <g transform="translate(790 46)" stroke="#e8eef5" stroke-width="2" fill="none">
        <rect x="-2" y="0" width="4" height="78" fill="#e8eef5"/>
        <ellipse cx="0" cy="4" rx="26" ry="5" fill="#ffe14d" stroke="#ffe14d"/>
        ${Array.from({ length: 9 }, (_, i) => `<path d="M${-22 + i * 5.5} 7 Q ${(-22 + i * 5.5) * .45} 24 ${(-22 + i * 5.5) * .3} 40" stroke-width="1.2"/>`).join("")}
        <path d="M-26 40 L26 40 L20 58 L-20 58Z" fill="rgba(232,238,245,.25)"/>
        <ellipse cx="0" cy="40" rx="26" ry="4"/>
      </g>
      <!-- tee sign -->
      <g transform="translate(880 70)">
        <rect x="-3" y="20" width="6" height="35" fill="#5a3216"/>
        <rect x="-34" y="0" width="68" height="34" fill="#8a5a2b" stroke="#3a1e0e" stroke-width="2"/>
        <text x="0" y="14" fill="#ffe14d" font-family="Impact" font-size="11" text-anchor="middle">HOLE 1 · PAR 3</text>
        <text x="0" y="28" fill="#fff" font-family="Verdana" font-size="9" text-anchor="middle">285 FT</text>
      </g>
    </svg>
    <a class="title" href="/" id="logo">FROLFCLUB.COM</a>
    <div class="sub">${C.tagline || ""}</div>${C.est ? `<div class="est">${C.est}</div>` : ""}
  </div>`;

  const banner70 = `
  <div id="banner">
    <svg viewBox="0 0 1000 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="1000" height="150" fill="#f6dfa4"/>
      ${["#6b7a2a", "#e8a33d", "#c8541f", "#8a3a12"].map((c, i) => `<path d="M560 150 A ${200 - i * 34} ${200 - i * 34} 0 0 1 ${960 - i * 68} 150" fill="none" stroke="${c}" stroke-width="30"/>`).join("")}
      <circle cx="760" cy="150" r="56" fill="#fff2c9"/>
      <path d="M0 120 Q 150 85 300 115 T 600 112 T 1000 118 V150 H0Z" fill="#6b7a2a"/>
      <path d="M0 135 Q 200 115 420 132 T 1000 130 V150 H0Z" fill="#4f5a1d"/>
      ${[[470, 1], [520, 1.25], [920, 1.1], [965, .85]].map(([x, s]) =>
        `<g transform="translate(${x} 128) scale(${s})"><rect x="-3" y="-14" width="6" height="14" fill="#4a2c17"/><circle cx="0" cy="-30" r="22" fill="#4f5a1d"/><circle cx="-12" cy="-22" r="14" fill="#6b7a2a"/></g>`).join("")}
      <!-- 1975 pole hole: a pole with a tray, the original target -->
      <g transform="translate(850 58)"><rect x="-3" y="0" width="6" height="70" fill="#3b2414"/><path d="M-26 34 L26 34 L18 50 L-18 50Z" fill="#c8541f" stroke="#3b2414" stroke-width="2"/></g>
      <text x="850" y="40" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="11" fill="#3b2414">POLE HOLE</text>
    </svg>
    <a class="title" href="/" id="logo">frolfclub.com</a>
    <div class="sub" style="color:#3b2414;text-shadow:none">${C.tagline || ""}</div>${C.est ? `<div class="est">${C.est}</div>` : ""}
  </div>`;

  const banner90 = `
  <div id="banner">
    <svg viewBox="0 0 1000 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="1000" height="150" fill="#00b3b3"/>
      <polygon points="0,0 1000,0 1000,40 0,95" fill="#7b2cbf"/>
      ${Array.from({ length: 18 }, (_, i) => { const x = (i * 137) % 1000, y = (i * 53) % 140, c = ["#ffde00", "#ff1f8e", "#fff", "#000"][i % 4];
        return i % 3 === 0 ? `<polygon points="${x},${y} ${x + 18},${y + 4} ${x + 6},${y + 20}" fill="${c}"/>`
          : i % 3 === 1 ? `<path d="M${x} ${y} q 8 -10 16 0 t 16 0 t 16 0" stroke="${c}" stroke-width="4" fill="none"/>`
          : `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${c}" stroke-width="3"/>`; }).join("")}
      <rect y="122" width="1000" height="28" fill="#000"/>
      ${Array.from({ length: 25 }, (_, i) => `<rect x="${i * 40}" y="122" width="20" height="28" fill="#ffde00" opacity=".9"/>`).join("")}
      <!-- basket with sunglasses, obviously -->
      <g transform="translate(800 30)" stroke="#000" stroke-width="3">
        <rect x="-3" y="0" width="6" height="92" fill="#ff1f8e"/>
        <ellipse cx="0" cy="6" rx="30" ry="7" fill="#ffde00"/>
        ${Array.from({ length: 7 }, (_, i) => `<path d="M${-18 + i * 6} 12 L ${(-18 + i * 6) * .3} 44" stroke-width="2"/>`).join("")}
        <path d="M-30 48 L30 48 L22 68 L-22 68Z" fill="#fff"/>
        <rect x="-22" y="20" width="18" height="9" fill="#000"/><rect x="4" y="20" width="18" height="9" fill="#000"/><line x1="-4" y1="24" x2="4" y2="24"/>
      </g>
    </svg>
    <a class="title" href="/" id="logo">FROLFCLUB.COM</a>
    <div class="sub">${C.tagline || ""}</div>${C.est ? `<div class="est">${C.est}</div>` : ""}
  </div>`;
  const bannerPark = `
  <div id="banner" style="border-bottom:4px solid #5e3a1c">
    <svg viewBox="0 0 1000 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5"/></filter>
        <filter id="dirt"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .17  0 0 0 0 .08  0 0 0 1.4 -.55"/></filter>
        <pattern id="pp" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#ece0bd"/><circle cx="2" cy="3" r=".6" fill="#d9c99d"/></pattern>
        <pattern id="pw" width="60" height="12" patternUnits="userSpaceOnUse"><rect width="60" height="12" fill="#7a4d27"/><path d="M0 4 Q 15 2 30 5 T 60 4" stroke="#5e3a1c" fill="none"/><path d="M0 9 Q 20 11 40 8 T 60 9" stroke="#8d5c31" fill="none"/></pattern>
      </defs>
      <rect width="1000" height="150" fill="url(#pp)"/>
      <path d="M560 95 Q 620 60 700 80 Q 760 95 740 125 Q 700 150 630 140 Q 570 130 560 95Z" fill="#8cc4d8" stroke="#5a93a8" stroke-width="2"/>
      <path d="M470 140 C 520 60, 640 30, 760 40 S 900 90, 960 60" fill="none" stroke="#a8cf78" stroke-width="22" stroke-linecap="round"/>
      <path d="M470 140 C 520 60, 640 30, 760 40 S 900 90, 960 60" fill="none" stroke="#c7e3a3" stroke-width="7" stroke-linecap="round"/>
      <path d="M440 20 C 520 110, 700 150, 990 120" fill="none" stroke="#a88b5c" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>
      ${Array.from({ length: 34 }, (_, i) => { const x = 440 + (i * 83) % 560, y = 10 + (i * 37) % 135;
        if ((x > 560 && x < 750 && y > 70) || Math.abs(y - (140 - (x - 470) * .18)) < 14) return "";
        return i % 2 ? `<g transform="translate(${x} ${y})"><g class="sway" style="animation-delay:-${i % 5}s"><circle r="10" fill="#3f6b35"/><circle cx="-4" cy="-4" r="6" fill="#558a47"/></g></g>`
          : `<g transform="translate(${x} ${y})"><g class="sway" style="animation-delay:-${i % 4}s"><path d="M0 -14 L8 5 L-8 5Z" fill="#2f5a2a"/><path d="M0 -6 L9 10 L-9 10Z" fill="#3c6e34"/></g></g>`; }).join("")}
      <rect x="463" y="134" width="16" height="9" fill="#9a9a9a" stroke="#555" transform="rotate(-50 471 138)"/>
      <g transform="translate(960 60)"><g class="chains"><rect x="-1.5" y="-18" width="3" height="22" fill="#555"/><ellipse cx="0" cy="-17" rx="9" ry="3" fill="#f2c230" stroke="#333"/><path d="M-6 -15 L-3 -5 M0 -15 L0 -5 M6 -15 L3 -5" stroke="#777"/><path d="M-9 -4 L9 -4 L6 3 L-6 3Z" fill="#bbb" stroke="#333"/></g></g>
      <!-- a disc that flies the fairway forever -->
      <g><ellipse rx="7" ry="3.5" fill="#e2453c" stroke="#3d2412" stroke-width="1.5">
        <animateMotion dur="5s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.55;1" calcMode="linear" path="M471 136 C 520 60, 640 30, 760 40 S 900 90, 958 52"/>
        <animate attributeName="ry" values="3.5;1.5;3.5" dur=".35s" repeatCount="indefinite"/></ellipse></g>
      <path d="M440 100 L 520 70 L 540 10" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5"/>
      <text x="520" y="30" font-family="Permanent Marker, cursive" font-size="12" fill="#222" opacity=".5" transform="rotate(4 520 30)">dave was here</text>
      <rect width="1000" height="150" filter="url(#dirt)" opacity=".3"/>
      <rect x="0" y="0" width="455" height="150" fill="url(#pw)"/>
      <rect x="0" y="0" width="455" height="150" filter="url(#dirt)" opacity=".45"/>
      <rect x="12" y="12" width="431" height="126" fill="none" stroke="#3d2412" stroke-width="3" rx="4"/>
      <circle cx="26" cy="26" r="4" fill="#3d2412"/><circle cx="429" cy="26" r="4" fill="#3d2412"/><circle cx="26" cy="124" r="4" fill="#3d2412"/><circle cx="429" cy="124" r="4" fill="#3d2412"/>
    </svg>
    <a class="title" href="/" id="logo" style="font:42px 'Permanent Marker',cursive;letter-spacing:1px;background:none;color:#efe4c8;-webkit-text-stroke:0;filter:url(#rough);transform:rotate(-2deg);opacity:.92;left:34px;top:30px">FROLFCLUB.COM</a>
    <div class="sub" style="color:#efe4c8;font-family:'Special Elite',monospace;left:36px;top:92px;text-shadow:1px 1px 0 #3d2412">${C.tagline || ""}</div>${C.est ? `<div class="est" style="color:#efe4c8;font-family:'Special Elite',monospace;left:36px;top:112px;letter-spacing:2px">${C.est.toUpperCase()}</div>` : ""}
    ${C.sticker ? `<div class="sticker">${C.sticker[0]}<br><small>${C.sticker[1]}</small></div>` : ""}
  </div>`;
  const banner = { "70s": banner70, "90s": banner90, park: bannerPark }[theme] || banner80;

  const topnav = `<div id="topnav">${SECTIONS.map(([k, href, label]) =>
    `<a href="${href}" class="${k === section ? "on" : ""}">${label}</a>`).join("")}</div>
    <div id="ticker"><span>${TICKER}</span></div>`;

  const left = `
    ${Object.entries(NAV).map(([t, items]) => sideList(t, items)).join("")}
    ${sideList("Frolf World", [["/world/", "Links to the Outside"]])}`;

  const right = `
    <div class="box"><h3>Play Now</h3><div class="in"><ul>
      <li><a href="/games/arcade/">Frolf Club Super Arcade</a></li>
      <li><a href="/games/guess-the-course/">Guess the Course</a></li>
      <li><a href="/games/putt/">Chain Gang Putting</a></li>
    </ul></div></div>
    ${dod ? `<div class="box"><h3>Disc of the Day</h3><div class="in"><b class="dod">${dod[0]}</b><br><small>${dod[1]}</small></div></div>` : ""}
    <div class="box"><h3>Daily Course Check</h3><div class="in">
      Same 10 courses for everyone today. <a href="/games/guess-the-course/">Play it</a> and compare scores with friends.</div></div>`;

  const footer = `
    <div id="footer">
      <a href="/">Home</a>|<a href="/games/">Games</a>|<a href="/tools/">Tools</a>|<a href="/quizzes/">Quizzes</a>|<a href="/interactive/">Interactive</a>|<a href="/world/">Frolf World</a><br><br>
      © ${new Date().getFullYear()} FrolfClub.com${C.footer ? " · " + C.footer : ""}
    </div>`;

  const wrap = document.createElement("div");
  wrap.id = "wrap";
  if (onePage) {
    wrap.className = "one-page";
    wrap.innerHTML = `<div id="signpost"><a class="back" href="/">« Back</a><a class="name" href="/">FROLFCLUB.COM</a></div>
      <div id="cols"><div id="mid"></div></div>
      <div id="footer">© ${new Date().getFullYear()} FrolfClub.com${C.footer ? " · " + C.footer : ""}</div>`;
  } else wrap.innerHTML = banner + topnav + `<div id="cols"><div id="left">${left}</div><div id="mid"></div><div id="right">${right}</div></div>` + footer;
  content.parentNode.insertBefore(wrap, content);
  wrap.querySelector("#mid").appendChild(content);

  // ---------- GoatCounter page stats (code set in js/copy.js) ----------
  if (C.goatcounter && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    const gc = document.createElement("script");
    gc.async = true; gc.src = "//gc.zgo.at/count.js";
    gc.dataset.goatcounter = `https://${C.goatcounter}.goatcounter.com/count`;
    document.body.appendChild(gc);
  }

  // ---------- Not-ready-yet lockout ----------
  // Only these pages are open to visitors. Everything else is greyed out and unclickable.
  // Add ?preview=1 to any URL to unlock everything for this browser session (for reviewing).
  const LIVE = ["/", "/games/", "/games/arcade/", "/games/putt/", "/games/guess-the-course/"];
  if (!preview) {
    document.querySelectorAll('a[href^="/"]').forEach((a) => {
      const path = new URL(a.href, location.origin).pathname;
      if (LIVE.includes(path)) return;
      a.classList.add("locked");
      a.setAttribute("aria-disabled", "true");
      a.setAttribute("tabindex", "-1");
      a.title = "Coming soon";
      a.addEventListener("click", (e) => e.preventDefault());
      if (a.classList.contains("tile")) a.insertAdjacentHTML("afterbegin", '<span class="soon-tape">COMING SOON</span>');
    });
  }

})();
