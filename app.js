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
const isQ = it => !["titel", "slot", "lobby", "collage", "intro", "info"].includes(it.type);
// muziekfragmenten van een vraag: één fragment (audio/start/duur) of een lijst [{ src, start, duur, label }]
const frags = it => !it.audio ? [] : Array.isArray(it.audio) ? it.audio.map(a => typeof a === "string" ? { src: a } : a) : [{ src: it.audio, start: it.start, duur: it.duur }];
const isGame = t => t === "lift" || t === "hockey" || t === "skibot";
const FULL = [{ id: "lobby", type: "lobby" }, ...ITEMS];
// labels: "Ronde 3 · vraag 2"
(() => {
  let round = "", n = 0, bg = "";
  FULL.forEach(it => {
    if (it.type === "titel") { round = it.titel; n = 0; bg = it.achtergrond || ""; return; }
    if (!isQ(it)) return;
    it._bg = it.achtergrond || bg;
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
// spelling telt niet mee: ruime marge voor tikfouten (± 1 fout per 4 letters)
const tol = n => n >= 4 ? Math.max(1, Math.floor(n / 4)) : n >= 3 ? 1 : 0;
function matches(input, list, contains) {
  const n = norm(input); if (!n) return false;
  const words = String(input).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
  const targets = (list || []).map(norm).filter(Boolean);
  for (const c0 of contains || []) {
    const c = norm(c0); if (!c) continue;
    if (n.includes(c)) return true;
    if (!/^\d+$/.test(c) && c.length >= 4 && (words.some(w => lev(w, c) <= tol(c.length)) || lev(n, c) <= tol(c.length))) return true;
  }
  for (const t of targets) {
    if (/^\d+$/.test(t)) { if (String(input).replace(/\D/g, "") === t) return true; continue; }
    if (n === t) return true;
    if (t.length >= 3 && lev(n, t) <= tol(t.length)) return true;
  }
  return false;
}
const maxPts = it => isGame(it.type) ? ((it.punten || [3])[0]) : it.type === "meer" ? it.vakken.length : it.type === "volgorde" ? it.items.length : it.type === "getal" ? (it.punten || 2) : (it.punten || 1);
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
    case "meer": {
      if (!it.vrij) return (it.antwoorden || []).reduce((s, acc, i) => s + (matches((v || [])[i], acc, (it.bevat || [])[i]) ? 1 : 0), 0);
      // vrije volgorde: elk verwacht antwoord telt één keer, in welk vakje het ook staat
      const used = new Set(); let s = 0;
      (it.antwoorden || []).forEach((acc, i) => { const k = (v || []).findIndex((x, j) => !used.has(j) && matches(x, acc, (it.bevat || [])[i])); if (k >= 0) { used.add(k); s++; } });
      return s;
    }
    case "keuze": return v === it.juist ? (it.punten || 1) : 0;
    case "volgorde": return Array.isArray(v) ? v.reduce((s, x, i) => s + (x === i ? 1 : 0), 0) : 0;
    case "hockey": case "skibot":
    case "lift": {
      const ok = x => typeof x === "number" && x > 0;
      if (!ok(v)) return 0;
      const ts = [...new Set(Object.values(ans).map(x => x.v).filter(ok))].sort((x, y) => x - y);
      return (it.punten || [3, 2, 1])[ts.indexOf(v)] || 0;
    }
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
// hoofdje van een speler (op basis van de voornaam), anders een gouden bolletje met de initiaal
function avatar(name, cls = "") {
  const k = norm(String(name || "").trim().split(/\s+/)[0]), f = (QUIZ.spelers || {})[k];
  return f ? `<img class="av ${cls}" src="${esc(encodeURI(f))}" alt="">` : `<span class="av av0 ${cls}">${esc((String(name || "?").trim().charAt(0) || "?").toUpperCase())}</span>`;
}
// eindstand: eerst dansen, dan de groepen buiten het podium (van laag naar hoog), dan een leeg podium, dan plaats 3, 2, 1
function finalPlan(t) {
  const rk = t.map((p, i) => ({ ...p, rank: rankOf(t, i) }));
  const top = rk.filter(p => p.rank <= 3), rest = rk.filter(p => p.rank > 3).reverse(), groups = [];
  for (const p of rest) { const g = groups[groups.length - 1]; if (g && g[0].score === p.score) g.push(p); else groups.push([p]); }
  const places = [...new Set(top.map(p => p.rank))].sort((a, b) => b - a);
  return { rk, top, groups, places, steps: groups.length + 1 + places.length };
}
const pisteKleur = pct => pct >= 85 ? "zwart" : pct >= 60 ? "rood" : pct >= 35 ? "blauw" : "groen";
const BOOT = "fotos/skibot.png";
function skiSVG() {
  return `<svg viewBox="0 0 300 400" class="rinksvg" preserveAspectRatio="none" aria-hidden="true">
  <rect x="70" y="14" width="160" height="36" rx="8" fill="#14101a" fill-opacity=".85" stroke="#d9b45a" stroke-width="3"/><text x="150" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="22" font-weight="700" fill="#f3dc9a" letter-spacing="3">SKILOKAAL</text></svg>`;
}

// "meer"-antwoorden netjes onder elkaar per nummer (vakken met hetzelfde nummer komen op één regel)
function answerRows(it) {
  const rows = [], byN = {};
  (it.antwoorden || []).forEach((a, i) => { const lab = String(it.vakken[i] || ""), m = lab.match(/(\d+)\s*$/), v = a[0] || "?";
    if (m) { const n = m[1]; if (byN[n]) byN[n].v.push(v); else { byN[n] = { n: n + ".", v: [v] }; rows.push(byN[n]); } }
    else rows.push({ n: lab + ":", v: [v] }); });
  return `<ol class="alist${rows.length > 5 ? " two" : ""}">${rows.map(r => `<li><span class="an">${esc(r.n)}</span><span>${esc(r.v.join(" – "))}</span></li>`).join("")}</ol>`;
}
function answerText(it) {
  switch (it.type) {
    case "open": return it.antwoord || "(nog in te vullen)";
    case "meer": return (it.antwoorden || []).map((a, i) => `${it.vakken[i]}. ${a[0] || "?"}`).join("  ·  ");
    case "keuze": return it.opties[it.juist];
    case "getal": return `${it.jaar ? it.antwoord : it.antwoord.toLocaleString("nl-BE")} ${it.eenheid || ""}`.trim();
    case "volgorde": return it.items.map((x, i) => `${i + 1}. ${x}`).join("  ·  ");
    case "lift": case "hockey": case "skibot": return "Zo snel mogelijk!";
  }
  return "";
}
function showAns(it, v) {
  if (v == null || v === "") return "";
  if (it.type === "keuze") return "ABCDE"[v] + ". " + (it.opties[v] ?? "");
  if (it.type === "meer") return (v || []).map((x, i) => `${i + 1}. ${x || "–"}`).join("  ");
  if (it.type === "volgorde") return (v || []).map((x, i) => `${i + 1}. ${it.items[x]}`).join("  ");
  if (isGame(it.type)) return typeof v === "number" ? secs(v) : "";
  return String(v);
}
const secs = ms => (ms / 1000).toFixed(2).replace(".", ",") + " s";
const headStyle = h => `--hx:${+h.x};--hy:${+h.y};--hr:${+h.r};--ha:${+h.asp || 1};background-image:url('${encodeURI(h.foto).replace(/['"()]/g, "")}')`;
function liftSVG(seats) {
  // stoeltjeslift: kabel, ophanging, zitbank met zitjes (zitjes zijn HTML-vakjes erboven)
  return `<svg viewBox="0 0 600 260" class="liftsvg" aria-hidden="true"><defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="#a8782a"/><stop offset=".4" stop-color="#f3dc9a"/><stop offset="1" stop-color="#b48632"/></linearGradient></defs>
  <path d="M-20 18 Q300 34 620 14" stroke="#cfc7b4" stroke-width="4" fill="none"/>
  <rect x="282" y="14" width="36" height="16" rx="5" fill="#2a2433" stroke="url(#lg)" stroke-width="2"/>
  <path d="M300 30 V96 M300 96 Q300 110 286 112 H90 Q70 112 70 132 V160 M300 96 Q300 110 314 112 H510 Q530 112 530 132 V160" stroke="url(#lg)" stroke-width="7" fill="none" stroke-linecap="round"/>
  <rect x="58" y="160" width="484" height="22" rx="8" fill="#7a1f3d" stroke="url(#lg)" stroke-width="3"/>
  <rect x="58" y="182" width="484" height="12" rx="5" fill="#5e1630"/>
  <path d="M62 228 H538" stroke="url(#lg)" stroke-width="5" stroke-linecap="round"/>
  <path d="M90 194 V228 M510 194 V228" stroke="url(#lg)" stroke-width="5"/>
  <text x="300" y="252" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="20" fill="#f3dc9a">Les Arcs</text></svg>`;
}
function rinkSVG() {
  return `<svg viewBox="0 0 300 400" class="rinksvg" preserveAspectRatio="none" aria-hidden="true">
  <rect x="3" y="3" width="294" height="394" rx="46" fill="#f3f7fb" stroke="#c9a24a" stroke-width="5"/>
  <path d="M3 200 H297" stroke="#d1344f" stroke-width="5" opacity=".8"/><circle cx="150" cy="200" r="34" fill="none" stroke="#2c5fb8" stroke-width="3" opacity=".7"/>
  <path d="M3 130 H297 M3 270 H297" stroke="#2c5fb8" stroke-width="5" opacity=".7"/>
  <path d="M3 30 H297" stroke="#d1344f" stroke-width="2" opacity=".7"/>
  <path d="M96 30 A54 44 0 0 0 204 30 Z" fill="#9cc2ef" opacity=".6"/>
  <rect x="102" y="6" width="96" height="24" fill="url(#net)" stroke="#d1344f" stroke-width="4"/>
  <defs><pattern id="net" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0 L6 6 M6 0 L0 6" stroke="#9aa4b4" stroke-width=".8"/></pattern></defs>
  <circle cx="150" cy="340" r="6" fill="#d1344f"/>
  <text x="150" y="388" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="14" fill="#c9a24a">Les Arcs Ice Arena</text></svg>`;
}
function fireworks(cv) {
  const x = cv.getContext("2d"); let W, H; const P = [], R = [];
  const fit = () => { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; }; fit();
  const cols = ["#f3dc9a", "#ffffff", "#e23d3d", "#d9b45a", "#9cc2ef", "#ff9fc7"];
  const launch = () => R.push({ x: W * (.15 + Math.random() * .7), y: H, vx: (Math.random() - .5) * 2, vy: -(H / 75) * (.8 + Math.random() * .35), c: cols[Math.random() * cols.length | 0] });
  let last = 0;
  const step = t => {
    if (!cv.isConnected) return;
    if (cv.width !== cv.clientWidth) fit();
    x.globalCompositeOperation = "destination-out"; x.fillStyle = "rgba(0,0,0,.18)"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
    if (t - last > 420 + Math.random() * 500) { launch(); if (Math.random() < .4) launch(); last = t; }
    for (let i = R.length - 1; i >= 0; i--) { const r = R[i]; r.x += r.vx; r.y += r.vy; r.vy += H / 4200; x.fillStyle = "#fff6d8"; x.fillRect(r.x, r.y, 2.5, 6);
      if (r.vy >= -1) { R.splice(i, 1); const n = 70 + Math.random() * 50 | 0, sp = H / 260 * (.7 + Math.random() * .6); for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = sp * (.3 + Math.random() * .7); P.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: Math.random() < .25 ? "#fff" : r.c }); } } }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.x += p.vx; p.y += p.vy; p.vx *= .985; p.vy = p.vy * .985 + H / 9000; p.l -= .011; if (p.l <= 0) { P.splice(i, 1); continue; } x.globalAlpha = p.l; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 1.8, 0, 6.283); x.fill(); }
    x.globalAlpha = 1; requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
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
// ---------- kerstsfeer: besneeuwde kerstbomen, aangroeiende sneeuwlaag, warme lichtjes, kerstballen ----------
let _treeId = 0;
function treeSVG(lights = true) {
  const id = "tr" + (++_treeId), tiers = [[30, 92, 26], [62, 140, 42], [100, 192, 60], [140, 246, 78], [182, 300, 94]];
  const tier = ([top, bot, w], k) => {
    const h = bot - top, j = w / 3;
    const branch = `M100 ${top - 22} L${100 - w} ${bot} q${j * .5} -10 ${j} 0 q${j * .5} -12 ${j} -2 q${j * .5} -10 ${j} 0 L100 ${bot - 6} L${100 + w - 3 * j} ${bot} q${j * .5} -10 ${j} 0 q${j * .5} -12 ${j} -2 q${j * .5} -10 ${j} 0 Z`;
    const sw = w * .48, sb = top - 22 + h * .46;
    const snow = `M100 ${top - 24} L${100 - sw - 6} ${sb} q${sw * .22} 12 ${sw * .4} 2 q${sw * .25} 14 ${sw * .5} 4 q${sw * .28} 12 ${sw * .52} 0 q${sw * .3} 14 ${sw * .52} 2 q${sw * .25} 12 ${sw * .4 + 6} -6 Z`;
    return `<path d="${branch}" fill="url(#${id}g)"/><path d="${snow}" fill="url(#${id}s)"/>` +
      `<ellipse cx="${100 - w + 10}" cy="${bot - 3}" rx="12" ry="5" fill="#fff"/><ellipse cx="${100 + w - 10}" cy="${bot - 3}" rx="12" ry="5" fill="#f3f7ff"/>`;
  };
  let seed = _treeId * 977; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const deco = lights ? Array.from({ length: 16 }, (_, i) => { const t = tiers[1 + (i % 4)], y = t[0] + (t[1] - t[0]) * (.45 + rnd() * .45), half = (t[2] * ((y - t[0] + 22) / (t[1] - t[0] + 22))) * .82, x = 100 + (rnd() * 2 - 1) * half;
    return i % 3 === 0 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="url(#${id}b)"/><circle cx="${(x - 2.5).toFixed(1)}" cy="${(y - 2.5).toFixed(1)}" r="2" fill="#fff" opacity=".8"/>` : `<circle class="tw" style="animation-delay:-${(rnd() * 3).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#ffe7a6"/>`; }).join("") : "";
  return `<svg viewBox="0 0 200 330" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#0d3a26"/><stop offset=".55" stop-color="#1c5c3c"/><stop offset="1" stop-color="#0a2c1d"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7e2f3"/></linearGradient>
    <radialGradient id="${id}b" cx=".35" cy=".35"><stop offset="0" stop-color="#ff6b7d"/><stop offset=".6" stop-color="#c3122c"/><stop offset="1" stop-color="#6d0818"/></radialGradient></defs>
    <rect x="90" y="292" width="20" height="38" fill="#3b2417"/>${tiers.map(tier).join("")}${deco}
    <path class="star" d="M100 -2 l5.5 12 13 1.2 -10 8.6 3 12.8 -11.5 -6.8 -11.5 6.8 3 -12.8 -10 -8.6 13 -1.2z" transform="translate(0,2) scale(1)" fill="#f3dc9a"/></svg>`;
}
function xmasDecor(kind) {
  const x = document.createElement("div"); x.className = "xmas " + kind;
  const big = kind === "screen";
  const bokeh = big ? Array.from({ length: 16 }, (_, i) => `<i class="bk" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(10 + Math.random() * 70).toFixed(1)}%;--s:${(30 + Math.random() * 90).toFixed(0)}px;--d:${(5 + Math.random() * 7).toFixed(1)}s;animation-delay:-${(Math.random() * 8).toFixed(1)}s;--c:${["255,214,140", "255,190,120", "255,120,110", "255,240,200"][i % 4]}"></i>`).join("") : "";
  const balls = big ? [19, 23, 27, 60, 64, 68].map((l, i) => `<i class="bal" style="left:${l}%;animation-delay:-${i * .7}s"><b></b></i>`).join("") : "";
  const trees = big ? `<div class="tree t1">${treeSVG()}</div><div class="tree t2">${treeSVG(false)}</div><div class="tree t3">${treeSVG()}</div><div class="tree t4">${treeSVG(false)}</div>`
    : `<div class="tree t1">${treeSVG()}</div><div class="tree t3">${treeSVG()}</div>`;
  x.innerHTML = `${bokeh}${balls}${trees}<div class="drift"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><defs><linearGradient id="drg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#eef3fb"/><stop offset="1" stop-color="#c9d6ea"/></linearGradient></defs>
    <path d="M0 40 Q 60 10 120 32 T 240 28 T 380 36 T 520 22 T 660 34 T 800 20 T 920 30 T 1000 24 V100 H0 Z" fill="url(#drg)"/><path d="M0 40 Q 60 10 120 32 T 240 28 T 380 36 T 520 22 T 660 34 T 800 20 T 920 30 T 1000 24" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/></svg><i class="glit"></i></div>`;
  document.body.prepend(x);
  if (big) { window.__xmasTheme = k => { if (x.dataset.theme == k) return; x.dataset.theme = k; ballTheme(x, k); }; window.__xmasTheme(0); }
  // de sneeuwlaag groeit langzaam aan (tot een maximum), en blijft groeien over het hele spel
  const t0 = Date.now(), min = big ? 2.2 : 1.6, max = big ? 10 : 7, dur = 25 * 60 * 1000;
  const grow = () => { const p = Math.min(1, (Date.now() - t0) / dur); x.style.setProperty("--dh", (min + (max - min) * Math.sqrt(p)).toFixed(2) + "vh"); };
  grow(); setInterval(grow, 4000);
}
// kerstballen per ronde: echte uitgeknipte ballen (fotos/bal-1..8.png) in telkens andere kleuren, plus getekende ballen
const BAL = n => `fotos/bal-${n}.png`;
const KLEUR = { rood: "none", blauw: "hue-rotate(215deg) saturate(1.1)", groen: "hue-rotate(115deg) saturate(.9) brightness(.95)", paars: "hue-rotate(275deg)", goud: "hue-rotate(38deg) saturate(.75) brightness(1.25)", zilver: "grayscale(1) brightness(1.45) contrast(1.05)", roze: "hue-rotate(320deg) saturate(.7) brightness(1.35)" };
const THEMAS = [
  [["1", "rood"], ["g", ""], ["4", "rood"], ["2", "rood"], ["g", ""], ["5", "rood"]],
  [["6", "goud"], ["1", "rood"], ["7", "goud"], ["3", "rood"], ["8", "goud"], ["2", "rood"]],
  [["1", "blauw"], ["4", "zilver"], ["2", "blauw"], ["5", "zilver"], ["3", "blauw"], ["6", "zilver"]],
  [["7", "groen"], ["g", ""], ["8", "groen"], ["1", "goud"], ["2", "groen"], ["g", ""]],
  [["3", "paars"], ["6", "zilver"], ["4", "paars"], ["1", "paars"], ["7", "zilver"], ["5", "paars"]],
  [["2", "rood"], ["3", "rood"], ["1", "rood"], ["2", "rood"], ["3", "rood"], ["1", "rood"]],
  [["5", "goud"], ["6", "goud"], ["g", ""], ["7", "goud"], ["8", "goud"], ["g", ""]],
  [["1", "rood"], ["4", "zilver"], ["2", "rood"], ["6", "zilver"], ["3", "rood"], ["5", "zilver"]],
  [["1", "blauw"], ["2", "goud"], ["3", "groen"], ["4", "paars"], ["5", "rood"], ["6", "roze"]],
  [["2", "goud"], ["1", "rood"], ["3", "goud"], ["2", "rood"], ["1", "goud"], ["3", "rood"]]];
function ballTheme(x, k) {
  const th = THEMAS[k % THEMAS.length], lens = [[7, 12, 5, 6, 11, 4], [10, 5, 13, 4, 9, 7], [6, 9, 4, 12, 5, 10]][k % 3], sizes = [1, .8, 1.15, .9, 1.2, .85];
  x.querySelectorAll(".bal").forEach((el, i) => {
    const [img, kl] = th[i], b = el.firstElementChild;
    el.style.setProperty("--len", lens[i] + "vh"); el.style.setProperty("--sc", sizes[(i + k) % 6]);
    el.classList.toggle("img", img !== "g"); el.classList.toggle("g", img === "g");
    b.style.backgroundImage = img === "g" ? "" : `url("${BAL(img)}"),radial-gradient(circle at 35% 30%,#ff7b8a,#c3122c 55%,#5d0614)`; b.style.filter = img === "g" ? "" : (KLEUR[kl] || "none");
    el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap");
  });
}
function lightSnow() {
  const f = document.createElement("div"); f.className = "flakes";
  f.innerHTML = Array.from({ length: 26 }, () => { const depth = Math.random(), size = 2 + depth * 6;
    return `<i class="s" style="left:${Math.random() * 100}%;--sz:${size.toFixed(1)}px;--op:${(0.35 + depth * 0.5).toFixed(2)};--amp:${(10 + Math.random() * 30).toFixed(0)}px;--bl:0px;animation-duration:${(10 + (1 - depth) * 14).toFixed(1)}s;animation-delay:-${(Math.random() * 20).toFixed(1)}s"><b style="animation-duration:${(3 + Math.random() * 4).toFixed(1)}s"></b></i>`; }).join("");
  document.body.prepend(f);
}
function decor() {
  xmasDecor("screen");
  // --- vallende sneeuw en glinsters: elk deeltje een eigen grootte, snelheid, diepte en wiegbeweging
  const f = document.createElement("div"); f.className = "flakes";
  const N = 70;
  f.innerHTML = Array.from({ length: N }, () => {
    const r = Math.random(), depth = Math.random();
    const kind = r < 0.68 ? "s" : r < 0.82 ? "c" : "g";
    const size = kind === "c" ? 10 + depth * 16 : kind === "g" ? 4 + depth * 5 : 2 + depth * 7;
    const fall = 9 + (1 - depth) * 16 + Math.random() * 6, sway = 3 + Math.random() * 5, amp = 10 + Math.random() * 40;
    const blur = depth < 0.3 ? 1.5 : 0, op = 0.35 + depth * 0.6;
    return `<i class="${kind}" style="left:${Math.random() * 100}%;--sz:${size.toFixed(1)}px;--op:${op.toFixed(2)};--amp:${amp.toFixed(0)}px;--bl:${blur}px;animation-duration:${fall.toFixed(1)}s;animation-delay:-${(Math.random() * fall).toFixed(1)}s"><b style="animation-duration:${sway.toFixed(1)}s;animation-delay:-${(Math.random() * sway).toFixed(1)}s">${kind === "c" ? "❄" : ""}</b></i>`;
  }).join("");
  document.body.prepend(f);
  // --- echte landschapsfoto's als achtergrond (wisselen per scherm); getekend landschap als reserve
  const bgList = (QUIZ.achtergronden || []).filter(Boolean);
  if (bgList.length) {
    const bd = document.createElement("div"); bd.className = "backdrop"; bd.innerHTML = "<i></i><i></i>"; document.body.prepend(bd);
    let cur = -1, layer = 0;
    window.__setBackdrop = n => { const k = ((n % bgList.length) + bgList.length) % bgList.length; if (k === cur) return; const im = new Image(); im.onload = () => { cur = k; layer ^= 1; const L = bd.children; L[layer].style.backgroundImage = `url('${encodeURI(bgList[k]).replace(/'/g, "")}')`; L[layer].classList.add("on"); L[layer ^ 1].classList.remove("on"); document.body.classList.add("hasbd"); }; im.src = encodeURI(bgList[k]); };
    window.__setBackdrop(0);
  }
  // --- nachtelijk berglandschap (getekend, altijd hetzelfde dankzij vaste toevalsreeks)
  const c = document.createElement("canvas"); c.className = "alps"; document.body.prepend(c);
  const draw = () => {
    const W = c.width = innerWidth * (devicePixelRatio > 1 ? 1.5 : 1), H = c.height = innerHeight * (devicePixelRatio > 1 ? 1.5 : 1), x = c.getContext("2d");
    let seed = 20261222; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#07060f"); sky.addColorStop(.45, "#1a1430"); sky.addColorStop(.75, "#2c2440"); sky.addColorStop(1, "#120d18");
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { const sx = rnd() * W, sy = rnd() * H * .6, sr = rnd() * 1.3 + .2; x.fillStyle = `rgba(255,${240 + rnd() * 15 | 0},${220 + rnd() * 35 | 0},${(.25 + rnd() * .7).toFixed(2)})`; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill(); }
    const mx = W * .78, my = H * .17, mr = Math.min(W, H) * .045;
    const glow = x.createRadialGradient(mx, my, 0, mx, my, mr * 9); glow.addColorStop(0, "rgba(255,238,200,.35)"); glow.addColorStop(1, "rgba(255,238,200,0)"); x.fillStyle = glow; x.fillRect(0, 0, W, H);
    const mg = x.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr); mg.addColorStop(0, "#fffaf0"); mg.addColorStop(1, "#e9dcc0"); x.fillStyle = mg; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill();
    // bergkammen met scherpe toppen (ridged noise)
    const lat = Array.from({ length: 512 }, () => rnd());
    const vn = t => { const i = Math.floor(t), f = t - i, u = (1 - Math.cos(f * Math.PI)) / 2; return lat[i & 511] * (1 - u) + lat[(i + 1) & 511] * u; };
    const ridged = (t, o) => { let v = 0, a = 1, fr = 1, n = 0; for (let k = 0; k < o; k++) { const r = 1 - Math.abs(2 * vn(t * fr + k * 37.1) - 1); v += r * r * a; n += a; a *= .5; fr *= 2.1; } return v / n; };
    const layers = [
      { b: .60, amp: .42, sc: 1.4, off: 3, snow: "#9fa4c2", rock: "#5d5b7c", base: "#36314f", mist: 0 },
      { b: .70, amp: .38, sc: 1.9, off: 11, snow: "#c3c8e0", rock: "#454262", base: "#221d35", mist: 0 },
      { b: .82, amp: .32, sc: 2.5, off: 23, snow: "#e2e6f4", rock: "#2e2a43", base: "#13101d", mist: 0 },
      { b: .95, amp: .24, sc: 3.2, off: 41, snow: "#f3f5fc", rock: "#1a1625", base: "#08060c", mist: 0 }];
    layers.forEach(L => {
      const step = Math.max(2, W / 600), pts = [];
      const K = Math.round(3 + L.sc * 2), peaks = Array.from({ length: K }, (_, k) => ({ x: (k + .2 + rnd() * .6) / K, h: .45 + rnd() * .55, w: (.7 + rnd() * .8) / K, s: 1.15 + rnd() * .5 }));
      for (let px = 0; px <= W + step; px += step) {
        const u = px / W, t = u * L.sc * 4 + L.off;
        let hgt = 0; for (const pk of peaks) { const d = Math.abs(u - pk.x) / pk.w; if (d < 1) hgt = Math.max(hgt, pk.h * Math.pow(1 - d, pk.s)); }
        hgt = Math.max(hgt, .12) + .12 * ridged(t, 5) * (.4 + hgt);
        pts.push([px, H * L.b - H * L.amp * hgt]);
      }
      const top = Math.min(...pts.map(p => p[1]));
      const g = x.createLinearGradient(0, top, 0, H); g.addColorStop(0, L.rock); g.addColorStop(1, L.base);
      x.beginPath(); x.moveTo(0, H); pts.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(W, H); x.closePath(); x.fillStyle = g; x.fill();
      // sneeuw volgt de bergkam: dikker op de hoge toppen, grillige onderrand
      const low = pts.map(([px, py]) => { const t = px / W * L.sc + L.off, hgt = (H * L.b - py) / (H * L.amp); return [px, py + H * L.amp * (.06 + .55 * Math.max(0, hgt) * Math.max(0, hgt)) * (.55 + .45 * vn(t * 11 + 5)) * (.7 + .3 * vn(t * 37))]; });
      const sg = x.createLinearGradient(0, top, 0, H * L.b); sg.addColorStop(0, L.snow); sg.addColorStop(1, L.rock);
      x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); for (let i = low.length - 1; i >= 0; i--) x.lineTo(low[i][0], low[i][1]); x.closePath(); x.fillStyle = sg; x.fill();
      // maanlicht op de toppen: lichte rand aan de bovenkant
      x.save(); x.strokeStyle = "rgba(255,248,230,.35)"; x.lineWidth = 1.2; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); x.restore();
      if (L.mist) { const m = x.createLinearGradient(0, H * L.b - H * .06, 0, H * L.b + H * .06); m.addColorStop(0, "rgba(215,210,235,0)"); m.addColorStop(.5, `rgba(215,210,235,${L.mist})`); m.addColorStop(1, "rgba(215,210,235,0)"); x.fillStyle = m; x.fillRect(0, H * L.b - H * .06, W, H * .12); }
    });
    const vig = x.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .3, W / 2, H * .5, Math.max(W, H) * .8); vig.addColorStop(0, "rgba(7,5,10,0)"); vig.addColorStop(1, "rgba(7,5,10,.75)"); x.fillStyle = vig; x.fillRect(0, 0, W, H);
  };
  draw(); let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(draw, 200); });
}

