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
  const TICKER = [
    "*** WELCOME TO FROLFCLUB.COM *** THE #1 DISC GOLF SITE ON THE INFORMATION SUPERHIGHWAY",
    "BREAKING: local man throws putter 400 ft, insists it was 'all wrist'",
    "NEW GAME: Guess the Course! Can you find Maple Hill on a map? (it's in Massachusetts, you're welcome)",
    "TREE UPDATE: the tree in the corner has now eaten 4,818 discs",
    "REMINDER: do NOT call it 'frisbee golf' near the guy with the 40 lb bag",
    "THIS SITE IS Y2K COMPLIANT",
    "Sign up for our newsletter! (there is no newsletter)",
  ].join("   ✦   ");

  const section = document.body.dataset.section || "home";
  const content = document.getElementById("content");

  const sideList = (title, items) => `
    <div class="box"><h3>${title}</h3><div class="in"><ul>
      ${items.map(([href, label, badge]) => `<li><a href="${href}">${label}</a>${badge ? `<span class="${badge}">${badge.toUpperCase()}!</span>` : ""}</li>`).join("")}
    </ul></div></div>`;

  // Hit counter: real local visits + a very believable base number
  const visits = (+localStorage.getItem("fc_hits") || 0) + 1;
  localStorage.setItem("fc_hits", visits);
  const hits = String(1983000 + Math.floor(Date.now() / 86400000) % 9000 * 7 + visits).padStart(8, "0");

  const DISCS_OF_DAY = [
    ["The Wet Sock", "Speed 13 | Glide 1 | Smell 11"],
    ["Pond Seeker", "Overstable toward water"],
    ["The Tree Magnet", "Finds bark from 300 ft"],
    ["Grandpa's Frisbee", "Speed 2 | Glide 9 | Nostalgia 10"],
    ["The Ankle Biter", "Rolls. Always rolls."],
    ["Hyzer Bomb 3000", "Fades into next week"],
  ];
  const dod = DISCS_OF_DAY[Math.floor(Date.now() / 86400000) % DISCS_OF_DAY.length];

  const ADS = [
    ["linear-gradient(#ffe14d,#ff8c1a)", "🏆 CONGRATULATIONS!!<br>You are the 1,000,000th thrower!<br><u>CLICK HERE</u> to claim your FREE Walkman*", "*not a real Walkman"],
    ["linear-gradient(#19f0d8,#1e7a3c)", "HIT THE BASKET<br>🥏 → 🧺<br>WIN A FREE iPOD!!", "iPod is a drawing of an iPod"],
    ["linear-gradient(#ff9de2,#ff2e88)", "HOT SINGLES<br>(discs)<br>IN YOUR AREA", "they're in the pond"],
  ];
  const ad = ADS[Math.floor(Math.random() * ADS.length)];

  const banner = `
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
    <div class="sub">★ Disc Golf Games · Tools · Quizzes · Nonsense ★</div>
    <div class="est">Est. 1983 · Serving the frolf community since the dawn of the Walkman</div>
  </div>`;

  const topnav = `<div id="topnav">${SECTIONS.map(([k, href, label]) =>
    `<a href="${href}" class="${k === section ? "on" : ""}">${label}</a>`).join("")}</div>
    <div id="ticker"><span>${TICKER}</span></div>`;

  const left = `
    ${Object.entries(NAV).map(([t, items]) => sideList(t, items)).join("")}
    ${sideList("Frolf World", [["/world/", "Links to the Outside"]])}
    <div class="box"><h3>Webring</h3><div class="in" style="text-align:center">
      <a href="/world/">« prev</a> | <a href="/world/">random</a> | <a href="/world/">next »</a><br>
      <small>The Frolf Webring</small></div></div>`;

  const right = `
    <div class="box"><h3>Hit Counter</h3><div class="in" style="text-align:center">
      <span class="counter" title="totally real">${hits}</span><br><small>you've been here ${visits}x</small></div></div>
    <div class="box"><h3>Disc of the Day</h3><div class="in">
      <b style="color:var(--yellow)">${dod[0]}</b><br><small>${dod[1]}</small></div></div>
    <a class="ad no-throw" id="fake-ad" href="#" style="background:${ad[0]}">${ad[1]}<br><small style="font-weight:normal">${ad[2]}</small></a>
    <div class="box" style="margin-top:8px"><h3>Poll</h3><div class="in" id="poll">
      <b>Best way to lose a disc?</b><br>
      ${["Pond", "Tall grass", "Tree (stuck forever)", "Left it on hole 7"].map((o, i) => `<label><input type="radio" name="p" value="${i}"> ${o}</label><br>`).join("")}
      <button class="btn" style="margin-top:4px" id="vote">Vote!</button></div></div>`;

  const footer = `
    <div id="footer">
      <a href="/">Home</a>|<a href="/games/">Games</a>|<a href="/tools/">Tools</a>|<a href="/quizzes/">Quizzes</a>|<a href="/interactive/">Interactive</a>|<a href="/world/">Frolf World</a><br><br>
      Best viewed in Netscape Navigator 4.0 at 800×600 · © 1983–${new Date().getFullYear()} FrolfClub.com · Not affiliated with anybody serious.<br>
      No discs were harmed in the making of this website (several were lost).
    </div>`;

  const wrap = document.createElement("div");
  wrap.id = "wrap";
  wrap.innerHTML = banner + topnav + `<div id="cols"><div id="left">${left}</div><div id="mid"></div><div id="right">${right}</div></div>` + footer;
  content.parentNode.insertBefore(wrap, content);
  wrap.querySelector("#mid").appendChild(content);

  // Fake ad + poll behavior
  wrap.querySelector("#fake-ad").addEventListener("click", (e) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    window.Frolf && Frolf.discRain(15);
    window.Frolf && Frolf.toast("LOL. There is no prize. There was never a prize. 🥏");
  });
  wrap.querySelector("#vote").addEventListener("click", () => {
    const pct = [41, 23, 31, 5];
    wrap.querySelector("#poll").innerHTML = "<b>Results:</b><br>" +
      ["Pond", "Tall grass", "Tree", "Hole 7"].map((o, i) =>
        `${o}<div style="background:#000;border:1px solid #555"><div style="width:${pct[i]}%;background:var(--line);height:8px"></div></div>`).join("") +
      "<small>Total votes: 1,983,412</small>";
  });
})();
