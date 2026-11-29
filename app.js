/* Kerstquiz – app. Drie schermen in één bestand:
   (leeg) of #spel  → gsm van de speler
   #scherm          → tv/beamer (alleen tonen)
   #host            → quizmasterpaneel (bediening, op gsm of laptop)        */
{
const CFG = window.CONFIG || {};
const QUIZ = window.QUIZ;
const ITEMS = QUIZ.vragen;
const G = "games/" + (CFG.SPEL || "kerst2026");
const $ = (s, r = document) => r.querySelector(s);
const app = $("#app");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

/* ================= opslag: Firebase of lokale testmodus ================= */
function makeStore() {
  if (CFG.FIREBASE && window.firebase) {
    firebase.initializeApp(CFG.FIREBASE);
    const db = firebase.database();
    return {
      mode: "live",
      on: (p, cb) => db.ref(p).on("value", s => cb(s.val())),
      set: (p, v) => db.ref(p).set(v),
      update: (p, o) => db.ref(p).update(o),
      remove: p => db.ref(p).remove(),
      conn: cb => db.ref(".info/connected").on("value", s => cb(!!s.val()))
    };
  }
  // testmodus: tabbladen in dezelfde browser praten via BroadcastChannel
  const KEY = "kq_local_db";
  let mem = {};
  try { mem = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  const subs = [];
  let bc = null;
  try { bc = new BroadcastChannel("kerstquiz"); } catch (e) {}
  const at = (o, p) => p.split("/").reduce((a, k) => (a == null ? undefined : a[k]), o);
  const put = (p, v) => {
    const ks = p.split("/"); let o = mem;
    for (let i = 0; i < ks.length - 1; i++) { if (typeof o[ks[i]] !== "object" || o[ks[i]] === null) o[ks[i]] = {}; o = o[ks[i]]; }
    if (v === null || v === undefined) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v));
  };
  const emit = () => subs.forEach(s => s.cb(at(mem, s.p) ?? null));
  const commit = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} bc && bc.postMessage({ t: "db", mem }); emit(); };
  if (bc) {
    bc.onmessage = e => {
      if (e.data.t === "db") { mem = e.data.mem; emit(); }
      if (e.data.t === "hello") bc.postMessage({ t: "db", mem });
    };
    bc.postMessage({ t: "hello" });
  }
  return {
    mode: "test",
    on: (p, cb) => { subs.push({ p, cb }); setTimeout(() => cb(at(mem, p) ?? null), 0); },
    set: (p, v) => { put(p, v); commit(); return Promise.resolve(); },
    update: (p, o) => { Object.entries(o).forEach(([k, v]) => put(p + "/" + k, v)); commit(); return Promise.resolve(); },
    remove: p => { put(p, null); commit(); return Promise.resolve(); },
    conn: cb => cb(true)
  };
}
const store = makeStore();

/* ================= hulpfuncties quiz ================= */
const isQ = it => !["titel", "slot", "lobby", "collage"].includes(it.type);
const FULL = [{ id: "lobby", type: "lobby" }, ...ITEMS];
// labels: "Ronde 3 · vraag 2"
(() => {
  let round = "", n = 0;
  FULL.forEach(it => {
    if (it.type === "titel") { round = it.titel; n = 0; return; }
    if (!isQ(it)) return;
    if (it.label) { it._label = it.label; return; }
    n++; it._label = round ? `${round} · vraag ${n}` : `Vraag ${n}`;
  });
})();