/* ================= TV-SCHERM ================= */
const Screen = {
  key: "",
  init() { decor();
    if (FULL.some(x => x.audio)) { const n = document.createElement("button"); n.id = "snd"; n.className = "hide"; n.textContent = "🔊 Geluid aan"; document.body.append(n); this._fa = FULL.findIndex(x => x.audio); if (this._fa > 0 && FULL[this._fa - 1].type === "titel") this._fa--;
      const un = () => { if (!this._au) this._au = new Audio(); const a = this._au; a.muted = true; a.play().catch(() => {}).finally(() => { a.pause(); a.muted = false; }); this._unl = true; n.classList.add("hide"); this._pn = null; this.update(); };
      n.onclick = un; document.addEventListener("click", un, { once: true }); }
    app.innerHTML = `<div class="screen"><div class="top"><div class="brand">${esc(QUIZ.titel)}<small>${esc(QUIZ.ondertitel)}</small></div><div class="badge hide" id="badge"></div></div><div class="stage" id="stage"></div><div class="foot" id="foot"></div></div>`; },
  update() {
    const s = st(), it = cur();
    { const sb = $("#snd"); if (sb && !this._unl) sb.classList.toggle("hide", !(this._fa >= 0 && FULL.indexOf(it) >= this._fa)); }
    const ans = (S.answers || {})[it.id] || {};
    const key = [s.idx, s.phase, s.board, s.reveal, it.type === "slot" || s.board || s.phase === "reveal" ? JSON.stringify(totals().map(t => t.score)) : "", it.type === "lobby" ? players().length : "", s.phase === "reveal" ? JSON.stringify(S.override?.[it.id] || {}) + JSON.stringify(ans) : ""].join("|");
    const badge = $("#badge");
    badge.classList.toggle("hide", !isQ(it)); badge.textContent = it._label || "";
    if (key !== this.key) { this.key = key; $("#stage").innerHTML = this.stage(it, s, ans); this.qr(); this.hero(it, s); if (window.__setBackdrop) window.__setBackdrop(s.idx || 0);
      if (window.__xmasTheme) window.__xmasTheme(FULL.slice(0, (s.idx || 0) + 1).filter(x => x.type === "titel").length);
      if (it.type === "slot" && !(s.reveal || 0)) this.wander(); }
    this.sound(it, s);
    this.footer(it, s, ans);
    const ll = $("#liftlist");
    if (ll) { const rows = players().map(p => ({ n: p.name, v: ans[p.id]?.v })).filter(x => typeof x.v === "number").sort((a, b) => a.v - b.v); ll.innerHTML = rows.map((x, i) => `<span class="chip ${i === 0 ? "ok" : ""}">${avatar(x.n)}${i + 1}. ${esc(x.n)} · ${secs(x.v)}</span>`).join(""); }
  },
  // hoofden zwerven traag in willekeurige richtingen over het hele scherm, tot de quizmaster verder klikt
  wander() {
    cancelAnimationFrame(this._wf);
    const els = [...document.querySelectorAll(".dancer")], W = innerWidth, H = innerHeight, t0 = performance.now();
    const num = (el, p, unit) => parseFloat(getComputedStyle(el).getPropertyValue(p)) / 100 * unit;
    const ds = els.map((el, i) => ({ el, x: num(el, "--ax", W), y: num(el, "--ay", H), a: Math.random() * Math.PI * 2, sp: W * (.035 + Math.random() * .03), turn: 0, start: (parseFloat(getComputedStyle(el).getPropertyValue("--pd")) + 1.1) * 1000, ph: Math.random() * 6 }));
    let last = t0;
    const step = now => {
      if (!els.length || !els[0].isConnected) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      for (const d of ds) {
        if (now - t0 < d.start) { d.el.style.transform = `translate(${d.x}px,${d.y}px)`; continue; }
        const sz = d.el.offsetWidth || 120, sh = d.el.offsetHeight || 150;
        d.turn += (Math.random() - .5) * 2.2 * dt; d.turn *= .985; d.a += d.turn * dt * 2.5;
        d.x += Math.cos(d.a) * d.sp * dt; d.y += Math.sin(d.a) * d.sp * dt;
        if (d.x < 10) { d.x = 10; d.a = Math.PI - d.a; } if (d.x > W - sz - 10) { d.x = W - sz - 10; d.a = Math.PI - d.a; }
        if (d.y < H * .1) { d.y = H * .1; d.a = -d.a; } if (d.y > H - sh - H * .06) { d.y = H - sh - H * .06; d.a = -d.a; }
        const wob = Math.sin(now / 900 + d.ph) * 8;
        d.el.style.transform = `translate(${d.x.toFixed(1)}px,${d.y.toFixed(1)}px) rotate(${wob.toFixed(1)}deg)`;
      }
      this._wf = requestAnimationFrame(step);
    };
    this._wf = requestAnimationFrame(step);
  },
  // muziekfragmenten: de quizmaster start/stopt, de tv speelt af (vanaf "start" seconden, "duur" seconden lang)
  sound(it, s) {
    const p = s.play || null, want = p && p.on && p.id === it.id && it.audio ? p : null;
    if (!this._au) { this._au = new Audio(); this._au.preload = "auto"; }
    const au = this._au, card = $(".muziek");
    if (!want) { if (this._pn) { au.pause(); this._pn = null; clearTimeout(this._at); clearInterval(this._fade); } if (card) card.classList.remove("playing"); return; }
    if (this._pn === want.n) { if (card) card.classList.toggle("playing", !au.paused); return; }
    this._pn = want.n; clearTimeout(this._at); clearInterval(this._fade);
    const fr = frags(it), f = fr[Math.min(fr.length - 1, +want.k || 0)] || fr[0];
    const lab = $("#mfr"); if (lab) lab.textContent = fr.length > 1 ? `♪ Fragment ${(+want.k || 0) + 1} van ${fr.length} ♪` : "♪ Luister goed… ♪";
    const src = encodeURI(f.src); if (!au.src.endsWith(src)) au.src = src;
    const go = () => { try { au.currentTime = +f.start || 0; } catch (e) {} au.volume = 1;
      au.play().then(() => { $("#snd")?.classList.add("hide"); card?.classList.add("playing"); }).catch(() => { $("#snd")?.classList.remove("hide"); });
      // zonder "duur" speelt het nummer gewoon door tot de quizmaster op Stop drukt
      if (!(+f.duur > 0)) return;
      const dur = +f.duur * 1000;
      this._at = setTimeout(() => { let v = 1; this._fade = setInterval(() => { v -= .08; if (v <= 0) { clearInterval(this._fade); au.pause(); $(".muziek")?.classList.remove("playing"); } else au.volume = Math.max(0, v); }, 100); }, Math.max(0, dur - 1300));
    };
    if (au.readyState >= 1) go(); else au.addEventListener("loadedmetadata", go, { once: true });
  },
  tick() { const t = $("#tmr"); if (!t) return; const l = timeLeft(); t.textContent = l === null ? "" : l > 0 ? l : "Tijd!"; t.classList.toggle("low", l !== null && l <= 10); },
  hero(it, s) {
    const h = $("#hero"); if (!h) return;
    clearInterval(this._show);
    const soft = isQ(it) || it.type === "slot" || !!s.board;
    const src = s.board ? (QUIZ.standfoto || "") : it.type === "slot" ? (QUIZ.eindfoto || QUIZ.sfeerfoto || "") : it.type === "lobby" ? (QUIZ.sfeerfoto || "") : it.type === "titel" || it.type === "info" ? (it.achtergrond || it.foto || QUIZ.sfeerfoto || "") : soft ? (it._bg || "") : "";
    const hide = () => { if (!h.classList.contains("on")) return; h.style.opacity = getComputedStyle(h).opacity; h.classList.remove("on"); void h.offsetWidth; h.style.opacity = "0"; };
    const show = u => { if (!u) { hide(); return; } const img = new Image(); img.onload = () => { h.style.backgroundImage = `url("${encodeURI(u).replace(/"/g, "")}")`; h.style.opacity = ""; h.classList.toggle("soft", soft); h.classList.add("on"); }; img.onerror = hide; img.src = encodeURI(u); };
    const list = (QUIZ.diashow || []).filter(Boolean);
    if (it.type === "lobby" && !s.board && list.length > 1) {
      let k = 0; show(list[0]);
      this._show = setInterval(() => { k = (k + 1) % list.length; hide(); setTimeout(() => show(list[k]), 1200); }, 8000);
      return;
    }
    h.classList.toggle("soft", soft);
    if (h.dataset.src === src && h.classList.contains("on")) return;
    h.dataset.src = src; show(src);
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
      <div class="chips">${ps.map(p => `<span class="chip ok">${avatar(p.name)}${esc(p.name)}</span>`).join("")}</div></div></div>`;
    }
    if (it.type === "intro") {
      setTimeout(() => { const cv = $("#fw"); if (cv) fireworks(cv); }, 50);
      return `<canvas id="fw" class="fw"></canvas><div class="intro"><div class="rays"></div><img class="qmhead" src="${esc(encodeURI(it.foto || ""))}" alt=""><div class="introtxt"><p>${esc(it.sub || "Uw quizmaster voor vanavond")}</p><h1>${esc(it.titel || "")}</h1>${it.extra ? `<p class="small">${esc(it.extra)}</p>` : ""}</div></div>`;
    }
    if (it.type === "collage") {
      const fs = (it.fotos || []).slice(0, 4);
      return `<div class="collage"><div class="ctext"><h1>${esc(it.titel || "")}</h1><p>${esc(it.sub || "")}</p></div><div class="cgrid n${fs.length}">${fs.map((f, i) => { const u = esc(encodeURI(f)); return `<figure style="--i:${i}"><div class="fill" style="background-image:url('${u}')"></div><img src="${u}" alt=""></figure>`; }).join("")}</div></div>`;
    }
    if (it.type === "info") return `<div class="infoslide"><h1>${esc(it.titel || "")}</h1>${it.sub ? `<p class="isub">${esc(it.sub)}</p>` : ""}<ul>${(it.punten || []).map((p, i) => `<li style="--i:${i}"><span class="ic">${esc(p[0])}</span><span>${esc(p[1])}</span></li>`).join("")}</ul></div>`;
    if (it.type === "titel") return `<div class="titleslide"><div class="deco">✦</div><h1>${esc(it.titel)}</h1><p>${esc(it.sub || "")}</p><div class="deco">✦</div></div>`;
    if (it.type === "slot") return this.final(s);
    const long = (it.vraag || "").length > 110;
    const eq = `<div class="eq">${Array.from({ length: 14 }, (_, i) => `<b style="--d:${(.45 + (i * 7 % 5) * .12).toFixed(2)}s;animation-delay:-${(i * .13).toFixed(2)}s"></b>`).join("")}</div>`;
    // uitlegfoto: verschijnt pas bij het tonen van het antwoord (in de plaats van de vraagfoto of het muziekkaartje)
    const img = s.phase === "reveal" && it.uitlegfoto ? `<div>${imgTag(it.uitlegfoto, "qimg")}</div>` : it.foto ? `<div>${it.effect && s.phase !== "reveal" ? fxTag(it) : imgTag(it.foto, "qimg")}${it.audio ? `<div class="muziek mini">${eq}<div class="mlab" id="mfr">♪ Luister goed… ♪</div></div>` : ""}</div>` : it.audio ? `<div class="muziek"><div class="vinyl"><i></i></div>${eq}<div class="mlab" id="mfr">♪ Luister goed… ♪</div></div>` : "";
    let body = "";
    if (it.type === "keuze") {
      const counts = [0, 0, 0, 0]; Object.values(ans).forEach(a => { if (a.v != null) counts[a.v]++; });
      body = `<div class="opts${s.phase === "reveal" && it.uitlegfoto ? " one" : ""}">${it.opties.map((o, i) => `<div class="opt ${s.phase === "reveal" ? (i === it.juist ? "right" : "wrong") : ""}"><span class="pk pk${i}">${"ABCDE"[i]}</span><span>${esc(o)}</span>${s.phase === "reveal" ? `<span class="cnt">${counts[i]}</span>` : ""}</div>`).join("")}</div>`;
    }
    if (it.type === "lift") {
      const hs = it.hoofden || [];
      if (s.phase !== "reveal") body = `<div class="liftbox ride">${liftSVG()}<div class="seats">${hs.map(h => `<span class="head" style="${headStyle(h)}"></span>`).join("")}</div></div><div class="chips" id="liftlist"></div>`;
      else {
        const rows = players().map(p => ({ n: p.name, v: ans[p.id]?.v, pt: pts(it, p.id) })).filter(x => typeof x.v === "number").sort((a, b) => a.v - b.v);
        body = `<div class="answer"><div class="lbl">Snelste liftbouwers</div><ol class="olist" style="color:var(--ink)">${rows.map((x, i) => `<li style="background:#efe7d8"><b style="color:var(--red)">${i + 1}</b>${esc(x.n)} <span style="margin-left:auto">${secs(x.v)}${x.pt ? ` · +${x.pt}` : ""}</span></li>`).join("") || "<li>Niemand werd op tijd klaar</li>"}</ol></div>`;
      }
    }
    if (it.type === "skibot") {
      if (s.phase !== "reveal") body = `<div class="skibox tv">${skiSVG()}<img class="uitbater tvk" src="${esc(encodeURI(it.keeper || ""))}" alt=""><div class="counter"></div><img class="boot tvb" src="${BOOT}" alt=""></div><div class="chips" id="liftlist"></div>`;
      else {
        const rows = players().map(p => ({ n: p.name, v: ans[p.id]?.v, pt: pts(it, p.id) })).filter(x => typeof x.v === "number").sort((a, b) => a.v - b.v);
        body = `<div class="answer"><div class="lbl">Beste skibotgooiers</div><ol class="olist" style="color:var(--ink)">${rows.map((x, i) => `<li style="background:#efe7d8"><b style="color:var(--red)">${i + 1}</b>${avatar(x.n)} ${esc(x.n)} <span style="margin-left:auto">${secs(x.v)}${x.pt ? ` · +${x.pt}` : ""}</span></li>`).join("") || "<li>Niemand raakte de kapitein vaak genoeg</li>"}</ol></div>`;
      }
    }
    if (it.type === "hockey") {
      if (s.phase !== "reveal") body = `<div class="rinkbox tv">${rinkSVG()}<img class="goalie tvg" src="${esc(encodeURI(it.keeper || ""))}" alt=""><div class="tvpucks">${(it.hoofden || []).map(h => `<img src="${esc(encodeURI(h))}" alt="">`).join("")}</div></div><div class="chips" id="liftlist"></div>`;
      else {
        const rows = players().map(p => ({ n: p.name, v: ans[p.id]?.v, pt: pts(it, p.id) })).filter(x => typeof x.v === "number").sort((a, b) => a.v - b.v);
        body = `<div class="answer"><div class="lbl">Snelste schutters</div><ol class="olist" style="color:var(--ink)">${rows.map((x, i) => `<li style="background:#efe7d8"><b style="color:var(--red)">${i + 1}</b>${esc(x.n)} <span style="margin-left:auto">${secs(x.v)}${x.pt ? ` · +${x.pt}` : ""}</span></li>`).join("") || "<li>Niemand scoorde alle pucks</li>"}</ol></div>`;
      }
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
        : `<div class="answer"><div class="lbl">Antwoord</div>${it.type === "meer" ? answerRows(it) : `<div class="val">${esc(answerText(it))}</div>`}${it.uitleg ? `<div class="ex">${esc(it.uitleg)}</div>` : ""}${extra}</div>`;
      if (isGame(it.type)) reveal = "";
      if (it.type === "keuze") reveal = it.uitleg ? `<div class="answer"><div class="ex">${esc(it.uitleg)}</div></div>` : "";
      reveal += `<div class="chips">${chips}</div>`;
    }
    return `<div class="qwrap ${img ? "has-img" : ""}"><div style="display:grid;gap:3vh"><div class="q ${long ? "long" : ""}">${esc(it.vraag)}</div>${body}${reveal}</div>${img}</div>`;
  },
  board(veilAll) {
    const t = totals(), max = Math.max(1, ...t.map(x => x.score));
    return `<h2 class="btitle">✦ Tussenstand ✦</h2><div class="board2">${t.map((p, i) => this.row(p, rankOf(t, i), max, i, veilAll)).join("")}</div>`;
  },
  row(p, rk, max, i, veil, cls = "") {
    const pct = Math.round((p.score / max) * 100);
    return `<div class="brow2 ${veil ? "veil" : ""} ${cls}" style="--i:${i}"><span class="pos">${rk}</span>${avatar(p.name)}<span class="nm">${esc(p.name)}${rk === 1 && p.score > 0 ? `<b class="master">Master</b>` : ""}</span><span class="bar2 ${pisteKleur(pct)}"><i style="--w:${Math.max(pct, p.score > 0 ? 4 : 0)}%"></i></span><span class="pts">${p.score}</span></div>`;
  },
  final(s) {
    const t = totals(), P = finalPlan(t), r = s.reveal || 0, G = P.groups.length, max = Math.max(1, ...t.map(x => x.score));
    const title = `<h2 class="btitle">${esc(it0().titel || "De resultaten")}</h2>`;
    if (r === 0) {
      const rnd = k => { let x = Math.sin(k * 99.13) * 43758.5453; return x - Math.floor(x); };
      return `${title}<p class="fsub">Wie wordt de Master van de Kerstquiz?</p><div class="dance">${t.map((p, i) => { const v = n => `${Math.round(4 + rnd(i * 7 + n) * 80)}vw`, w = n => `${Math.round(18 + rnd(i * 11 + n) * 55)}vh`;
        const st = `--ax:${v(1)};--ay:${w(1)};--bx:${v(2)};--by:${w(2)};--cx:${v(3)};--cy:${w(3)};--dx:${v(4)};--dy:${w(4)};--t:${(6 + rnd(i) * 4).toFixed(1)}s;--pd:${(0.6 + i * 0.55).toFixed(2)}s;--gc:${["#c3122c", "#1c5c3c", "#b8862f", "#2a4fa0"][i % 4]}`;
        return `<div class="gift" style="${st}"><i class="lid"></i><i class="box"></i></div><div class="dancer" style="${st}"><div class="in">${avatar(p.name, "big")}<span>${esc(p.name)}</span></div></div>`; }).join("")}</div>`;
    }
    if (r <= G) {
      const shown = P.groups.slice(0, r).reverse();
      return `${title}<div class="board2">${shown.map((g, gi) => g.map((p, j) => this.row(p, p.rank, max, gi * 3 + j, false, gi === 0 ? "nw" : "old")).join("")).join("")}</div>`;
    }
    const open = P.places.slice(0, r - G - 1), newest = open[open.length - 1];
    if (newest === 1) setTimeout(() => { const cv = $("#fw"); if (cv) fireworks(cv); }, 50);
    const pod = place => { const ps = P.top.filter(p => p.rank === place), vis = open.includes(place);
      return `<div class="pod p${place} ${vis ? "" : "wait"} ${place === newest ? "nw" : ""}"><div class="who">${vis ? `${place === 1 ? `<b class="master big">Master</b>` : ""}<div class="avs">${ps.map(p => avatar(p.name, "big")).join("")}</div><div class="nm">${ps.map(p => esc(p.name)).join(" & ")}</div><div class="sc">${ps.length ? ps[0].score + " punten" : ""}</div>` : ""}</div><div class="blk">${place}</div></div>`; };
    return `${newest === 1 ? `<canvas id="fw" class="fw"></canvas>` : ""}${title}<div class="podwrap"><div class="ptree l">${treeSVG()}</div><div class="podium">${pod(2)}${pod(1)}${pod(3)}</div><div class="ptree r">${treeSVG()}</div><div class="pgifts"><i style="--gc:#c3122c"></i><i style="--gc:#1c5c3c"></i><i style="--gc:#b8862f"></i><i style="--gc:#2a4fa0"></i></div></div>`;
  }
};
const it0 = () => FULL.find(x => x.type === "slot") || {};
function fxTag(it) {
  const d = (it.duur || 30) + "s", fx = String(it.effect).toLowerCase();
  let extra = "";
  if (fx === "puzzel") {
    const n = 20, order = Array.from({ length: n }, (_, i) => i);
    let seed = [...it.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 3) >>> 0;
    for (let i = n - 1; i > 0; i--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    extra = `<div class="tiles">${order.map(o => `<i style="animation-delay:calc(${d} * ${o / n})"></i>`).join("")}</div>`;
  }
  return `<div class="fx fx-${esc(fx)}${it.heel ? " heel" : ""}" style="--d:${d};--f:${esc(it.focus || "50% 50%")};--z:${+it.zoom || 4}"><img src="${esc(encodeURI(it.foto))}" alt="">${extra}</div>`;
}
function imgTag(src, cls) {
  return `<img class="${cls}" src="${esc(encodeURI(src))}" alt="" onerror="this.outerHTML='<div class=&quot;noimg&quot;>Foto ontbreekt<br><small>${esc(esc(src))}</small></div>'">`;
}

/* ================= GSM SPELER ================= */
const Phone = {
  key: "", order: null,
  pidKey: "kq_pid_" + (CFG.SPEL || "kerst2026"),
  pid() { return store.mode === "test" ? ss.get(this.pidKey) : (ls.get(this.pidKey) || ss.get(this.pidKey)); },
  init() { lightSnow(); xmasDecor("phone"); app.innerHTML = `<div class="phone" id="ph"></div>`; },
  update() {
    const pid = this.pid();
    if (!pid || !(S.players || {})[pid]) return this.join();
    const s = st(), it = cur();
    const mine = ((S.answers || {})[it.id] || {})[pid];
    const tot = totals(), me = tot.findIndex(t => t.id === pid);
    const key = [s.idx, s.phase, s.phase === "reveal" ? pts(it, pid) : "", it.type === "slot" ? s.reveal : "", (isGame(it.type)) && mine ? "done" : ""].join("|");
    if (key !== this.key || !$("#body")) {
      this.key = key; this.order = null;
      $("#ph").innerHTML = `<div class="phead"><span class="me">${avatar(S.players[pid].name)}${esc(S.players[pid].name)}</span><span class="score" id="sc"></span></div><div id="body">${this.body(it, s, pid, mine)}</div>`;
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
    const r = this.body0(it, s, pid, mine);
    return it.audio && s.phase === "open" && typeof r === "string" ? r.replace('<div class="card">', '<div class="card"><div class="mnote">🎵 Luister naar het fragment op de tv</div>') : r;
  },
  body0(it, s, pid, mine) {
    if (it.type === "lobby") return `<div class="card"><div class="big gold" style="background:var(--goldg);-webkit-background-clip:text;background-clip:text;color:transparent">✦</div><h2 style="text-align:center">Je bent erbij!</h2><p style="text-align:center;margin:0">Kijk naar het grote scherm. De quiz begint zo.</p></div>`;
    if (it.type === "intro") return `<div class="card" style="text-align:center"><div class="lab">Applaus!</div><img src="${esc(encodeURI(it.foto || ""))}" alt="" style="width:120px;height:120px;border-radius:50%;margin:0 auto;box-shadow:0 0 0 4px #d9b45a;object-fit:cover;object-position:50% 12%;background:none"><h2 style="font-size:28px;font-style:italic">${esc(it.titel || "")}</h2><p style="margin:0">${esc(it.sub || "")}</p></div>`;
    if (it.type === "collage") return `<div class="card" style="text-align:center"><div class="lab">Welkom op het gala</div><h2 style="font-size:30px;font-style:italic">${esc(it.titel || "")}</h2><p style="margin:0">Alle ogen op het grote scherm ✦</p></div>`;
    if (it.type === "info") return `<div class="card"><div class="lab">${esc(it.titel || "")}</div><ul class="pinfo">${(it.punten || []).map(p => `<li><span>${esc(p[0])}</span>${esc(p[1])}</li>`).join("")}</ul></div>`;
    if (it.type === "titel") return `<div class="card" style="text-align:center"><div class="lab">Volgende ronde</div><h2 style="font-size:34px">${esc(it.titel)}</h2><p style="margin:0">${esc(it.sub || "")}</p></div>`;
    if (it.type === "slot") return `<div class="card" style="text-align:center"><h2>${esc(it.titel || "De resultaten")}</h2><p style="margin:0">Alle ogen op het grote scherm…</p></div>`;
    const head = `<div class="lab">${esc(it._label)}</div><div class="pq">${esc(it.vraag)}</div>${it.foto ? (it.effect && s.phase !== "reveal" ? `<div class="status">✦ Kijk naar het grote scherm</div>` : imgTag(it.foto, "")) : ""}`;
    if (s.phase === "reveal") {
      const p = pts(it, pid), m = maxPts(it);
      return `<div class="card">${head}<div class="result ${p > 0 ? "ok" : "no"}"><div class="pts">${p > 0 ? "+" + p : "0"}</div><div style="font-weight:800">${it.type === "lift" ? (p >= m ? "Snelste liftbouwer!" : p > 0 ? "Op het podium!" : "Net naast het podium") : p >= m ? "Helemaal juist!" : p > 0 ? "Gedeeltelijk juist" : "Helaas"}</div></div>${it.type === "lift" ? "" : `<div class="hans">Antwoord: ${esc(answerText(it))}</div>`}${mine ? `<div class="muted" style="font-size:15px">Jij: ${esc(showAns(it, mine.v))}</div>` : ""}</div>`;
    }
    if (s.phase === "closed") return `<div class="card">${head}<div class="status">Antwoorden gesloten.${mine ? ` Jij: ${esc(showAns(it, mine.v))}` : " Je hebt niet geantwoord."}</div></div>`;
    const v = mine ? mine.v : null;
    if (it.type === "skibot") {
      if (mine) return `<div class="card">${head}<div class="result ok"><div class="pts">${secs(mine.v)}</div><div style="font-weight:800">Raak, raak, raak! ✦ Wacht op de anderen.</div></div></div>`;
      const N = it.aantal || 5;
      return `<div class="card">${head}<div class="big" id="lclock" style="font-size:32px">0,00 s</div><div class="skibox" id="sbox">${skiSVG()}<img class="uitbater" id="sbh" src="${esc(encodeURI(it.keeper || ""))}" alt=""><div class="counter"></div><img class="boot" id="boot" src="${BOOT}" alt=""><div class="goalmsg" id="gmsg"></div><div class="hits" id="hits">${Array.from({ length: N }, () => `<img src="${BOOT}" alt="">`).join("")}</div></div><div class="muted" style="font-size:15px;text-align:center">Veeg de skibot omhoog naar het hoofd van de kapitein. Raak hem ${N} keer!</div></div>`;
    }
    if (it.type === "hockey") {
      if (mine) return `<div class="card">${head}<div class="result ok"><div class="pts">${secs(mine.v)}</div><div style="font-weight:800">Alle pucks zitten erin! ✦ Wacht op de anderen.</div></div></div>`;
      return `<div class="card">${head}<div class="big" id="lclock" style="font-size:32px">0,00 s</div><div class="rinkbox" id="rink">${rinkSVG()}<img class="goalie" id="goalie" src="${esc(encodeURI(it.keeper || ""))}" alt=""><img class="puck" id="puck" alt=""><div class="goalmsg" id="gmsg"></div></div><div class="tray small" id="htray"></div><div class="muted" style="font-size:15px;text-align:center">Veeg het hoofd naar het doel. Pas op voor de keeper!</div></div>`;
    }
    if (it.type === "lift") {
      if (mine) return `<div class="card">${head}<div class="result ok"><div class="pts">${secs(mine.v)}</div><div style="font-weight:800">De lift vertrekt! ✦ Wacht op de anderen.</div></div><div class="liftbox ride">${liftSVG()}<div class="seats">${(it.hoofden || []).map(h => `<span class="head" style="${headStyle(h)}"></span>`).join("")}</div></div></div>`;
      return `<div class="card">${head}<div class="big" id="lclock" style="font-size:36px">0,00 s</div><div class="liftbox" id="lbox">${liftSVG()}<div class="seats">${(it.hoofden || []).map((_, i) => `<span class="slot" data-slot="${i}"></span>`).join("")}</div></div><div class="tray" id="tray"></div><div class="muted" style="font-size:15px;text-align:center">Sleep elk hoofd naar een zitje. De tijd loopt!</div></div>`;
    }
    let input = "";
    if (it.type === "open") input = `<input id="a" value="${esc(v || "")}" placeholder="Jouw antwoord" autocomplete="off" enterkeyhint="send"><button class="pbtn" id="send">Verstuur</button>`;
    if (it.type === "getal") input = `<input id="a" inputmode="decimal" value="${esc(v ?? "")}" placeholder="Getal${it.eenheid ? " (" + esc(it.eenheid) + ")" : ""}"><button class="pbtn" id="send">Verstuur</button>`;
    if (it.type === "meer") input = `<div class="fields">${it.vakken.map((f, i) => `<label><span>${esc(f)}</span><input data-f="${i}" value="${esc((v || [])[i] || "")}" autocomplete="off"></label>`).join("")}</div><button class="pbtn" id="send">Verstuur</button>`;
    if (it.type === "keuze") input = `<div class="popts">${it.opties.map((o, i) => `<button class="popt ${v === i ? "sel" : ""}" data-o="${i}"><span class="pk pk${i}">${"ABCDE"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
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
    if (it.type === "skibot" && $("#sbox")) {
      const box = $("#sbox"), boot = $("#boot"), head = $("#sbh"), msg = $("#gmsg"), N = it.aantal || 5;
      let W, H, br, hr, hits = 0, mv = false, drag = false, px = 0, py = 0, vx = 0, vy = 0, rot = 0, spin = 0, trail = [], hx = 0, hy = 0, done = false, ducked = false;
      const t0 = performance.now(); clearInterval(this._lt); this._lt = setInterval(() => { const c = $("#lclock"); if (!c || done) return clearInterval(this._lt); c.textContent = secs(performance.now() - t0); }, 50);
      const dims = () => { W = box.clientWidth; H = box.clientHeight; br = W * .1; hr = W * .12; boot.style.width = boot.style.height = 2 * br + "px"; head.style.width = head.style.height = 2 * hr + "px"; };
      const place = () => { boot.style.transform = `translate(${px - br}px,${py - br}px) rotate(${rot}deg)`; };
      const flash = (t, ok) => { msg.textContent = t; msg.className = "goalmsg show" + (ok ? " ok" : ""); setTimeout(() => msg.className = "goalmsg", 650); };
      const reset = () => { px = W / 2; py = H * .86; vx = vy = 0; rot = 0; spin = 0; mv = false; boot.style.display = ""; place(); };
      const marks = () => { [...box.querySelectorAll(".hits img")].forEach((im, i) => im.classList.toggle("on", i < hits)); };
      dims(); reset();
      boot.addEventListener("pointerdown", e => { if (mv || done) return; e.preventDefault(); drag = true; boot.setPointerCapture(e.pointerId); trail = [[e.clientX, e.clientY, performance.now()]]; });
      boot.addEventListener("pointermove", e => { if (!drag) return; const b = box.getBoundingClientRect(); px = Math.max(br, Math.min(W - br, e.clientX - b.left)); py = Math.max(H * .6, Math.min(H - br, e.clientY - b.top)); place(); trail.push([e.clientX, e.clientY, performance.now()]); if (trail.length > 6) trail.shift(); });
      const release = () => { if (!drag) return; drag = false; const a = trail[0], z = trail[trail.length - 1], dt = Math.max(16, z[2] - a[2]); vx = (z[0] - a[0]) / dt * 16; vy = (z[1] - a[1]) / dt * 16; const sp = Math.hypot(vx, vy), max = H / 30; if (sp > max) { vx *= max / sp; vy *= max / sp; } if (sp < 2 || vy > -1) { reset(); return; } spin = (vx >= 0 ? 1 : -1) * (8 + Math.random() * 8); mv = true; };
      boot.addEventListener("pointerup", release); boot.addEventListener("pointercancel", release);
      const loop = t => {
        if (!box.isConnected || done) return;
        if (box.clientWidth !== W) dims();
        const spd = Math.max(520, 1150 - hits * 130), amp = W * .36;
        hx = W / 2 + amp * Math.sin(t / spd) * (Math.sin(t / 2100) * .2 + .8);
        ducked = hits > 0 && (t % (2900 - hits * 250)) < 650;
        const hyT = ducked ? H * .47 : H * .335; hy = hy ? hy + (hyT - hy) * .25 : hyT;
        head.style.transform = `translate(${hx - hr}px,${hy - hr}px)`;
        if (mv) {
          px += vx; py += vy; rot += spin; vx *= .998; vy *= .998;
          if (px < br) { px = br; vx = -vx * .8; } if (px > W - br) { px = W - br; vx = -vx * .8; }
          if (!ducked && Math.hypot(px - hx, py - hy) < br * .8 + hr) {
            hits++; mv = false; boot.style.display = "none"; marks(); head.classList.remove("au"); void head.offsetWidth; head.classList.add("au");
            if (navigator.vibrate) try { navigator.vibrate(60); } catch (x) {}
            if (hits >= N) { done = true; const ms = Math.round(performance.now() - t0); flash("Kapitein geveld!", true); setTimeout(() => send(ms), 900); return; }
            flash("RAAK!", true); setTimeout(reset, 380);
          } else if (py < -br || py > H + br) { flash(ducked ? "Gedoken!" : "Mis!"); mv = false; setTimeout(reset, 250); }
          else if (Math.hypot(vx, vy) < .4) { flash("Mis!"); mv = false; setTimeout(reset, 250); }
          if (mv) place();
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    if (it.type === "hockey" && $("#rink")) {
      const rink = $("#rink"), puck = $("#puck"), goalie = $("#goalie"), msg = $("#gmsg"), tray = $("#htray");
      const queue = (it.hoofden || []).slice().sort(() => Math.random() - .5), N = queue.length;
      let W = rink.clientWidth, H = rink.clientHeight, pr, gr, scored = 0, cur = null, mv = false, drag = false, px = 0, py = 0, vx = 0, vy = 0, trail = [], gx = 0, done = false;
      const t0 = performance.now(); clearInterval(this._lt); this._lt = setInterval(() => { const c = $("#lclock"); if (!c || done) return clearInterval(this._lt); c.textContent = secs(performance.now() - t0); }, 50);
      const dims = () => { W = rink.clientWidth; H = rink.clientHeight; pr = W * .072; gr = W * .07; puck.style.width = puck.style.height = 2 * pr + "px"; goalie.style.width = goalie.style.height = 2 * gr + "px"; };
      const drawTray = () => { tray.innerHTML = queue.map(h => `<img src="${esc(encodeURI(h))}" alt="">`).join(""); };
      const place = () => { puck.style.transform = `translate(${px - pr}px,${py - pr}px)`; };
      const flash = (t, ok) => { msg.textContent = t; msg.className = "goalmsg show" + (ok ? " ok" : ""); setTimeout(() => msg.className = "goalmsg", 700); };
      const next = () => { if (!queue.length) { done = true; const ms = Math.round(performance.now() - t0); puck.style.display = "none"; flash("Alle pucks erin!", true); setTimeout(() => send(ms), 800); return; } cur = queue.shift(); drawTray(); puck.src = encodeURI(cur); puck.style.display = ""; px = W / 2; py = H * .85; vx = vy = 0; mv = false; place(); };
      const reset = () => { px = W / 2; py = H * .85; vx = vy = 0; mv = false; place(); };
      dims(); next();
      puck.addEventListener("pointerdown", e => { if (mv || done) return; e.preventDefault(); drag = true; puck.setPointerCapture(e.pointerId); trail = [[e.clientX, e.clientY, performance.now()]]; });
      puck.addEventListener("pointermove", e => { if (!drag) return; const b = rink.getBoundingClientRect(); px = Math.max(pr, Math.min(W - pr, e.clientX - b.left)); py = Math.max(H * .58, Math.min(H - pr, e.clientY - b.top)); place(); trail.push([e.clientX, e.clientY, performance.now()]); if (trail.length > 6) trail.shift(); });
      const release = () => { if (!drag) return; drag = false; const a = trail[0], z = trail[trail.length - 1], dt = Math.max(16, z[2] - a[2]); vx = (z[0] - a[0]) / dt * 16; vy = (z[1] - a[1]) / dt * 16; const sp = Math.hypot(vx, vy), max = H / 28; if (sp > max) { vx *= max / sp; vy *= max / sp; } if (sp < 2) { reset(); return; } mv = true; };
      puck.addEventListener("pointerup", release); puck.addEventListener("pointercancel", release);
      const gy = H * .075, gyK = H * .13;
      const loop = t => {
        if (!rink.isConnected) return;
        if (rink.clientWidth !== W) dims();
        const gx1 = W * .34, gx2 = W * .66, amp = (gx2 - gx1) / 2 - gr * .35, spd = 1250 - scored * 110;
        gx = W / 2 + amp * Math.sin(t / spd * 2) * (Math.sin(t / 1700) * .25 + .85);
        goalie.style.transform = `translate(${gx - gr}px,${gyK - gr}px)`;
        if (mv) {
          px += vx; py += vy; vx *= .995; vy *= .995;
          if (px < pr) { px = pr; vx = -vx * .8; } if (px > W - pr) { px = W - pr; vx = -vx * .8; }
          if (py > H - pr) { py = H - pr; vy = -vy * .8; }
          const dx = px - gx, dy = py - gyK, d = Math.hypot(dx, dy);
          if (d < pr + gr) { const nx = dx / d, ny = dy / d, dot = vx * nx + vy * ny; if (dot < 0) { vx = (vx - 2 * dot * nx) * .85; vy = (vy - 2 * dot * ny) * .85; } px = gx + nx * (pr + gr + 1); py = gyK + ny * (pr + gr + 1); flash("Gered!"); if (navigator.vibrate) try { navigator.vibrate([20, 40, 20]); } catch (x) {} }
          if (py - pr < gy) {
            if (px > gx1 && px < gx2) { scored++; mv = false; puck.style.transform += " scale(.4)"; flash("GOAL!", true); if (navigator.vibrate) try { navigator.vibrate(60); } catch (x) {} setTimeout(next, 450); }
            else { py = gy + pr; vy = -vy * .8; }
          }
          if (mv && Math.hypot(vx, vy) < .35) { flash("Mis!"); setTimeout(reset, 300); mv = false; }
          if (mv) place();
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
    if (it.type === "lift" && $("#tray")) {
      const hs = it.hoofden || [], tray = $("#tray"), t0 = performance.now();
      const order = hs.map((_, i) => i).sort(() => Math.random() - .5);
      tray.innerHTML = order.map(i => `<span class="head drag" data-h="${i}" style="${headStyle(hs[i])}"></span>`).join("");
      clearInterval(this._lt); this._lt = setInterval(() => { const c = $("#lclock"); if (!c) return clearInterval(this._lt); c.textContent = secs(performance.now() - t0); }, 50);
      let placed = 0;
      tray.querySelectorAll(".drag").forEach(el => {
        el.addEventListener("pointerdown", e => {
          if (el.dataset.done) return;
          e.preventDefault(); el.setPointerCapture(e.pointerId);
          const r0 = el.getBoundingClientRect(), dx = e.clientX - r0.left, dy = e.clientY - r0.top;
          el.classList.add("lift-up"); el.style.position = "fixed"; el.style.zIndex = 50; el.style.left = r0.left + "px"; el.style.top = r0.top + "px";
          const move = ev => { el.style.left = ev.clientX - dx + "px"; el.style.top = ev.clientY - dy + "px"; };
          const up = ev => {
            el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
            const cx = ev.clientX - dx + r0.width / 2, cy = ev.clientY - dy + r0.height / 2;
            let best = null, bd = 1e9;
            document.querySelectorAll(".slot:not(.full)").forEach(sl => { const b = sl.getBoundingClientRect(), d = Math.hypot(b.left + b.width / 2 - cx, b.top + b.height / 2 - cy); if (d < bd) { bd = d; best = sl; } });
            el.classList.remove("lift-up"); el.style.position = ""; el.style.left = ""; el.style.top = ""; el.style.zIndex = "";
            if (best && bd < best.getBoundingClientRect().width * 1.1) {
              best.classList.add("full"); el.style.setProperty("--s", best.getBoundingClientRect().width + "px"); best.appendChild(el); el.dataset.done = 1; el.classList.add("seated"); placed++;
              if (navigator.vibrate) try { navigator.vibrate(30); } catch (x) {}
              if (placed === hs.length) { const ms = Math.round(performance.now() - t0); clearInterval(this._lt); $("#lbox").classList.add("go"); setTimeout(() => send(ms), 900); }
            }
          };
          el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
        });
      });
    }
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
  jumpGrid(s) {
    const groups = [{ lab: "Start", items: [] }];
    FULL.forEach((x, i) => { if (x.type === "titel") groups.push({ lab: x.titel, items: [] }); else if (x.type === "slot") groups.push({ lab: "Einde", items: [] }); groups[groups.length - 1].items.push([x, i]); });
    const short = x => { if (x.type === "lobby") return "Wacht"; if (x.type === "intro") return "Intro"; if (x.type === "collage") return "✦"; if (x.type === "titel") return "Titel"; if (x.type === "info") return "Info"; if (x.type === "slot") return "Eindstand";
      const l = x._label || ""; let m = l.match(/Tussendoorvraag (\d+)/i); if (m) return "T" + m[1]; m = l.match(/· vraag (\d+)/i); if (m) return m[1];
      if (/rode draad/i.test(l)) return "RD"; if (/Opwarmer/i.test(l)) return "Op" + ((l.match(/\d+/) || [""])[0]); if (/Doe/i.test(l)) return "Doe"; if (/Aiguille/i.test(l)) return "AR"; if (/piste/i.test(l)) return "Piste"; return l.replace(/[^A-Za-z0-9]/g, "").slice(0, 4) || "?"; };
    return `<div class="hcard"><b>Snel naar</b><div class="jumpgrid">${groups.filter(g => g.items.length).map(g => `<div class="jg"><b>${esc(g.lab)}</b>${g.items.map(([x, i]) => `<button data-go="${i}" class="${i === s.idx ? "cur" : ""} ${S.revealed?.[x.id] ? "done" : ""}" title="${esc(x._label || x.titel || x.type)}">${esc(short(x))}</button>`).join("")}</div>`).join("")}</div></div>`;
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
      ${it.audio ? `<div class="hrow">${frags(it).map((f, k) => `<button class="go" data-ap="${k}" title="${esc(f.src.split("/").pop())}">▶ ${frags(it).length > 1 ? "Fragment " + (k + 1) + (f.label ? " · " + esc(f.label) : "") : "Speel fragment"}</button>`).join("")}<button id="astop">⏹ Stop</button></div><div class="muted" style="font-size:13px">${frags(it).map((f, k) => `${frags(it).length > 1 ? (k + 1) + ". " : ""}${esc(f.src.split("/").pop())} · vanaf ${+f.start || 0}s · ${+f.duur > 0 ? f.duur + "s" : "tot je op Stop drukt"}`).join("<br>")}</div>` : ""}
      <div class="hrow">${[20, 30, 45, 60].map(n => `<button data-t="${n}">⏱ ${n}s</button>`).join("")}<button data-t="0">Timer uit</button></div>
      <div class="ptable">${ps.map(p => { const a = ans[p.id]; const ov = S.override?.[it.id]?.[p.id]; const v = pts(it, p.id); return `<div class="prow"><span class="nm">${esc(p.name)}</span><span class="an ${a ? "" : "none"}">${a ? esc(showAns(it, a.v)) : "geen antwoord"}</span><span class="adj"><button data-m="${p.id}" aria-label="min">−</button><span class="p ${ov != null ? "ov" : ""}" title="${ov != null ? "aangepast" : "automatisch"}">${v}</span><button data-p="${p.id}" aria-label="plus">+</button>${ov != null ? `<button data-x="${p.id}" aria-label="automatisch" title="terug naar automatisch">↺</button>` : ""}</span></div>`; }).join("") || `<div class="muted">Nog geen spelers.</div>`}</div>
      <div class="muted" style="font-size:14px">Punten tellen pas mee als je het antwoord toont. Rood = door jou aangepast.</div></div>`;
    } else if (it.type === "lobby") {
      qcard = `<div class="hcard"><b>Wachtkamer</b><div>Zet <b>#scherm</b> op de tv. Spelers scannen de QR-code.</div><div class="chips">${ps.map(p => `<span class="chip ok" style="color:#fff">${esc(p.name)} <button data-k="${p.id}" style="min-height:28px;padding:0 8px;margin-left:6px;border-radius:99px">×</button></span>`).join("") || `<span class="muted">Nog niemand.</span>`}</div></div>`;
    } else if (it.type === "titel" || it.type === "collage" || it.type === "info") {
      qcard = `<div class="hcard"><b>${it.type === "collage" ? "Openingscollage: " : ""}${esc(it.titel)}</b><div>${esc(it.sub || "")}</div></div>`;
    } else if (it.type === "slot") {
      const P = finalPlan(tot), r = s.reveal || 0, G = P.groups.length, n = P.steps;
      const nxt = r < G ? (r === 0 ? "Stop de dans · toon de laatste plaats" : "Volgende plaats onthullen") : r === G ? "Toon het podium" : r < n ? `Onthul plaats ${P.places[r - G - 1]}` : "Alles onthuld";
      qcard = `<div class="hcard"><b>Eindstand onthullen</b><div>Stap ${r} van ${n}: ${r === 0 ? "de hoofden dansen over het scherm" : r <= G ? "plaatsen buiten het podium, van laag naar hoog" : "het podium"}.</div><div class="hrow"><button class="go" id="rev" ${r >= n ? "disabled" : ""}>${nxt}</button><button id="revb">Eén terug</button></div></div>`;
    }
    $("#hp").innerHTML = `
      <div class="hcard"><div class="hrow" style="justify-content:space-between"><b>${esc(QUIZ.titel)} · quizmaster</b><span class="muted">${store.mode === "test" ? "testmodus" : "live"} · ${ps.length} spelers</span></div>
      ${todo ? `<div class="todo">${todo} vragen hebben nog een foto en/of antwoord nodig.</div>` : ""}
      <select id="jump">${FULL.map((x, i) => `<option value="${i}" ${i === s.idx ? "selected" : ""}>${i}. ${esc(x.type === "lobby" ? "Wachtkamer" : x.type === "titel" ? "— " + x.titel + " —" : x.type === "info" ? "ⓘ " + x.titel : x.type === "collage" ? "✦ " + x.titel : x.type === "slot" ? "Eindstand" : x._label)}${x.todo ? " ⚠" : ""}${S.revealed?.[x.id] ? " ✓" : ""}</option>`).join("")}</select></div>
      ${this.jumpGrid(s)}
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
    document.querySelectorAll("#hp [data-ap]").forEach(b => b.onclick = () => this.setS({ play: { id: it.id, n: Date.now(), on: true, k: +b.dataset.ap } }));
    on("astop", () => this.setS({ play: { id: it.id, n: Date.now(), on: false } }));
    on("open", () => this.setS({ phase: "open" }));
    on("show", () => { this.setS({ phase: "reveal", timerEnd: null }); store.set(`${G}/revealed/${it.id}`, true); });
    on("board", () => this.setS({ board: !s.board }));
    on("rev", () => this.setS({ reveal: (s.reveal || 0) + 1 }));
    on("revb", () => this.setS({ reveal: Math.max(0, (s.reveal || 0) - 1) }));
    $("#jump").onchange = e => this.go(+e.target.value);
    document.querySelectorAll("#hp [data-go]").forEach(b => b.onclick = () => this.go(+b.dataset.go));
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
