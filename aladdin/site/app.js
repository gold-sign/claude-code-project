// מנוע השיעור: ניווט בין שקפים, קריינות, הנפשת סצנות ושאלות.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PH = ["פתיחה", "הדמויות", "הסיפור", "סיכום"];
const SL = [{ ph: 0, t: "cover" }, { ph: 0, t: "song" }, { ph: 0, t: "agenda" }, { ph: 1, t: "cast" }];
STATIONS.forEach((st, si) => SL.push({ ph: 2, t: "station", st, si }));
SL.push({ ph: 3, t: "summary" }, { ph: 3, t: "end" });

let I = 0, STEP = 0, X = {}, NARR = true;
try { NARR = localStorage.getItem("aladdin.narr") !== "0"; } catch (e) {}
const main = $("#main"), vo = $("#vo"), song = $("#song");

/* ---------- קריינות ---------- */
let voQ = [], voDone = null;
function voNext() {
  const id = voQ.shift();
  if (!id) { const d = voDone; voDone = null; if (d) d(); return; }
  vo.src = "audio/" + id + ".mp3";
  const p = vo.play(); if (p && p.catch) p.catch(() => {});
}
vo.onended = () => setTimeout(voNext, 350);
function say(ids, done) {
  voQ = []; voDone = null; vo.pause();
  if (!ids) return;
  if (!NARR) { if (done) X.t = setTimeout(done, 1200); return; }
  voQ = [].concat(ids); voDone = done || null; voNext();
}
let AC;
function chime() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    [523, 659, 784].forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .11;
      o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.12, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .5);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .55);
    });
  } catch (e) {}
}

/* ---------- סצנה מונפשת ---------- */
const bgOf = (st, k) => Array.isArray(st.bg) ? st.bg[k] : st.bg;
function sceneHTML(st, replay) {
  const bgs = [...new Set(Array.isArray(st.bg) ? st.bg : [st.bg])];
  return bgs.map(b => `<img class="bg" data-bg="${b}" src="img/bg_${b}.jpg" alt="">`).join("") +
    `<div class="dark"></div>` +
    Object.keys(st.actors).map(k => `<div class="actor idle-${CAST[k].idle}" data-a="${k}"><img src="${CAST[k].src}" alt="${CAST[k].name || ""}"></div>`).join("") +
    `<div class="fxs"></div>` + (replay ? `<button class="replay" id="replay">↻ שוב</button>` : "");
}
// k: 0 = לפני ההתחלה, 1..3 = אחרי שורה 1..3
function pose(art, st, k, instant) {
  $$(".bg", art).forEach(b => b.classList.toggle("on", b.dataset.bg === bgOf(st, k)));
  $(".dark", art).style.opacity = st.dark ? st.dark[k] : 0;
  $$(".actor", art).forEach(el => {
    const s = st.actors[el.dataset.a][k];
    if (instant) el.style.transition = "none";
    el.style.left = s[0] + "%"; el.style.bottom = s[1] + "%"; el.style.height = s[2] + "%";
    el.classList.toggle("fl", s[3] === -1);
    el.style.opacity = s[4] === undefined ? 1 : s[4];
    if (instant) { el.offsetWidth; el.style.transition = ""; }
  });
  $(".fxs", art).innerHTML = (st.fx || []).filter(f => f.at === k - 1)
    .map(f => `<span class="fx" style="left:${f.x}%;bottom:${f.b}%">${f.t}</span>`).join("");
}

/* ---------- שאלה ---------- */
function quizHTML(q) {
  const opts = q.a.map((a, i) => ({ a, i })).sort(() => Math.random() - .5);
  return `<div class="qhead"><div class="qm">?</div><div class="qt">${q.text}</div><button class="spk" data-say="${q.vo}" aria-label="להשמיע שוב">🔊</button></div>
  <div class="opts">${opts.map(o => `<button class="a" data-ok="${o.a[1]}">${
    o.a[2] ? (o.a[2].startsWith("img/") ? `<img class="pic" src="${o.a[2]}" alt="">` : `<span class="pic">${o.a[2]}</span>`) : ""}<span>${o.a[0]}</span></button>`).join("")}</div>
  <div class="fb" id="fb" aria-live="polite"></div>`;
}
function quizWire(q) {
  say(q.vo);
  $$(".a").forEach(b => b.onclick = () => {
    if (X.solved) return;
    const fb = $("#fb");
    if (b.dataset.ok === "1") {
      X.solved = true; b.classList.remove("hint"); b.classList.add("ok");
      $$(".a").forEach(o => { if (o !== b) o.classList.add("no"); });
      fb.textContent = "נכון!"; fb.className = "fb good"; chime(); say("ok");
    } else {
      b.classList.add("no"); fb.textContent = "בואו נבדוק שוב"; fb.className = "fb again"; say("try");
      const ok = $('.a[data-ok="1"]'); if (ok) ok.classList.add("hint");
    }
  });
}

