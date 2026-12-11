// Add rules here. Tags are just for fun labels.
const RULES = [
  ["Opposite hand only this hole.", "pain"],
  ["Every throw must be a roller. Yes, even putts.", "pain"],
  ["You must announce every throw like a sports commentator.", "social"],
  ["Putt with your eyes closed. A buddy guides you with bird calls.", "social"],
  ["Throw from your knees. Your knees will remember this.", "pain"],
  ["Loser of this hole carries everyone's bag next hole.", "stakes"],
  ["Pick a disc from someone else's bag, blindfolded. Throw it.", "chaos"],
  ["Tomahawk or thumber only.", "chaos"],
  ["Hit a tree? Hug the tree. Out loud, say 'I'm sorry.'", "social"],
  ["Every throw has to start with a 360 spin. Commit.", "chaos"],
  ["Putter-only hole. Drivers are lava.", "skill"],
  ["Best throw of the group: everyone plays from there (scramble).", "team"],
  ["Worst throw of the group: everyone plays from there (worst-ball).", "team"],
  ["Mini marker relay: you have to flip your mini with your foot.", "chaos"],
  ["Speak only in disc golf terms until you hole out.", "social"],
  ["Hum the Jeopardy theme during every putt. Not yours. Theirs.", "social"],
  ["Upside-down disc for your drive. It's called a 'grenade'. Look it up.", "chaos"],
  ["Ace this hole and everyone buys you a beverage of your choosing.", "stakes"],
  ["Ace this hole and YOU buy everyone a beverage (the classic).", "stakes"],
  ["Throw with your non-dominant foot planted. Yeah, figure it out.", "pain"],
  ["Lowest score picks the next hole's rule.", "stakes"],
  ["Bigfoot rule: you can only walk in giant exaggerated steps this hole.", "chaos"],
  ["Every missed putt = one compliment to the basket.", "social"],
  ["Pick a random stranger's disc color as your 'lucky color'. Throw that color only.", "chaos"],
  ["Stand on one leg for every putt. Flamingo mode.", "skill"],
  ["Must throw while saying 'frolf' as you release.", "social"],
  ["Play this hole with exactly one disc. No backups.", "skill"],
  ["If you go OB, you must narrate it like a nature documentary.", "social"],
  ["Trade bags with the person to your left for this hole.", "chaos"],
  ["Ultimate rule: before teeing off, you must catch a pass from a buddy.", "team"],
];

const display = document.getElementById("rule-display");
const ninjaEgg = "Secret rule: you found the secret rule. You win. Go home. 🏆";

function randomRule() {
  if (Math.random() < 0.02) return ninjaEgg;
  return RULES[Math.floor(Math.random() * RULES.length)][0];
}

document.getElementById("spin").addEventListener("click", () => {
  let n = 0;
  display.classList.add("spinning");
  const iv = setInterval(() => {
    display.textContent = randomRule();
    if (++n > 14) {
      clearInterval(iv);
      display.classList.remove("spinning");
      const r = randomRule();
      display.textContent = r;
      const rect = display.getBoundingClientRect();
      Frolf.throwDisc(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (r === ninjaEgg) Frolf.discRain(40);
    }
  }, 70);
});

document.getElementById("spin9").addEventListener("click", () => {
  const shuffled = [...RULES].sort(() => Math.random() - 0.5).slice(0, 9);
  document.getElementById("nine").innerHTML =
    shuffled.map(([r], i) => `<li><b>Hole ${i + 1}:</b> ${r}</li>`).join("");
  Frolf.toast("Your cursed scorecard is ready. 📋");
});

document.getElementById("all-rules").innerHTML =
  RULES.map(([r, tag]) => `<li>${r}<span class="tag">${tag}</span></li>`).join("");
