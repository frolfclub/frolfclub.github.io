// Tiny BuzzFeed-style quiz engine.
// Define window.QUIZ = { title, intro, questions: [{ q, emoji, a: [[text, resultKey], ...] }], results: { key: { name, emoji, blurb } } }
// and include <div id="quiz"></div>.
(function () {
  const Q = window.QUIZ, root = document.getElementById("quiz");
  const css = document.createElement("style");
  css.textContent = `
    #quiz .qcard { background: var(--panel2); border: 2px outset #6a55a8; margin: 10px 0; padding: 10px; }
    #quiz .qcard h3 { margin: 0 0 8px; font: bold 15px Verdana; color: var(--yellow); }
    #quiz .qcard .em { font-size: 34px; float: right; }
    #quiz .opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 6px; clear: both; }
    #quiz .opts button { font: bold 12px Verdana; text-align: left; padding: 10px; background: #0c0619; color: var(--text); border: 2px outset #6a55a8; cursor: pointer; }
    #quiz .opts button:hover { background: #2f1f5a; }
    #quiz .opts button.sel { background: var(--line); color: #fff; border-style: inset; }
    #quiz .result { text-align: center; background: #000; border: 3px ridge var(--yellow); padding: 14px; margin-top: 12px; }
    #quiz .result .big { font: italic 900 30px Impact, sans-serif; color: var(--yellow); text-shadow: 3px 3px 0 var(--line); }
    #quiz .result .em { font-size: 70px; }`;
  document.head.appendChild(css);

  const answers = {};
  root.classList.add("no-throw");
  root.innerHTML = Q.questions.map((q, i) => `
    <div class="qcard" data-i="${i}"><span class="em">${q.emoji || "🥏"}</span><h3>${i + 1}. ${q.q}</h3>
      <div class="opts">${q.a.map(([t, k]) => `<button data-k="${k}">${t}</button>`).join("")}</div></div>`).join("") +
    `<p style="text-align:center"><button class="btn" id="qsubmit">REVEAL MY RESULT!!</button></p><div id="qresult"></div>`;

  root.addEventListener("click", (e) => {
    const b = e.target.closest(".opts button"); if (!b) return;
    const card = b.closest(".qcard");
    card.querySelectorAll("button").forEach((x) => x.classList.remove("sel"));
    b.classList.add("sel");
    answers[card.dataset.i] = b.dataset.k;
    const next = card.nextElementSibling;
    if (next && next.classList.contains("qcard") && answers[next.dataset.i] === undefined)
      next.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  document.getElementById("qsubmit").addEventListener("click", () => {
    const missing = Q.questions.length - Object.keys(answers).length;
    if (missing) { Frolf.toast(`You skipped ${missing} question${missing > 1 ? "s" : ""}. No mulligans.`); return; }
    const tally = {};
    Object.values(answers).forEach((k) => (tally[k] = (tally[k] || 0) + 1 + Math.random() * 0.1));
    const key = Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];
    const r = Q.results[key];
    const el = document.getElementById("qresult");
    el.innerHTML = `<div class="result"><div class="em">${r.emoji}</div><small>YOU GOT:</small><div class="big">${r.name}</div><p>${r.blurb}</p>
      <button class="btn alt" id="qshare">📋 Copy my result</button> <button class="btn pink" onclick="location.reload()">Retake</button></div>`;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    Frolf.discRain(25);
    document.getElementById("qshare").onclick = () => {
      navigator.clipboard && navigator.clipboard.writeText(`I got "${r.name}" ${r.emoji} on the ${Q.title} quiz at frolfclub.com 🥏`);
      Frolf.toast("Copied! Go flex on the group chat.");
    };
  });
})();