/* ---------- תבניות השקפים ---------- */
const coverScene = { bg: "palace", actors: { aladdin: [[30,5,50]], genie: [[70,10,62]], lamp: [[48,5,11]] } };
const endScene = { bg: "palace", actors: { aladdin: [[20,5,46]], princess: [[36,5,42]], mom: [[52,5,56]], genie: [[76,10,60]], lamp: [[62,4,10]] } };
const R = {
  cover: () => `<div class="cover"><div class="art" id="art">${sceneHTML(coverScene)}</div>
    <div class="pill t"><h1>אלאדין והמנורה</h1></div><div class="pill s">סיפור מ"אלף לילה ולילה"</div></div>`,
  song: () => `<div class="sl col"><h2>שיר פתיחה</h2>
    <div class="songbox"><img class="dance" src="img/aladdin.webp" alt="">
      <div><div class="lyr">${LYRICS.map(v => `<p>${v.join("<br>")}</p>`).join("")}</div>
      <div class="sbar"><i id="sp"></i></div></div>
      <img class="dance" src="img/genie.webp" alt=""></div>
    <p style="margin:18px 0 0"><button class="big" id="play">▶ מנגנים את השיר</button></p></div>`,
  agenda: () => `<div class="sl col"><h2>מה נעשה היום?</h2><div class="cards">${
    [["🎵", "שרים", "שיר פתיחה"], ["👋", "מכירים", "מי בסיפור?"], ["📖", "מקשיבים", "הסיפור על אלאדין"], ["⭐", "מסכמים", "מה למדנו?"]]
      .map((c, i) => `<div class="card"><div class="num">${i + 1}</div><div class="ico">${c[0]}</div>${c[1]}<small>${c[2]}</small></div>`).join("")}</div></div>`,
  cast: () => `<div class="sl col"><h2>מי בסיפור?</h2><p class="sub">נוגעים בדמות ושומעים מי היא.</p><div class="cards">${
    ["aladdin", "mom", "stranger", "genie", "princess"].map(k => `<button class="card who" data-who="${k}"><img src="${CAST[k].src}" alt=""><span class="tag">${CAST[k].name}</span></button>`).join("")}</div></div>`,
  station: sl => {
    const st = sl.st, quiz = STEP === 1 && st.q;
    return `<div class="sl"><div class="art" id="art">${sceneHTML(st, true)}</div>
    <div class="pane"><h2>${st.title}</h2>
      <div class="lines ${quiz ? "mini" : ""}" id="lines">${quiz ? st.lines.map(l => `<div class="line">${l}</div>`).join("") : ""}</div>
      ${quiz ? `<div id="q">${quizHTML(st.q)}</div>` : `<div id="after"></div>`}</div></div>`;
  },
  summary: () => `<div class="sl col"><h2>מה למדנו מאלאדין?</h2>
    <div class="row"><img src="img/aladdin.webp" alt=""><img src="img/genie.webp" alt=""></div>
    <div class="keyline" data-say="key">${KEYLINE}</div>
    <p class="sub" style="margin-top:22px">אלאדין ביקש עזרה מהג'יני, ולא ויתר עד שמצא את הנסיכה.</p></div>`,
  end: () => `<div class="cover"><div class="art" id="art">${sceneHTML(endScene)}</div>
    <div class="pill t"><h1>כל הכבוד!</h1></div><div class="pill s">סיימנו את הסיפור על אלאדין</div></div>`
};