const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const c = [i];
    for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[n];
}
function matches(input, list, contains) {
  const n = norm(input); if (!n) return false;
  const targets = (list || []).map(norm).filter(Boolean);
  if ((contains || []).some(c => norm(c) && n.includes(norm(c)))) return true;
  for (const t of targets) {
    if (/^\d+$/.test(t)) { if (String(input).replace(/\D/g, "") === t) return true; continue; }
    if (n === t) return true;
    if (t.length >= 4 && lev(n, t) <= (t.length >= 9 ? 2 : 1)) return true;
  }
  return false;
}
const maxPts = it => it.type === "meer" ? it.vakken.length : it.type === "volgorde" ? it.items.length : it.type === "getal" ? (it.punten || 2) : (it.punten || 1);
// deterministische volgorde-shuffle per vraag (zelfde voor iedereen)
function shuffled(it) {
  const idx = it.items.map((_, i) => i);
  let seed = [...it.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  if (idx.every((v, i) => v === i)) idx.reverse();
  return idx;
}
// automatische punten voor één speler
function autoPts(it, pid, ans) {
  const a = ans && ans[pid]; if (!a) return 0;
  const v = a.v;
  switch (it.type) {
    case "open": return matches(v, [it.antwoord, ...(it.ook || [])], it.bevat) ? (it.punten || 1) : 0;
    case "meer": return (it.antwoorden || []).reduce((s, acc, i) => s + (matches((v || [])[i], acc) ? 1 : 0), 0);
    case "keuze": return v === it.juist ? (it.punten || 1) : 0;
    case "volgorde": return Array.isArray(v) ? v.reduce((s, x, i) => s + (x === i ? 1 : 0), 0) : 0;
    case "getal": {
      const num = x => (x === "" || x == null || isNaN(+x)) ? null : +x;
      const me = num(v); if (me === null) return 0;
      const ds = [...new Set(Object.values(ans).map(x => num(x.v)).filter(x => x !== null).map(x => Math.abs(x - it.antwoord)))].sort((x, y) => x - y);
      const d = Math.abs(me - it.antwoord);
      if (d === ds[0]) return it.punten || 2;
      if (d === ds[1]) return 1;
      return 0;
    }
  }
  return 0;
}
let S = {}; // volledige spelstatus uit de databank
const st = () => S.state || { idx: 0, phase: "open" };
const cur = () => FULL[Math.min(st().idx || 0, FULL.length - 1)];
const players = () => Object.entries(S.players || {}).map(([id, p]) => ({ id, ...p })).sort((a, b) => (a.t || 0) - (b.t || 0));
function pts(it, pid) {
  const ov = S.override && S.override[it.id] && S.override[it.id][pid];
  if (ov !== undefined && ov !== null) return ov;
  return autoPts(it, pid, (S.answers || {})[it.id]);
}
function totals() {
  const rev = S.revealed || {};
  return players().map(p => ({ ...p, score: FULL.filter(it => isQ(it) && rev[it.id]).reduce((s, it) => s + pts(it, p.id), 0) }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
function rankOf(list, i) { let r = i; while (r > 0 && list[r - 1].score === list[i].score) r--; return r + 1; }
function answerText(it) {
  switch (it.type) {
    case "open": return it.antwoord || "(nog in te vullen)";
    case "meer": return (it.antwoorden || []).map((a, i) => `${it.vakken[i]}. ${a[0] || "?"}`).join("  ·  ");
    case "keuze": return it.opties[it.juist];
    case "getal": return `${it.antwoord.toLocaleString("nl-BE")} ${it.eenheid || ""}`.trim();
    case "volgorde": return it.items.map((x, i) => `${i + 1}. ${x}`).join("  ·  ");
  }
  return "";
}
function showAns(it, v) {
  if (v == null || v === "") return "";
  if (it.type === "keuze") return "ABCD"[v] + ". " + (it.opties[v] ?? "");
  if (it.type === "meer") return (v || []).map((x, i) => `${i + 1}. ${x || "–"}`).join("  ");
  if (it.type === "volgorde") return (v || []).map((x, i) => `${i + 1}. ${it.items[x]}`).join("  ");
  return String(v);
}
function timeLeft() { const t = st().timerEnd; return t ? Math.max(0, Math.ceil((t - Date.now()) / 1000)) : null; }

/* ================= routing ================= */
const route = () => { let h = ""; try { h = decodeURIComponent(location.hash || ""); } catch (e) { h = location.hash || ""; } h = h.replace(/[#\s]/g, "").toLowerCase(); return h === "quizmaster" || h === "master" ? "host" : h === "tv" ? "scherm" : h || "spel"; };
let view = null;
function start() {
  const r = route();
  view = r === "scherm" || r === "tv" ? Screen : r === "host" ? Host : Phone;
  view.init();
}
window.addEventListener("hashchange", () => location.reload());
store.conn(ok => { const c = $("#conn"); c.classList.toggle("hide", ok && store.mode === "live"); c.classList.toggle("off", !ok); c.textContent = store.mode === "test" ? "testmodus (geen Firebase)" : ok ? "" : "verbinding verbroken…"; });
store.on(G, d => { S = d || {}; view && view.update(); });
setInterval(() => view && view.tick && view.tick(), 250);

/* ================= decor ================= */
function decor() {
  const f = document.createElement("div"); f.className = "flakes";
  f.innerHTML = Array.from({ length: 34 }, () => { const s = 3 + Math.random() * 4; return `<i style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-duration:${8 + Math.random() * 12}s;animation-delay:-${Math.random() * 20}s"></i>`; }).join("");
  document.body.prepend(f);
  const m = document.createElement("div"); m.className = "mount";
  const rays = Array.from({ length: 19 }, (_, i) => { const a = Math.PI * (i / 18); return `<line x1="800" y1="300" x2="${800 - Math.cos(a) * 900}" y2="${300 - Math.sin(a) * 420}"/>`; }).join("");
  m.innerHTML = `<svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" width="100%" height="100%"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#a8782a"/><stop offset=".35" stop-color="#f3dc9a"/><stop offset=".6" stop-color="#c99a3b"/><stop offset="1" stop-color="#b48632"/></linearGradient><radialGradient id="glow" cx=".5" cy="1" r=".6"><stop offset="0" stop-color="#d9b45a" stop-opacity=".22"/><stop offset="1" stop-color="#d9b45a" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="300" fill="url(#glow)"/><g stroke="url(#gg)" stroke-width="1" opacity=".22">${rays}</g><path d="M0 300V230l150-80 90 45 170-115 120 85 85-40 185 120 150-100 130 65 160-110 190 120 170-55v165z" fill="#0b0810" stroke="url(#gg)" stroke-width="2"/><path d="M410 80l-34 26M410 80l30 22M1080 120l-30 22M1080 120l28 20" stroke="#f3dc9a" stroke-width="2" opacity=".8"/><path d="M0 300v-35l180-45 160 35 220-60 200 70 170-45 230 55 190-35 250 45v15z" fill="#07050a" stroke="url(#gg)" stroke-width="1" opacity=".9"/></svg>`;
  document.body.prepend(m);
}

/* ================= TV-SCHERM ================= */
const Screen = {
  key: "",
  init() { decor(); app.innerHTML = `<div class="screen"><div class="top"><div class="brand">${esc(QUIZ.titel)}<small>${esc(QUIZ.ondertitel)}</small></div><div class="badge hide" id="badge"></div></div><div class="stage" id="stage"></div><div class="foot" id="foot"></div></div>`; },
  update() {
    const s = st(), it = cur();
    const ans = (S.answers || {})[it.id] || {};
    const key = [s.idx, s.phase, s.board, s.reveal, it.type === "slot" || s.board || s.phase === "reveal" ? JSON.stringify(totals().map(t => t.score)) : "", it.type === "lobby" ? players().length : "", s.phase === "reveal" ? JSON.stringify(S.override?.[it.id] || {}) + JSON.stringify(ans) : ""].join("|");
    const badge = $("#badge");
    badge.classList.toggle("hide", !isQ(it)); badge.textContent = it._label || "";
    if (key !== this.key) { this.key = key; $("#stage").innerHTML = this.stage(it, s, ans); this.qr(); this.hero(it, s); }
    this.footer(it, s, ans);
  },
  tick() { const t = $("#tmr"); if (!t) return; const l = timeLeft(); t.textContent = l === null ? "" : l > 0 ? l : "Tijd!"; t.classList.toggle("low", l !== null && l <= 10); },
  hero(it, s) {
    const h = $("#hero"); if (!h) return;
    const src = s.board ? "" : it.type === "lobby" || it.type === "slot" ? (QUIZ.sfeerfoto || "") : it.type === "titel" ? (it.foto || QUIZ.sfeerfoto || "") : "";
    if (!src) { h.classList.remove("on"); return; }
    const img = new Image(); img.onload = () => { h.style.backgroundImage = `url("${src.replace(/"/g, "")}")`; h.classList.add("on"); }; img.onerror = () => h.classList.remove("on"); img.src = src;
  },
  footer(it, s, ans) {
    const n = Object.keys(ans).length, tot = players().length;
    $("#foot").innerHTML = isQ(it) && !s.board ? `<div>${s.phase === "open" ? `${n} van ${tot} hebben geantwoord` : s.phase === "closed" ? "Antwoorden gesloten" : ""}</div><div class="timer" id="tmr"></div>` : `<div></div><div></div>`;
    this.tick();
  },
  qr() {
    const box = $("#qr"); if (!box) return;
    const url = location.href.split("#")[0];
    if (window.QRCode) { box.innerHTML = ""; new QRCode(box, { text: url, width: 320, height: 320, colorDark: "#17111c", colorLight: "#ffffff" }); }
  },
  stage(it, s, ans) {
    if (s.board) return this.board(false);
    if (it.type === "lobby") {
      const ps = players();
      return `<div class="lobby"><div class="qrbox"><div id="qr"></div><div>Scan en doe mee</div><div class="url">${esc(location.href.split("#")[0])}</div></div>
      <div><h1 style="font-size:clamp(44px,6vw,110px);font-style:italic">${esc(QUIZ.titel)}</h1><p style="font-size:clamp(20px,2.4vw,40px);margin:1vh 0 3vh">${esc(QUIZ.ondertitel)} · ${ps.length} ${ps.length === 1 ? "speler" : "spelers"} klaar</p>
      <div class="chips">${ps.map(p => `<span class="chip ok">${esc(p.name)}</span>`).join("")}</div></div></div>`;
    }
    if (it.type === "collage") {
      const fs = (it.fotos || []).slice(0, 4);
      return `<div class="collage"><div class="ctext"><div class="deco">✦</div><h1>${esc(it.titel || "")}</h1><p>${esc(it.sub || "")}</p></div><div class="cgrid n${fs.length}">${fs.map((f, i) => `<figure style="--i:${i}"><img src="${esc(f)}" alt=""></figure>`).join("")}</div></div>`;
    }
    if (it.type === "titel") return `<div class="titleslide"><div class="deco">✦</div><h1>${esc(it.titel)}</h1><p>${esc(it.sub || "")}</p><div class="deco">✦</div></div>`;
    if (it.type === "slot") return this.final(s);
    const long = (it.vraag || "").length > 110;
    const img = it.foto ? `<div>${imgTag(it.foto, "qimg")}</div>` : "";
    let body = "";
    if (it.type === "keuze") {
      const counts = [0, 0, 0, 0]; Object.values(ans).forEach(a => { if (a.v != null) counts[a.v]++; });
      body = `<div class="opts">${it.opties.map((o, i) => `<div class="opt ${s.phase === "reveal" ? (i === it.juist ? "right" : "wrong") : ""}"><span class="pk pk${i}">${"ABCD"[i]}</span><span>${esc(o)}</span>${s.phase === "reveal" ? `<span class="cnt">${counts[i]}</span>` : ""}</div>`).join("")}</div>`;
    }
    if (it.type === "volgorde" && s.phase !== "reveal") body = `<ul class="olist">${shuffled(it).map(i => `<li><b>•</b>${esc(it.items[i])}</li>`).join("")}</ul>`;
    if (it.type === "getal" && s.phase !== "reveal" && it.eenheid) body = `<div style="font-size:clamp(18px,2vw,32px);opacity:.85">Antwoord in ${esc(it.eenheid)}</div>`;
    let reveal = "";
    if (s.phase === "reveal") {
      const ps = players();
      const chips = ps.map(p => { const v = pts(it, p.id), m = maxPts(it); return `<span class="chip ${v >= m ? "ok" : v > 0 ? "half" : ""}">${esc(p.name)}${v > 0 ? ` +${v}` : ""}</span>`; }).join("");
      let extra = "";
      if (it.type === "getal") {
        const near = ps.map(p => ({ n: p.name, v: ans[p.id]?.v })).filter(x => x.v !== undefined && x.v !== "").sort((a, b) => Math.abs(a.v - it.antwoord) - Math.abs(b.v - it.antwoord)).slice(0, 3);
        extra = near.length ? `<div class="ex">Dichtst: ${near.map(x => `${esc(x.n)} (${esc(x.v)})`).join(" · ")}</div>` : "";
      }
      reveal = it.type === "volgorde"
        ? `<div class="answer"><div class="lbl">Juiste volgorde</div><ul class="olist" style="color:var(--ink)">${it.items.map((x, i) => `<li style="background:#efe7d8"><b style="color:var(--red)">${i + 1}</b>${esc(x)}</li>`).join("")}</ul>${it.uitleg ? `<div class="ex">${esc(it.uitleg)}</div>` : ""}</div>`
        : `<div class="answer"><div class="lbl">Antwoord</div><div class="val">${esc(answerText(it))}</div>${it.uitleg ? `<div class="ex">${esc(it.uitleg)}</div>` : ""}${extra}</div>`;
      if (it.type === "keuze") reveal = it.uitleg ? `<div class="answer"><div class="ex">${esc(it.uitleg)}</div></div>` : "";
      reveal += `<div class="chips">${chips}</div>`;
    }
    return `<div class="qwrap ${img ? "has-img" : ""}"><div style="display:grid;gap:3vh"><div class="q ${long ? "long" : ""}">${esc(it.vraag)}</div>${body}${reveal}</div>${img}</div>`;
  },
  board(veilAll) {
    const t = totals(), max = Math.max(1, ...t.map(x => x.score));
    return `<h2 style="font-size:clamp(30px,4vw,64px);text-align:center;margin-bottom:2vh">Tussenstand</h2><div class="board">${t.map((p, i) => `<div class="brow ${veilAll ? "veil" : ""}"><span class="pos">${rankOf(t, i)}</span><span>${esc(p.name)}</span><span class="bar"><i style="width:${(p.score / max) * 100}%"></i></span><span class="pts">${p.score}</span></div>`).join("")}</div>`;
  },
  final(s) {
    const t = totals(), n = t.length, shown = s.reveal || 0; // onthult van laatste naar eerste
    const max = Math.max(1, ...t.map(x => x.score));
    const rest = t.slice(3), top = t.slice(0, 3);
    const restShown = Math.min(shown, rest.length);
    const podShown = Math.max(0, shown - rest.length);
    const pod = (p, place) => { const vis = p && podShown >= (4 - place); return `<div class="pod p${place} ${vis ? "" : "hidden"}"><div class="nm">${vis ? esc(p.name) : ""}</div><div style="font-weight:800">${vis ? p.score + " punten" : ""}</div><div class="blk">${place}</div></div>`; };
    if (podShown > 0) return `<h2 style="font-size:clamp(34px,5vw,80px);text-align:center">${esc(it0().titel || "De resultaten")}</h2><div class="podium">${pod(top[1], 2)}${pod(top[0], 1)}${pod(top[2], 3)}</div>`;
    return `<h2 style="font-size:clamp(34px,5vw,80px);text-align:center;margin-bottom:2vh">${esc(it0().titel || "De resultaten")}</h2><div class="board">${rest.map((p, i) => { const vis = i >= rest.length - restShown; return `<div class="brow ${vis ? "" : "veil"}"><span class="pos">${vis ? rankOf(t, i + 3) : "?"}</span><span>${vis ? esc(p.name) : "•••"}</span><span class="bar"><i style="width:${vis ? (p.score / max) * 100 : 0}%"></i></span><span class="pts">${vis ? p.score : ""}</span></div>`; }).join("")}${n <= 3 ? `<p style="text-align:center;font-size:2vw">Het podium komt eraan…</p>` : ""}</div>`;
  }
};
const it0 = () => FULL.find(x => x.type === "slot") || {};
function imgTag(src, cls) {
  return `<img class="${cls}" src="${esc(src)}" alt="" onerror="this.outerHTML='<div class=&quot;noimg&quot;>Foto ontbreekt<br><small>${esc(esc(src))}</small></div>'">`;
}

/* ================= GSM SPELER ================= */
const Phone = {
  key: "", order: null,
  pidKey: "kq_pid_" + (CFG.SPEL || "kerst2026"),
  pid() { return store.mode === "test" ? ss.get(this.pidKey) : (ls.get(this.pidKey) || ss.get(this.pidKey)); },
  init() { app.innerHTML = `<div class="phone" id="ph"></div>`; },
  update() {
    const pid = this.pid();
    if (!pid || !(S.players || {})[pid]) return this.join();
    const s = st(), it = cur();
    const mine = ((S.answers || {})[it.id] || {})[pid];
    const tot = totals(), me = tot.findIndex(t => t.id === pid);
    const key = [s.idx, s.phase, s.phase === "reveal" ? pts(it, pid) : "", it.type === "slot" ? s.reveal : ""].join("|");
    if (key !== this.key || !$("#body")) {
      this.key = key; this.order = null;
      $("#ph").innerHTML = `<div class="phead"><span class="me">${esc(S.players[pid].name)}</span><span class="score" id="sc"></span></div><div id="body">${this.body(it, s, pid, mine)}</div>`;
      this.bind(it, pid);
    }
    $("#sc").textContent = me >= 0 ? `${tot[me].score} pt · #${rankOf(tot, me)}` : "";
    const stt = $("#stt"); if (stt) { stt.textContent = mine ? "Antwoord ontvangen ✓ Je kunt nog wijzigen." : "Nog niet geantwoord"; stt.classList.toggle("warn", !mine); }
  },
  tick() { const t = $("#ptmr"); if (!t) return; const l = timeLeft(); t.textContent = l === null ? "" : l > 0 ? `⏱ ${l} s` : "Tijd!"; },
  join() {
    if ($("#joinf")) return;
    this.key = "";
    $("#ph").innerHTML = `<div style="text-align:center;margin-top:6vh"><h1 style="font-size:40px">${esc(QUIZ.titel)}</h1><p style="margin:6px 0 0;opacity:.85">${esc(QUIZ.ondertitel)}</p></div>
      <form class="card" id="joinf"><h2>Doe mee</h2><label class="lab" for="nm">Jouw naam</label><input id="nm" maxlength="18" autocomplete="given-name" placeholder="bv. Sofie" required><div class="status warn hide" id="jerr"></div><button class="pbtn">Start</button></form>`;
    $("#joinf").addEventListener("submit", e => {
      e.preventDefault();
      const name = $("#nm").value.trim().slice(0, 18); if (!name) return;
      if (players().some(p => p.name.toLowerCase() === name.toLowerCase())) { const j = $("#jerr"); j.textContent = "Die naam is al bezet. Voeg bv. een initiaal toe."; j.classList.remove("hide"); return; }
      const pid = "p" + Math.random().toString(36).slice(2, 10);
      ss.set(this.pidKey, pid); if (store.mode !== "test") ls.set(this.pidKey, pid);
      store.set(`${G}/players/${pid}`, { name, t: Date.now() });
    });
  },
  body(it, s, pid, mine) {
    if (it.type === "lobby") return `<div class="card"><div class="big gold" style="background:var(--goldg);-webkit-background-clip:text;background-clip:text;color:transparent">✦</div><h2 style="text-align:center">Je bent erbij!</h2><p style="text-align:center;margin:0">Kijk naar het grote scherm. De quiz begint zo.</p></div>`;
    if (it.type === "collage") return `<div class="card" style="text-align:center"><div class="lab">Welkom op het gala</div><h2 style="font-size:30px;font-style:italic">${esc(it.titel || "")}</h2><p style="margin:0">Alle ogen op het grote scherm ✦</p></div>`;
    if (it.type === "titel") return `<div class="card" style="text-align:center"><div class="lab">Volgende ronde</div><h2 style="font-size:34px">${esc(it.titel)}</h2><p style="margin:0">${esc(it.sub || "")}</p></div>`;
    if (it.type === "slot") return `<div class="card" style="text-align:center"><h2>${esc(it.titel || "De resultaten")}</h2><p style="margin:0">Alle ogen op het grote scherm…</p></div>`;
    const head = `<div class="lab">${esc(it._label)}</div><div class="pq">${esc(it.vraag)}</div>${it.foto ? imgTag(it.foto, "") : ""}`;
    if (s.phase === "reveal") {
      const p = pts(it, pid), m = maxPts(it);
      return `<div class="card">${head}<div class="result ${p > 0 ? "ok" : "no"}"><div class="pts">${p > 0 ? "+" + p : "0"}</div><div style="font-weight:800">${p >= m ? "Helemaal juist!" : p > 0 ? "Gedeeltelijk juist" : "Helaas"}</div></div><div class="hans">Antwoord: ${esc(answerText(it))}</div>${mine ? `<div class="muted" style="font-size:15px">Jij: ${esc(showAns(it, mine.v))}</div>` : ""}</div>`;
    }
    if (s.phase === "closed") return `<div class="card">${head}<div class="status">Antwoorden gesloten.${mine ? ` Jij: ${esc(showAns(it, mine.v))}` : " Je hebt niet geantwoord."}</div></div>`;
    const v = mine ? mine.v : null;
    let input = "";
    if (it.type === "open") input = `<input id="a" value="${esc(v || "")}" placeholder="Jouw antwoord" autocomplete="off" enterkeyhint="send"><button class="pbtn" id="send">Verstuur</button>`;
    if (it.type === "getal") input = `<input id="a" inputmode="decimal" value="${esc(v ?? "")}" placeholder="Getal${it.eenheid ? " (" + esc(it.eenheid) + ")" : ""}"><button class="pbtn" id="send">Verstuur</button>`;
    if (it.type === "meer") input = `<div class="fields">${it.vakken.map((f, i) => `<label><span>${esc(f)}</span><input data-f="${i}" value="${esc((v || [])[i] || "")}" autocomplete="off"></label>`).join("")}</div><button class="pbtn" id="send">Verstuur</button>`;
    if (it.type === "keuze") input = `<div class="popts">${it.opties.map((o, i) => `<button class="popt ${v === i ? "sel" : ""}" data-o="${i}"><span class="pk pk${i}">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
    if (it.type === "volgorde") input = `<div class="muted" style="font-size:15px">${esc(it.vraag.includes("hoog") ? "Bovenaan = eerste plaats." : "Bovenaan = eerste plaats.")} Schuif met de pijltjes.</div><ul class="ord" id="ord"></ul><button class="pbtn" id="send">Verstuur volgorde</button>`;
    return `<div class="card">${head}${input}<div class="status warn" id="stt"></div><div style="text-align:center;font-weight:800" id="ptmr"></div></div>`;
  },
  bind(it, pid) {
    const send = v => { if (st().phase !== "open") return; store.set(`${G}/answers/${it.id}/${pid}`, { v, t: Date.now() }); };
    const b = $("#send"), a = $("#a");
    if (it.type === "open" && b) { b.onclick = () => send(a.value.trim()); a.onkeydown = e => { if (e.key === "Enter") { send(a.value.trim()); a.blur(); } }; }
    if (it.type === "getal" && b) { const go = () => { const x = a.value.replace(/\s/g, "").replace(",", "."); if (x === "" || isNaN(+x)) { a.focus(); return; } send(+x); a.blur(); }; b.onclick = go; a.onkeydown = e => { if (e.key === "Enter") go(); }; }
    if (it.type === "meer" && b) b.onclick = () => send([...document.querySelectorAll("[data-f]")].map(x => x.value.trim()));
    if (it.type === "keuze") document.querySelectorAll("[data-o]").forEach(x => x.onclick = () => { document.querySelectorAll("[data-o]").forEach(y => y.classList.remove("sel")); x.classList.add("sel"); send(+x.dataset.o); });
    if (it.type === "volgorde" && $("#ord")) {
      const mine = ((S.answers || {})[it.id] || {})[pid];
      this.order = mine && Array.isArray(mine.v) ? [...mine.v] : shuffled(it);
      const draw = () => {
        $("#ord").innerHTML = this.order.map((x, i) => `<li><b>${i + 1}</b><span>${esc(it.items[x])}</span><button data-u="${i}" aria-label="omhoog" ${i === 0 ? "disabled" : ""}>↑</button><button data-d="${i}" aria-label="omlaag" ${i === this.order.length - 1 ? "disabled" : ""}>↓</button></li>`).join("");
        document.querySelectorAll("[data-u]").forEach(x => x.onclick = () => { const i = +x.dataset.u; [this.order[i - 1], this.order[i]] = [this.order[i], this.order[i - 1]]; draw(); });
        document.querySelectorAll("[data-d]").forEach(x => x.onclick = () => { const i = +x.dataset.d; [this.order[i + 1], this.order[i]] = [this.order[i], this.order[i + 1]]; draw(); });
      };
      draw();
      b.onclick = () => send([...this.order]);
    }
  }
};

/* ================= QUIZMASTER ================= */
const Host = {
  init() {
    if (ss.get("kq_host") === "ok" || !CFG.PIN) return this.panel();
    app.innerHTML = `<div class="gate"><form class="card" id="pinf"><h2>Quizmaster</h2><label class="lab" for="pin">Pincode</label><input id="pin" inputmode="numeric" autocomplete="off"><div class="status warn hide" id="perr">Verkeerde code</div><button class="pbtn">Open paneel</button></form></div>`;
    $("#pinf").onsubmit = e => { e.preventDefault(); if ($("#pin").value === String(CFG.PIN)) { ss.set("kq_host", "ok"); this.panel(); this.update(); } else $("#perr").classList.remove("hide"); };
  },
  panel() {
    document.body.style.background = "#efe8dc";
    app.innerHTML = `<div class="host" id="hp"></div><div class="dock" id="dock"></div><div id="modal"></div>`;
  },
  go(idx) { idx = Math.max(0, Math.min(FULL.length - 1, idx)); store.set(`${G}/state`, { idx, phase: "open", board: false, timerEnd: null, reveal: 0 }); },
  setS(o) { store.update(`${G}/state`, o); },
  tick() {
    const s = st(); const l = timeLeft();
    const t = $("#htmr"); if (t) t.textContent = l === null ? "" : l > 0 ? `${l} s` : "tijd om";
    if (s.phase === "open" && s.timerEnd && Date.now() > s.timerEnd && !this._closing) { this._closing = true; this.setS({ phase: "closed", timerEnd: null }); setTimeout(() => this._closing = false, 1500); }
  },
  update() {
    if (!$("#hp")) return;
    const s = st(), it = cur(), ans = (S.answers || {})[it.id] || {};
    const ps = players(), tot = totals();
    const todo = ITEMS.filter(x => x.todo).length;
    let qcard = "";
    if (isQ(it)) {
      qcard = `<div class="hcard"><div class="hrow" style="justify-content:space-between"><b>${esc(it._label)}</b><span class="muted">${Object.keys(ans).length}/${ps.length} geantwoord · <span id="htmr"></span></span></div>
      <div class="hq">${esc(it.vraag)}</div>${it.todo ? `<div class="todo">Nog in te vullen in vragen.js (foto en/of antwoord). Punten geef je dan manueel met + en −.</div>` : ""}
      <div class="hans">Antwoord: ${esc(answerText(it))}</div>
      <div class="hrow">${[20, 30, 45, 60].map(n => `<button data-t="${n}">⏱ ${n}s</button>`).join("")}<button data-t="0">Timer uit</button></div>
      <div class="ptable">${ps.map(p => { const a = ans[p.id]; const ov = S.override?.[it.id]?.[p.id]; const v = pts(it, p.id); return `<div class="prow"><span class="nm">${esc(p.name)}</span><span class="an ${a ? "" : "none"}">${a ? esc(showAns(it, a.v)) : "geen antwoord"}</span><span class="adj"><button data-m="${p.id}" aria-label="min">−</button><span class="p ${ov != null ? "ov" : ""}" title="${ov != null ? "aangepast" : "automatisch"}">${v}</span><button data-p="${p.id}" aria-label="plus">+</button>${ov != null ? `<button data-x="${p.id}" aria-label="automatisch" title="terug naar automatisch">↺</button>` : ""}</span></div>`; }).join("") || `<div class="muted">Nog geen spelers.</div>`}</div>
      <div class="muted" style="font-size:14px">Punten tellen pas mee als je het antwoord toont. Rood = door jou aangepast.</div></div>`;
    } else if (it.type === "lobby") {
      qcard = `<div class="hcard"><b>Wachtkamer</b><div>Zet <b>#scherm</b> op de tv. Spelers scannen de QR-code.</div><div class="chips">${ps.map(p => `<span class="chip ok" style="color:#fff">${esc(p.name)} <button data-k="${p.id}" style="min-height:28px;padding:0 8px;margin-left:6px;border-radius:99px">×</button></span>`).join("") || `<span class="muted">Nog niemand.</span>`}</div></div>`;
    } else if (it.type === "titel" || it.type === "collage") {
      qcard = `<div class="hcard"><b>${it.type === "collage" ? "Openingscollage: " : ""}${esc(it.titel)}</b><div>${esc(it.sub || "")}</div></div>`;
    } else if (it.type === "slot") {
      const n = tot.length;
      qcard = `<div class="hcard"><b>Eindstand onthullen</b><div>${s.reveal || 0} van ${n} onthuld (van laatste naar eerste).</div><div class="hrow"><button class="go" id="rev" ${(s.reveal || 0) >= n ? "disabled" : ""}>Volgende plaats onthullen</button><button id="revb">Eén terug</button></div></div>`;
    }
    $("#hp").innerHTML = `
      <div class="hcard"><div class="hrow" style="justify-content:space-between"><b>${esc(QUIZ.titel)} · quizmaster</b><span class="muted">${store.mode === "test" ? "testmodus" : "live"} · ${ps.length} spelers</span></div>
      ${todo ? `<div class="todo">${todo} vragen hebben nog een foto en/of antwoord nodig.</div>` : ""}
      <select id="jump">${FULL.map((x, i) => `<option value="${i}" ${i === s.idx ? "selected" : ""}>${i}. ${esc(x.type === "lobby" ? "Wachtkamer" : x.type === "titel" ? "— " + x.titel + " —" : x.type === "collage" ? "✦ " + x.titel : x.type === "slot" ? "Eindstand" : x._label)}${x.todo ? " ⚠" : ""}${S.revealed?.[x.id] ? " ✓" : ""}</option>`).join("")}</select></div>
      ${qcard}
      <div class="hcard"><b>Stand</b>${tot.map((p, i) => `<div class="hrow" style="justify-content:space-between"><span>${rankOf(tot, i)}. ${esc(p.name)}</span><b>${p.score}</b></div>`).join("") || `<span class="muted">—</span>`}
      <div class="hrow"><button id="reset">Spel resetten</button><a href="#scherm" target="_blank" style="font-weight:800;color:var(--pine)">Tv-scherm openen ↗</a><a href="#spel" target="_blank" style="font-weight:800;color:var(--pine)">Spelerscherm ↗</a></div></div>`;
    const q = isQ(it);
    $("#dock").innerHTML = `<button id="prev">◀ Vorige</button>
      ${q && s.phase === "open" ? `<button id="close">Sluit antwoorden</button>` : ""}
      ${q && s.phase === "closed" ? `<button id="open">Heropen</button>` : ""}
      ${q && s.phase !== "reveal" ? `<button class="go" id="show">Toon antwoord</button>` : ""}
      <button id="board" class="${s.board ? "on" : ""}">${s.board ? "Verberg stand" : "Toon stand"}</button>
      <button class="${q && s.phase !== "reveal" ? "" : "go"}" id="next">Volgende ▶</button>`;
    this.bind(it);
    this.tick();
  },
  bind(it) {
    const on = (id, f) => { const e = $("#" + id); if (e) e.onclick = f; };
    const s = st();
    on("prev", () => this.go(s.idx - 1));
    on("next", () => this.go(s.idx + 1));
    on("close", () => this.setS({ phase: "closed", timerEnd: null }));
    on("open", () => this.setS({ phase: "open" }));
    on("show", () => { this.setS({ phase: "reveal", timerEnd: null }); store.set(`${G}/revealed/${it.id}`, true); });
    on("board", () => this.setS({ board: !s.board }));
    on("rev", () => this.setS({ reveal: (s.reveal || 0) + 1 }));
    on("revb", () => this.setS({ reveal: Math.max(0, (s.reveal || 0) - 1) }));
    $("#jump").onchange = e => this.go(+e.target.value);
    document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { const n = +b.dataset.t; this.setS({ timerEnd: n ? Date.now() + n * 1000 : null, phase: "open" }); });
    const setOv = (pid, v) => store.set(`${G}/override/${it.id}/${pid}`, v);
    document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => setOv(b.dataset.p, pts(it, b.dataset.p) + 1));
    document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => setOv(b.dataset.m, pts(it, b.dataset.m) - 1));
    document.querySelectorAll("[data-x]").forEach(b => b.onclick = () => store.remove(`${G}/override/${it.id}/${b.dataset.x}`));
    document.querySelectorAll("[data-k]").forEach(b => b.onclick = () => this.confirm("Deze speler verwijderen?", () => store.remove(`${G}/players/${b.dataset.k}`)));
    on("reset", () => this.confirm("Alles wissen: spelers, antwoorden en punten?", () => store.set(G, { state: { idx: 0, phase: "open", board: false, timerEnd: null, reveal: 0 } })));
  },
  confirm(msg, yes) {
    $("#modal").innerHTML = `<div class="modal"><div class="hcard"><b>${esc(msg)}</b><div class="hrow"><button class="go" id="cy" style="background:var(--red);color:#fff">Ja</button><button id="cn">Annuleer</button></div></div></div>`;
    $("#cy").onclick = () => { $("#modal").innerHTML = ""; yes(); };
    $("#cn").onclick = () => { $("#modal").innerHTML = ""; };
  }
};

start();
}