/* ---------- התנהגות השקפים ---------- */
function playStation(sl) {
  const st = sl.st, art = $("#art"), box = $("#lines"), after = $("#after");
  clearTimeout(X.t); say(null); box.innerHTML = ""; after.innerHTML = ""; X.line = -1;
  pose(art, st, 0, true);
  const total = st.lines.reduce((n, l) => n + l.replace(/<[^>]+>/g, "").length, 0);
  let acc = 0; const starts = st.lines.map(l => { const s = acc / total; acc += l.replace(/<[^>]+>/g, "").length; return s; });
  const show = j => {
    if (j <= X.line) return;
    for (let k = X.line + 1; k <= j; k++) box.insertAdjacentHTML("beforeend", `<div class="line">${st.lines[k]}</div>`);
    X.line = j; $$(".line", box).forEach((l, n) => l.classList.toggle("now", n === j));
    pose(art, st, j + 1);
  };
  const finish = () => {
    show(st.lines.length - 1); $$(".line", box).forEach(l => l.classList.remove("now"));
    if (st.q) { after.innerHTML = `<button class="more" id="toq">לשאלה ←</button>`; $("#toq").onclick = next; }
  };
  X.t = setTimeout(() => {
    show(0);
    if (NARR) {
      vo.ontimeupdate = () => { if (!vo.duration || SL[I] !== sl || STEP !== 0) return;
        const p = (vo.currentTime + .25) / vo.duration; starts.forEach((s, j) => { if (p >= s) show(j); }); };
      say("s" + (sl.si + 1), finish);
    } else {
      const step = j => { if (j < st.lines.length) { show(j); X.t = setTimeout(() => step(j + 1), 3800); } else finish(); };
      X.t = setTimeout(() => step(1), 3800);
    }
  }, 500);
}
const B = {
  cover: () => pose($("#art"), coverScene, 0, true),
  end: () => { pose($("#art"), endScene, 0, true); say("end"); },
  song: () => {
    const btn = $("#play"), set = on => { btn.textContent = on ? "⏸ עוצרים" : "▶ מנגנים את השיר"; $$(".dance").forEach(d => d.classList.toggle("on", on)); };
    btn.onclick = () => { if (song.paused) { const p = song.play(); if (p && p.catch) p.catch(() => {}); set(true); } else { song.pause(); set(false); } };
    song.ontimeupdate = () => { const b = $("#sp"); if (b && song.duration) b.style.width = song.currentTime / song.duration * 100 + "%"; };
    song.onended = () => { set(false); song.currentTime = 0; };
  },
  cast: () => {
    say("intro");
    $$(".who").forEach(b => b.onclick = () => { $$(".who").forEach(o => o.classList.remove("on")); b.offsetWidth; b.classList.add("on"); say(CAST[b.dataset.who].vo); });
  },
  station: sl => {
    $("#replay").onclick = () => { if (STEP !== 0) { STEP = 0; render(); } else playStation(sl); };
    if (STEP === 1 && sl.st.q) { pose($("#art"), sl.st, 3, true); quizWire(sl.st.q); }
    else playStation(sl);
  },
  summary: () => say("key")
};

/* ---------- ניווט ---------- */
const maxStep = sl => sl.t === "station" && sl.st.q ? 1 : 0;
function render() {
  clearTimeout(X.t); say(null); vo.ontimeupdate = null;
  if (!song.paused) song.pause();
  const sl = SL[I]; X = {};
  main.innerHTML = R[sl.t](sl); (B[sl.t] || (() => {}))(sl);
  $("#chips").innerHTML = PH.map((p, i) => `<button class="chip ${i === sl.ph ? "on" : i < sl.ph ? "past" : ""}" data-go="${SL.findIndex(s => s.ph === i)}">${p}</button>`).join("");
  $$("#chips .chip").forEach(c => c.onclick = () => go(+c.dataset.go));
  $("#count").textContent = `${I + 1} / ${SL.length}`;
  $("#bar i").style.width = (I / (SL.length - 1) * 100) + "%";
  $("#prev").disabled = I === 0; $("#next").disabled = I === SL.length - 1;
  $("#next").textContent = I === 0 ? "מתחילים ←" : (STEP < maxStep(sl) ? "לשאלה ←" : "הבא ←");
}
function go(i) { I = Math.max(0, Math.min(SL.length - 1, i)); STEP = 0; render(); }
function next() { const sl = SL[I]; if (STEP < maxStep(sl)) { STEP++; render(); } else if (I < SL.length - 1) go(I + 1); }
function prev() { if (STEP > 0) { STEP = 0; render(); } else if (I > 0) go(I - 1); }
$("#next").onclick = next; $("#prev").onclick = prev;
addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" || e.key === " " || e.key === "PageDown") { e.preventDefault(); next(); }
  else if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); prev(); }
});
addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) say(b.dataset.say.split(",")); });
function setMute() { $("#mute").textContent = NARR ? "🔊" : "🔇"; $("#mute").classList.toggle("off", !NARR); }
$("#mute").onclick = () => { NARR = !NARR; try { localStorage.setItem("aladdin.narr", NARR ? "1" : "0"); } catch (e) {} setMute(); if (!NARR) say(null); };

function layout() {
  const vv = window.visualViewport, w = Math.round(vv ? vv.width : innerWidth), h = Math.round(vv ? vv.height : innerHeight), P = w / h < 1.02;
  document.body.classList.toggle("P", P);
  const W = P ? 900 : 1600, H = Math.round(P ? Math.min(1750, Math.max(1300, 900 * h / w)) : Math.min(1200, Math.max(900, 1600 * h / w))), k = Math.min(w / W, h / H);
  $("#stage").style.height = H + "px"; $("#stage").style.transform = `translate(-50%,-50%) scale(${k})`;
}
addEventListener("resize", layout); if (window.visualViewport) visualViewport.addEventListener("resize", layout);

// שמירת המקום בשיעור כשהדף מתעדכן
const hot = window.claude && window.claude.hot;
function start(d) { I = Math.max(0, Math.min(SL.length - 1, (d && d.I) | 0)); layout(); setMute(); render(); }
if (hot && hot.snapshot) hot.snapshot(() => ({ I }));
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
