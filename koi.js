/* Shared koi animation: call initKoi(canvas, section) */
/* koi: top-down, follows the pointer with a slow, fluid swim.
   After the visitor opens 2 case studies (counted in analytics.js, localStorage
   "koi.cases"), an orange companion joins and swims beside it.
   opts.stain: an element (the hero headline) that the koi "paints" as it swims
   under it: a canvas over the section with mix-blend-mode:darken draws the fish
   inside that element's box and fades it out, so the pattern shows only on the
   white letters (darken leaves the dark background untouched). */
/* click a fish and it transforms into a Chinese dragon (same palette, same top-down
   view, same drawing style, same head size); click again and it turns back. A band
   of light sweeps from head to tail and each part of the body changes as the light
   passes it: mk(f, k) is the dragon amount (0 koi .. 1 dragon) at body position k.
   As a dragon the green one chases a pearl that sits on the cursor. */
/* pond: hovering a link or button lights the water under it with a soft green glow
   and lets a few pellets of food fall beside it (clicking open water does too).
   Each pellet lands with a ripple, drifts on the surface, and the fish notice it
   after a moment, swim over a little faster and suck it in. */

/* ambient sound, shared by every pond on the page. Everything is synthesized
   (no files): filtered noise for the water, short pitched sines for drops and
   gulps. Off by default; the toggle (bottom-left) is the user gesture that
   starts it, and the choice is remembered. */
var KoiSound = (function () {
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var on = lsGet("koi.sound") === "1", ac = null, master = null, amb = null, fx = null;
  var ponds = {}, lastPlop = 0, btn = null, armed = false;
  function noise(sec) {
    var b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function loop(buf) { var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; }
  function lfo(freq, depth, param) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = freq; g.gain.value = depth; o.connect(g); g.connect(param); o.start();
  }
  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (ac || !AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    amb = ac.createGain(); amb.gain.value = 0; amb.connect(master);
    fx = ac.createGain(); fx.gain.value = 1; fx.connect(master);
    var buf = noise(4);
    /* deep, slow body of water: low-passed noise whose cutoff breathes */
    var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380; lp.Q.value = 0.3;
    loop(buf).connect(lp); lp.connect(amb); lfo(0.05, 140, lp.frequency);
    /* faint shimmer on top, swelling and fading like a light current */
    var bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 0.9;
    var sg = ac.createGain(); sg.gain.value = 0.07;
    loop(buf).connect(bp); bp.connect(sg); sg.connect(amb); lfo(0.11, 0.05, sg.gain);
  }
  function anyPond() { for (var k in ponds) if (ponds[k]) return true; return false; }
  function mix() {
    if (!ac) return;
    var now = ac.currentTime;
    master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(on ? 1 : 0, now, on ? 0.9 : 0.25);
    amb.gain.cancelScheduledValues(now); amb.gain.setTargetAtTime(on && anyPond() ? 0.16 : 0, now, 1.2);
  }
  function start() {
    if (!on) return;
    build(); if (!ac) return;
    if (ac.state !== "running") ac.resume();
    mix();
  }
  /* a remembered "on" still needs a gesture before the browser lets audio play */
  function arm() {
    if (armed) return; armed = true;
    function go() { start(); ["pointerdown", "keydown", "touchstart"].forEach(function (ev) { window.removeEventListener(ev, go, true); }); }
    ["pointerdown", "keydown", "touchstart"].forEach(function (ev) { window.addEventListener(ev, go, true); });
  }
  document.addEventListener("visibilitychange", function () {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else if (on) ac.resume();
  });
  /* one pitched sine blip: f0 -> f1 over `dur`, short attack, soft decay */
  function blip(f0, f1, dur, peak, decay, pan, delay) {
    var t0 = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain(), out = g;
    o.type = "sine"; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    o.connect(g);
    if (ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
    out.connect(fx); o.start(t0); o.stop(t0 + decay + 0.05);
  }
  function ready() { return on && ac && ac.state === "running"; }
  function pan(x) { return Math.max(-1, Math.min(1, (x * 2 - 1) * 0.45)); }
  function ui() {
    if (btn || !document.body) return;
    var pt = (document.documentElement.lang || "").toLowerCase().indexOf("pt") === 0;
    var st = document.createElement("style");
    st.textContent =
      ".koi-sound{position:fixed;left:20px;bottom:20px;z-index:80;width:40px;height:40px;padding:0;border-radius:50%;" +
      "display:grid;place-items:center;background:rgba(17,22,26,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);" +
      "border:1px solid rgba(236,246,228,.12);color:rgba(244,246,243,.55);cursor:pointer;opacity:0;transform:translateY(6px);" +
      "transition:opacity .8s cubic-bezier(.23,1,.32,1),transform .8s cubic-bezier(.23,1,.32,1),color .25s,border-color .25s,box-shadow .5s}" +
      ".koi-sound.in{opacity:1;transform:none}" +
      ".koi-sound:hover{color:#F4F6F3;border-color:rgba(194,252,80,.32);box-shadow:0 0 18px rgba(194,252,80,.12)}" +
      ".koi-sound:active{transform:scale(.94)}" +
      ".koi-sound:focus-visible{outline:2px solid #C2FC50;outline-offset:3px}" +
      ".koi-sound[aria-pressed=true]{color:#C2FC50}" +
      ".koi-sound svg{width:18px;height:18px}.koi-sound path{transition:opacity .3s}" +
      ".koi-sound[aria-pressed=false] .w,.koi-sound[aria-pressed=true] .x{opacity:0}";
    document.head.appendChild(st);
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "koi-sound";
    var label = pt ? "Som ambiente do lago" : "Pond ambient sound";
    btn.setAttribute("aria-label", label); btn.title = label;
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 9.5h3l4.5-4v13l-4.5-4H4z"/>' +
      '<path class="w" d="M15.5 9.2a4 4 0 0 1 0 5.6M18.3 6.6a7.8 7.8 0 0 1 0 10.8"/>' +
      '<path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.addEventListener("click", function () {
      on = !on; lsSet("koi.sound", on ? "1" : "0");
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) start(); else mix();
    });
    document.body.appendChild(btn);
    setTimeout(function () { btn.classList.add("in"); }, 1600);
    if (on) arm();
  }
  return {
    ui: ui,
    pond: function (id, v) { ponds[id] = v; mix(); },
    /* pellet touching the water: a small rising "plip" */
    plop: function (x) {
      if (!ready()) return;
      var n = performance.now(); if (n - lastPlop < 70) return; lastPlop = n;
      var r = 0.85 + Math.random() * 0.35;
      blip(560 * r, 1250 * r, 0.06, 0.03 + Math.random() * 0.015, 0.14, pan(x));
    },
    /* fish taking a pellet: two soft low bubbles */
    gulp: function (x) {
      if (!ready()) return;
      var r = 0.9 + Math.random() * 0.2;
      blip(210 * r, 430 * r, 0.07, 0.05, 0.16, pan(x));
      blip(340 * r, 720 * r, 0.05, 0.022, 0.12, pan(x), 0.075);
    }
  };
})();
var koiPondId = 0;
function initKoi(canvas, section, opts) {
  if (!canvas) return;
  /* no cursor to follow on touch devices / phones: hide the koi entirely */
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.innerWidth < 768) { canvas.style.display = "none"; return; }
  var ctx = canvas.getContext("2d"), dpr = 1, W = 0, H = 0, visible = true;
  var off = document.createElement("canvas"), octx = off.getContext("2d");
  var N = 28, SEG = 7, mouse = null, inside = false, last = 0, t = 0, ft = 0;
  var stainEl = opts && opts.stain, sc = null, sctx = null, stainIdle = 0, STAIN_FADE = 0.7;
  if (stainEl) {
    sc = document.createElement("canvas");
    sc.className = "koi-stain"; sc.setAttribute("aria-hidden", "true");
    sc.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;mix-blend-mode:darken";
    section.appendChild(sc);
    sctx = sc.getContext("2d");
  }
  function resize() {
    var r = section.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = off.width = W * dpr; canvas.height = off.height = H * dpr;
    if (sc) { sc.width = W * dpr; sc.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  /* cases seen so far, and whether the companion has already been met once */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var seen = 0;
  try { seen = (JSON.parse(lsGet("koi.cases") || "[]") || []).length; } catch (e) {}
  var unlocked = seen >= 2, entering = unlocked && !lsGet("koi.met");
  if (unlocked) lsSet("koi.met", "1");

  var GREEN = {
    body0: "rgb(38,92,32)", body1: "rgb(26,66,24)", patch: "rgba(122,204,64,.95)",
    fin: "rgba(74,146,52,.55)", ray: "rgba(170,236,120,.28)", rim: "rgba(6,22,8,.45)",
    dorsal: "rgba(10,34,12,.6)", dorsalHi: "rgba(170,236,120,.22)",
    barbel: "rgba(122,204,64,.75)", eye: "rgba(190,250,130,.9)", pupil: "rgb(8,18,8)"
  };
  var ORANGE = {
    body0: "rgb(176,78,18)", body1: "rgb(124,50,12)", patch: "rgba(255,158,64,.95)",
    fin: "rgba(222,112,40,.55)", ray: "rgba(255,206,150,.28)", rim: "rgba(34,12,2,.45)",
    dorsal: "rgba(52,18,4,.6)", dorsalHi: "rgba(255,206,150,.22)",
    barbel: "rgba(255,158,64,.75)", eye: "rgba(255,224,176,.9)", pupil: "rgb(20,8,2)"
  };
  /* a = heading, v = starting speed along it; the body trails straight behind */
  function makeFish(col, scale, x, y, ph, flip, a, v) {
    a = a || 0; v = v || 0;
    var f = { col: col, scale: scale, ph: ph, flip: flip, spine: [],
      m: 0, s: 0, dragon: false, from: 0, to: 0, t0: null, burst: 0,
      head: { x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: a } };
    for (var i = 0; i < N; i++) f.spine.push({ x: x - Math.cos(a) * i * SEG, y: y - Math.sin(a) * i * SEG });
    return f;
  }
  var SCALE = 0.7, SHADOW = { x: 18, y: 26 };
  /* starts just above the top edge, already swimming down, so it shows up right away */
  var DOWN = Math.PI / 2;
  var koi = makeFish(GREEN, SCALE, W * 0.42, -20, 0, 1, DOWN, 90), mate = null;
  if (unlocked) {
    var mx = entering ? (koi.head.x < W / 2 ? -80 : W + 80) : koi.head.x + 60;
    mate = makeFish(ORANGE, 0.6, mx, entering ? 60 : -70, 1.7, -1, entering ? 0 : DOWN, entering ? 0 : 90);
  }

  window.addEventListener("resize", resize);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(section);
  window.addEventListener("mousemove", function (e) {
    var r = section.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top, at: performance.now() };
    inside = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= W && mouse.y <= H;
  }, { passive: true });
  document.addEventListener("mouseleave", function () { inside = false; });
  window.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(INTERACTIVE)) return;
    var r = section.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top, at: performance.now() };
    inside = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= W && mouse.y <= H;
    var f = over(koi) ? koi : mate && over(mate) ? mate : null;
    if (f) transform(f);
    else if (inside) for (var j = 0, n = 1 + (Math.random() < 0.6) + (Math.random() < 0.25); j < n; j++) {
      var a = Math.random() * 6.283, d = j ? 6 + Math.random() * 14 : Math.random() * 4;
      drop(mouse.x + Math.cos(a) * d, mouse.y + Math.sin(a) * d, Math.cos(a) * 8, Math.sin(a) * 8, j * (0.08 + Math.random() * 0.12));
    }
  });
  var pondId = "p" + koiPondId++;
  KoiSound.ui();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; KoiSound.pond(pondId, visible); }).observe(section);
  } else KoiSound.pond(pondId, true);

  /* ── pond: hover glow, food, ripples ── */
  var INTERACTIVE = "a,button,input,textarea,select,label,[role=button]";
  var food = [], ripples = [], hoverEl = null, glowEl = null, glowR = 0, glow = 0, lastDrop = 0, MAX_FOOD = 9, FOOD_ENABLED = false; /* pellets turned off */
  var LAND = 0.32, FADE = 1.8, EAT_MS = 0.28, SUCK = 42, BITE = 11;
  var fedAt = typeof WeakMap === "function" ? new WeakMap() : null;
  /* opts.hoverRoot: where hover/food listens (a fixed page-wide layer has no pointer events) */
  var hoverRoot = (opts && opts.hoverRoot) || section;
  hoverRoot.addEventListener("mouseover", function (e) {
    var el = e.target.closest ? e.target.closest(INTERACTIVE) : null;
    /* hero mockup cards are role=button but get no pond glow: their box includes the
       screenshot's transparent shadow margin, so the glow showed as a stray rectangle */
    if (el && (!hoverRoot.contains(el) || el.classList.contains("mock-card"))) el = null;
    if (el === hoverEl) return;
    hoverEl = el;
    if (!el) return;
    glowEl = el; glowR = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    feedNear(el, e);
  });
  hoverRoot.addEventListener("mouseleave", function () { hoverEl = null; });
  /* a few pellets fall just outside the element, on the side the cursor came from */
  function feedNear(el, e) {
    var now = performance.now();
    if (now - lastDrop < 700 || (fedAt && now - (fedAt.get(el) || -1e9) < 5000)) return;
    lastDrop = now; if (fedAt) fedAt.set(el, now);
    var s = section.getBoundingClientRect(), r = el.getBoundingClientRect();
    var x0 = r.left - s.left, y0 = r.top - s.top, x1 = x0 + r.width, y1 = y0 + r.height;
    var cx = Math.max(x0, Math.min(x1, e.clientX - s.left)), cy = Math.max(y0, Math.min(y1, e.clientY - s.top));
    /* closest edge to the cursor decides which way is "out" */
    var dl = cx - x0, dr = x1 - cx, dt_ = cy - y0, db = y1 - cy, m = Math.min(dl, dr, dt_, db), nx = 0, ny = 0;
    if (m === dl) { cx = x0; nx = -1; } else if (m === dr) { cx = x1; nx = 1; } else if (m === dt_) { cy = y0; ny = -1; } else { cy = y1; ny = 1; }
    var n = 1 + (Math.random() < 0.6) + (Math.random() < 0.25);
    for (var j = 0; j < n; j++) {
      var out = 12 + Math.random() * 18, along = (Math.random() - 0.5) * 36;
      drop(cx + nx * out + ny * along, cy + ny * out + nx * along, nx * (8 + Math.random() * 10), ny * (8 + Math.random() * 10), j * (0.1 + Math.random() * 0.18));
    }
  }
  function drop(x, y, vx, vy, delay) {
    if (!FOOD_ENABLED || food.length >= MAX_FOOD) return;
    food.push({ x: Math.max(8, Math.min(W - 8, x)), y: Math.max(8, Math.min(H - 8, y)), vx: vx || 0, vy: vy || 0,
      r: 1.7 + Math.random() * 1.1, ph: Math.random() * 6.283, age: -(delay || 0), life: 16 + Math.random() * 8,
      landed: false, eaten: -1, fading: false, gone: false, claim: null });
  }
  function ripple(x, y, s) { ripples.push({ x: x, y: y, s: s, age: 0 }); }
  function eat(p, f) {
    p.eaten = 0; f.seek = null; f.ate = true; f.sated = 0.5 + Math.random() * 0.8;
    ripple(p.x, p.y, 0.7);
    KoiSound.gulp(p.x / W);
  }
  function updateFood(dt) {
    var fish = mate ? [koi, mate] : [koi];
    food.forEach(function (p) {
      p.age += dt;
      if (p.age < 0) return;
      if (p.eaten >= 0) { p.eaten += dt; return; }
      if (!p.landed && p.age >= LAND) { p.landed = true; ripple(p.x, p.y, 1); KoiSound.plop(p.x / W); }
      if (!p.landed) return;
      /* drift on a slow, wandering surface current */
      var tvx = Math.sin(t * 0.37 + p.ph) * 5 + 2, tvy = Math.cos(t * 0.29 + p.ph * 1.7) * 4;
      var k = 1 - Math.exp(-dt * 0.8);
      p.vx += (tvx - p.vx) * k; p.vy += (tvy - p.vy) * k;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.age > p.life) p.fading = true;
      if (p.fading) return;
      /* a mouth nearby draws the pellet in */
      fish.forEach(function (f) {
        if (p.eaten >= 0) return;
        var h = f.spine[0], d = Math.hypot(h.x - p.x, h.y - p.y);
        if (d < BITE) { eat(p, f); return; }
        if (d < SUCK) { var q = 1 - Math.exp(-dt * 7 * (1 - d / SUCK)); p.x += (h.x - p.x) * q; p.y += (h.y - p.y) * q; }
      });
    });
    food = food.filter(function (p) {
      var dead = p.eaten > EAT_MS || (p.fading && p.age - p.life > FADE) ||
        p.x < -40 || p.y < -40 || p.x > W + 40 || p.y > H + 40;
      if (dead) p.gone = true;
      return !dead;
    });
    ripples = ripples.filter(function (r) { return (r.age += dt) < 1.9; });
  }
  /* nearest landed pellet; one another fish is already heading for counts as farther */
  /* while the cursor is active the fish keeps following it and only snaps up food
     that is on its way: close to its head or close to the cursor */
  var NEAR_FISH = 120, NEAR_CURSOR = 110;
  function onTheWay(f, p) {
    return Math.hypot(p.x - f.head.x, p.y - f.head.y) < NEAR_FISH ||
      (mouse && Math.hypot(p.x - mouse.x, p.y - mouse.y) < NEAR_CURSOR);
  }
  function pickFood(f, chase) {
    var best = null, bd = 1e9, h = f.head;
    food.forEach(function (p) {
      if (!p.landed || p.eaten >= 0 || p.fading) return;
      if (chase && !onTheWay(f, p)) return;
      var d = Math.hypot(p.x - h.x, p.y - h.y) * (p.claim && p.claim !== f && p.claim.seek === p ? 1.8 : 1);
      if (d < bd) { bd = d; best = p; }
    });
    return best;
  }
  /* cursor first: food only when it is on the way (or when the cursor is idle);
     notice it after a beat, curve toward it, speed up near it */
  function steer(f, now, dt) {
    var chase = !!mouse && now - mouse.at <= 4000;
    if (f.sated > 0) { f.sated -= dt; if (chase) return null; return { vx: Math.cos(f.head.a) * 40, vy: Math.sin(f.head.a) * 40, r: 1.6 }; }
    var p = f.seek;
    if (p && (p.gone || p.eaten >= 0 || p.fading || (chase && !onTheWay(f, p)))) { if (p.claim === f) p.claim = null; p = f.seek = null; }
    if (!p) {
      var c = pickFood(f, chase);
      if (!c) { f.waitUntil = 0; return null; }
      if (!f.waitUntil) f.waitUntil = now + (f.ate ? 150 + Math.random() * 400 : 300 + Math.random() * 800);
      if (now < f.waitUntil) return null;
      f.waitUntil = 0; p = f.seek = c; p.claim = f;
    }
    var h = f.head, dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy) || 1;
    /* aim a little to one side, swinging: the approach curves instead of beelining */
    var wob = Math.sin(t * 1.7 + f.ph * 3) * Math.min(22, d * 0.12), ux = dx / d, uy = dy / d;
    dx -= uy * wob; dy += ux * wob; d = Math.hypot(dx, dy) || 1;
    var sp = (90 + 70 * Math.max(0, Math.min(1, 1 - (d - 30) / 200))) * (1 + 0.25 * f.m);
    return { vx: dx / d * sp, vy: dy / d * sp, r: 3.2 };
  }
  /* the water under a hovered element brightens: a soft halo, breathing slightly */
  function drawGlow(dt) {
    glow += ((hoverEl ? 1 : 0) - glow) * (1 - Math.exp(-dt * (hoverEl ? 5 : 2.5)));
    if (glow < 0.01 || !glowEl || !glowEl.isConnected) return;
    var s = section.getBoundingClientRect(), r = glowEl.getBoundingClientRect();
    if (!r.width) return;
    var x = r.left - s.left, y = r.top - s.top, w = r.width, h = r.height, rr = Math.min(glowR, w / 2, h / 2);
    var a = glow * (0.85 + 0.15 * Math.sin(t * 1.8));
    ctx.save();
    ctx.shadowColor = "rgba(194,252,80," + (0.3 * a).toFixed(3) + ")"; ctx.shadowBlur = 26 * dpr;
    ctx.fillStyle = "rgba(194,252,80," + (0.045 * a).toFixed(3) + ")";
    ctx.beginPath();
    ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawPond() {
    if (!food.length && !ripples.length) return;
    ctx.save(); ctx.lineWidth = 1;
    ripples.forEach(function (r) {
      [0, 0.24].forEach(function (lag, i) {
        var q = (r.age - lag) / 1.6;
        if (q <= 0 || q >= 1) return;
        var e = 1 - Math.pow(1 - q, 3);
        ctx.strokeStyle = "rgba(214,240,196," + (0.26 * r.s * Math.pow(1 - q, 2) * (i ? 0.6 : 1)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(r.x, r.y, 3 + (i ? 20 : 30) * r.s * e, 0, 6.283); ctx.stroke();
      });
    });
    food.forEach(function (p) {
      if (p.age < 0) return;
      var q = Math.min(1, p.age / LAND), a = q * q, sc = 1 + (1 - q) * 1.4; /* falls in from above: big, then settles */
      if (p.eaten >= 0) { var e = p.eaten / EAT_MS; a *= 1 - e; sc *= 1 - 0.7 * e; }
      if (p.fading) { var fq = Math.min(1, (p.age - p.life) / FADE); a *= 1 - fq; sc *= 1 - 0.4 * fq; }
      a *= 0.82 + 0.18 * Math.sin(t * 2.1 + p.ph);
      if (a < 0.01) return;
      var r = p.r * sc, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4.5);
      g.addColorStop(0, "rgba(194,252,80," + (0.22 * a).toFixed(3) + ")");
      g.addColorStop(1, "rgba(194,252,80,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 4.5, 0, 6.283); ctx.fill();
      ctx.fillStyle = "rgba(208,255,128," + (0.9 * a).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255," + (0.5 * a).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x - r * 0.3, p.y - r * 0.3, r * 0.35, 0, 6.283); ctx.fill();
    });
    ctx.restore();
  }

  /* canvas ignores the pointer, so hover is hit-tested on the spine */
  function over(f) { /* cursor near the drawn (scaled) body */
    if (!mouse || !inside) return false;
    var h = f.spine[0];
    for (var i = 0; i <= 18; i += 2) {
      var p = f.spine[i], x = h.x + (p.x - h.x) * f.scale, y = h.y + (p.y - h.y) * f.scale;
      if (Math.hypot(mouse.x - x, mouse.y - y) < 22) return true;
    }
    return false;
  }
  var hoverCursor = false;
  function updateCursor() {
    var hit = over(koi) || (mate && over(mate));
    if (!!hit !== hoverCursor) { hoverCursor = !!hit; section.style.cursor = hit ? "pointer" : ""; }
  }

  function width(k) { /* 0 snout .. 1 tail stalk: rounded head, widest behind the pectorals */
    if (k < 0.12) { var u = 1 - k / 0.12; return 17 * Math.sqrt(1 - u * u); }
    if (k < 0.3) return 17 + 3 * Math.sin((k - 0.12) / 0.18 * Math.PI / 2);
    if (k < 0.88) return 4.2 + 15.8 * (0.5 + 0.5 * Math.cos(Math.PI * (k - 0.3) / 0.58));
    return 4.2 - (k - 0.88) / 0.12 * 1.2;
  }
  /* dragon: long serpent. Head as wide as the koi's (17), a neck, then a slow taper */
  function widthD(k) {
    if (k < 0.1) { var u = 1 - k / 0.1; return 17 * Math.sqrt(1 - u * u); }
    if (k < 0.16) return 17 - 5 * Math.sin((k - 0.1) / 0.06 * Math.PI / 2);
    if (k < 0.3) return 12 + 3 * Math.sin((k - 0.16) / 0.14 * Math.PI / 2);
    return 15 - 10.5 * (k - 0.3) / 0.7;
  }
  function wAt(k, m) { return width(k) * (1 - m) + widthD(k) * m; }
  var SEGD = 10.5, MORPH_MS = 1500, BAND = 0.18;
  /* dragon amount at body position k (0 head .. 1 tail) while the light sweeps */
  function mk(f, k) {
    if (f.t0 === null) return f.m;
    var l = (f.s * (1 + BAND) - k) / BAND;
    l = l < 0 ? 0 : l > 1 ? 1 : l;
    return f.from + (f.to - f.from) * l;
  }
  function frontK(f) { return Math.max(0, Math.min(1, f.s * (1 + BAND) - BAND / 2)); }
  function spineAt(f, k) {
    var x = k * (N - 1), i = Math.min(N - 2, Math.floor(x)), u = x - i, a = f.spine[i], b = f.spine[i + 1];
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, i: i };
  }

  /* transformation: eased morph + a writhe, a flash and a spark burst */
  var parts = [], rings = [];
  function spark(f, slow, at) {
    var h = f.spine[0], p = at || f.spine[Math.floor(Math.random() * N)];
    var a = Math.random() * 6.283, v = slow ? 15 + Math.random() * 40 : 40 + Math.random() * 130;
    parts.push({ x: h.x + (p.x - h.x) * f.scale, y: h.y + (p.y - h.y) * f.scale,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.6 + Math.random() * 0.7,
      r: 1.2 + Math.random() * 2.4, c: [f.col.patch, f.col.eye, "rgba(255,255,255,.95)"][parts.length % 3] });
  }
  function transform(f) {
    if (f.t0 !== null) return; /* let a sweep finish before the next one */
    f.dragon = !f.dragon; f.from = f.m; f.to = f.dragon ? 1 : 0; f.t0 = performance.now(); f.s = 0;
    for (var j = 0; j < 16; j++) spark(f, false, f.spine[0]);
    var h = f.spine[0];
    rings.push({ x: h.x, y: h.y, life: 0, col: f.col.patch });
  }
  function morph(f, now) {
    if (f.t0 === null) return;
    var p = Math.min(1, (now - f.t0) / MORPH_MS);
    f.s = 0.5 - 0.5 * Math.cos(Math.PI * p);
    f.m = f.from + (f.to - f.from) * f.s;
    f.burst = Math.sin(Math.PI * p);
    var fp = spineAt(f, frontK(f));
    spark(f, true, fp); spark(f, false, fp);
    if (p >= 1) { f.t0 = null; f.burst = 0; f.m = f.to; f.s = 0; }
  }
  function drawFx(dt) {
    if (!parts.length && !rings.length) return;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    parts = parts.filter(function (p) { return (p.life += dt) < p.max; });
    parts.forEach(function (p) {
      var k = 1 - p.life / p.max;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95;
      ctx.globalAlpha = k; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * k), 0, 6.283); ctx.fill();
    });
    rings = rings.filter(function (r) { return (r.life += dt) < 0.9; });
    rings.forEach(function (r) {
      var q = r.life / 0.9, e = 1 - Math.pow(1 - q, 3);
      ctx.globalAlpha = (1 - q) * 0.8; ctx.strokeStyle = r.col; ctx.lineWidth = 2.5 * (1 - q) + 0.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, 10 + 60 * e, 0, 6.283); ctx.stroke();
    });
    ctx.restore();
  }
  /* the pearl a dragon chases: it rides on the cursor */
  function drawPearl(now) {
    if (koi.m < 0.05 || !mouse || !inside || now - mouse.at > 4000) return;
    var a = Math.min(1, koi.m * 1.4), r = 7 + Math.sin(t * 3) * 0.8, x = mouse.x, y = mouse.y;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    var g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.8);
    g.addColorStop(0, "rgba(255,255,255," + a.toFixed(3) + ")");
    g.addColorStop(0.35, "rgba(214,255,160," + (a * 0.85).toFixed(3) + ")");
    g.addColorStop(1, "rgba(122,204,64,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, 6.283); ctx.fill();
    var oa = t * 2.2;
    ctx.globalAlpha = a; ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.beginPath(); ctx.arc(x + Math.cos(oa) * r * 2, y + Math.sin(oa) * r * 2, 1.4, 0, 6.283); ctx.fill();
    ctx.restore();
  }

  /* head velocity smoothing, heading and the swaying spine — shared by both fish */
  function swim(f, dvx, dvy, dt, resp) {
    var head = f.head, spine = f.spine, k = 1 - Math.exp(-dt * (resp || 2));
    head.vx += (dvx - head.vx) * k; head.vy += (dvy - head.vy) * k;
    head.x += head.vx * dt; head.y += head.vy * dt;
    var speed = Math.hypot(head.vx, head.vy);
    if (speed > 4) {
      var ta = Math.atan2(head.vy, head.vx), da = ta - head.a;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      head.a += da * (1 - Math.exp(-dt * 3));
    }
    var amp0 = 0.5 + Math.min(1, speed / 60) * 0.9;
    var freq = 1.8 + Math.min(1, speed / 90) * 1.6, ts = t + f.ph;
    var p0 = spine[0];
    p0.x = head.x; p0.y = head.y;
    for (var i = 1; i < N; i++) {
      var p = spine[i], q = spine[i - 1], ang = Math.atan2(p.y - q.y, p.x - q.x);
      var mi = mk(f, i / (N - 1)), seg = SEG + (SEGD - SEG) * mi;
      var amp = amp0 * (1 + 1.3 * mi) + f.burst * 0.8;
      var sway = Math.sin(ts * freq - i * (0.38 - 0.1 * mi)) * 0.022 * amp * (i / N + 0.3);
      ang += sway * (i > 1 ? 1 : 0);
      p.x = q.x + Math.cos(ang) * seg; p.y = q.y + Math.sin(ang) * seg;
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; t += dt;
    var head = koi.head, tx, ty, wander = !mouse || now - mouse.at > 4000;
    if (wander) { tx = W * (0.5 + 0.32 * Math.sin(t * 0.21)); ty = H * (0.5 + 0.3 * Math.sin(t * 0.17 + 1.3)); }
    else { tx = mouse.x; ty = mouse.y; }
    var dx = tx - head.x, dy = ty - head.y, dist = Math.hypot(dx, dy) || 1;
    var maxSp = (wander ? 50 : 130) * (1 + 0.3 * koi.m), sp = maxSp * Math.min(1, Math.max(0, (dist - 50) / 260));
    if (!wander && dist < 50) sp = 10;
    morph(koi, now); if (mate) morph(mate, now);
    var fk = steer(koi, now, dt), fm = mate && steer(mate, now, dt);
    if (fk) swim(koi, fk.vx, fk.vy, dt, fk.r);
    else swim(koi, dx / dist * sp, dy / dist * sp, dt);
    if (fm) swim(mate, fm.vx, fm.vy, dt, fm.r);
    else if (mate) {
      /* companion: a point beside and a little behind the green koi, drifting slowly */
      var a = head.a, side = 46 + 14 * Math.sin(t * 0.4), back = 34 + 12 * Math.sin(t * 0.27 + 1);
      var mtx = head.x - Math.cos(a) * back + Math.cos(a + Math.PI / 2) * side;
      var mty = head.y - Math.sin(a) * back + Math.sin(a + Math.PI / 2) * side;
      var mdx = mtx - mate.head.x, mdy = mty - mate.head.y;
      var mvx = head.vx + mdx * 1.2, mvy = head.vy + mdy * 1.2, mv = Math.hypot(mvx, mvy), cap = 190;
      if (mv > cap) { mvx *= cap / mv; mvy *= cap / mv; }
      swim(mate, mvx, mvy, dt);
    }
    updateFood(dt);
    draw(dt);
    drawPond();
    drawFx(dt);
    drawPearl(now);
    occlude();
    stain(dt);
    light(dt);
    updateCursor();
  }
  /* opts.behind: a selector. The fish swims behind every match: its box (with its
     rounded corners) is erased from the koi canvas each frame, so a page-wide layer
     sitting over the content still reads as water under those elements. */
  /* opts.behindBox "::before": erase only the element's ::before box (insets read in
     px), e.g. a mockup's browser window without the screenshot's shadow margin.
     Rescanned every frame then, since which element matches can change on click. */
  var behindSel = opts && opts.behind, behindBefore = opts && opts.behindBox === "::before", behindEls = [], behindScan = 0;
  function occlude() {
    if (!behindSel) return;
    if (behindBefore || (behindScan -= 0.016) <= 0) { behindEls = Array.prototype.slice.call(document.querySelectorAll(behindSel)); behindScan = 1; }
    var s = section.getBoundingClientRect();
    ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "#000";
    behindEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.width || r.bottom < s.top || r.top > s.bottom || r.right < s.left || r.left > s.right) return;
      var x = r.left - s.left, y = r.top - s.top, w = r.width, h = r.height;
      var rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      if (behindBefore) {
        var b = getComputedStyle(el, "::before"), k = el.offsetWidth ? r.width / el.offsetWidth : 1;
        var l = (parseFloat(b.left) || 0) * k, rt = (parseFloat(b.right) || 0) * k;
        var tp = (parseFloat(b.top) || 0) * k, bt = (parseFloat(b.bottom) || 0) * k;
        x += l; y += tp; w -= l + rt; h -= tp + bt;
        if (w <= 0 || h <= 0) return;
      }
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, rad);
      else ctx.rect(x, y, w, h);
      ctx.fill();
    });
    ctx.restore();
  }
  /* opts.light: a selector. Each match gets --lit (0..1): it brightens quickly while a
     fish swims over it and dims back slowly after it leaves, like a lantern under
     the water. <html> gets .koi-live so the page only dims them when koi are here. */
  var lightSel = opts && opts.light, lights = [], lightScan = 0;
  if (lightSel) document.documentElement.classList.add("koi-live");
  function light(dt) {
    if (!lightSel) return;
    if ((lightScan -= dt) <= 0) { lights = Array.prototype.slice.call(document.querySelectorAll(lightSel)); lightScan = 1; }
    /* light spreads from the fish: full within FULL px of the card's box, fading to
       nothing at REACH px, so a koi swimming past at the card's height (in the
       gutter beside it) still lights it, more as it gets closer */
    var s = section.getBoundingClientRect(), fish = mate ? [koi, mate] : [koi], FULL = 40, REACH = 260;
    lights.forEach(function (el) {
      var r = el.getBoundingClientRect(), on = 0;
      if (r.width && r.bottom > s.top - REACH && r.top < s.bottom + REACH) {
        var x0 = r.left - s.left, y0 = r.top - s.top, x1 = r.right - s.left, y1 = r.bottom - s.top, d = 1e9;
        fish.forEach(function (f) {
          for (var i = 0; i < N; i += 3) {
            var p = f.spine[i];
            d = Math.min(d, Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(y0 - p.y, 0, p.y - y1)));
          }
        });
        on = Math.max(0, Math.min(1, 1 - (d - FULL) / (REACH - FULL)));
        on = on * on * (3 - 2 * on);
      }
      var cur = el._lit || 0, nxt = cur + (on - cur) * (1 - Math.exp(-dt * (on > cur ? 4 : 0.45)));
      if (Math.abs(nxt - on) < 0.002) nxt = on;
      if (nxt !== cur) { el._lit = nxt; el.style.setProperty("--lit", nxt.toFixed(3)); }
    });
  }
  /* headline paint: fade what's there, then stamp the fish again while it's under the text */
  function stain(dt) {
    if (!sc) return;
    var s = section.getBoundingClientRect(), r = stainEl.getBoundingClientRect();
    var x = r.left - s.left, y = r.top - s.top, w = r.width, h = r.height, pad = 45;
    var fish = mate ? [mate, koi] : [koi];
    var hit = fish.some(function (f) {
      for (var i = 0; i < N; i += 3) {
        var p = f.spine[i];
        if (p.x > x - pad && p.x < x + w + pad && p.y > y - pad && p.y < y + h + pad) return true;
      }
      return false;
    });
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!hit) {
      stainIdle += dt;
      /* 8-bit alpha never quite reaches 0 with destination-out, so wipe once it's faded */
      if (stainIdle > STAIN_FADE * 5) { if (stainIdle - dt <= STAIN_FADE * 5) sctx.clearRect(0, 0, W, H); return; }
    } else stainIdle = 0;
    sctx.globalCompositeOperation = "destination-out";
    sctx.fillStyle = "rgba(0,0,0," + (1 - Math.exp(-dt / STAIN_FADE)).toFixed(3) + ")";
    sctx.fillRect(0, 0, W, H);
    sctx.globalCompositeOperation = "source-over";
    if (!hit) return;
    sctx.save();
    sctx.beginPath(); sctx.rect(x, y, w, h); sctx.clip();
    fish.forEach(function (f) { place(sctx, f, false); });
    sctx.restore();
  }
  function normals(f) {
    var out = [], spine = f.spine;
    for (var i = 0; i < N; i++) {
      var a = spine[Math.max(0, i - 1)], b = spine[Math.min(N - 1, i + 1)];
      var tail = Math.atan2(b.y - a.y, b.x - a.x); /* direction toward the tail */
      out.push({ nx: Math.cos(tail + Math.PI / 2), ny: Math.sin(tail + Math.PI / 2), ang: tail });
    }
    return out;
  }
  /* rounded, fan-shaped fin: base at origin, pointing along +x */
  function finShape(c, x, y, ang, len, wid, rays) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(0, -wid * 0.16);
    c.bezierCurveTo(len * 0.3, -wid * 0.72, len * 0.92, -wid * 0.62, len, -wid * 0.05);
    c.bezierCurveTo(len * 0.96, wid * 0.5, len * 0.4, wid * 0.62, 0, wid * 0.16);
    c.closePath(); c.fill();
    if (rays) {
      c.strokeStyle = rays; c.lineWidth = 0.9;
      for (var r = -2; r <= 2; r++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.9, r * wid * 0.2); c.stroke(); }
    }
    c.restore();
  }
  /* forked caudal fin with two flowing lobes */
  function tailShape(c, x, y, ang, rays, k) {
    k = k === undefined ? 1 : k;
    var tl = 50 * k, tw = 25 * k, s1 = Math.sin(ft * 2 - 1) * 6 * k, s2 = Math.sin(ft * 2 - 1.7) * 5 * k;
    c.save(); c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(0, -3.5);
    c.bezierCurveTo(tl * 0.35, -tw * 0.35, tl * 0.7, -tw * 0.78 + s1, tl, -tw + s1 * 1.4);
    c.bezierCurveTo(tl * 0.86, -tw * 0.45 + s1, tl * 0.72, -tw * 0.12 + s2, tl * 0.62, s2);
    c.bezierCurveTo(tl * 0.72, tw * 0.12 + s2, tl * 0.86, tw * 0.45 + s1, tl, tw + s1 * 1.4);
    c.bezierCurveTo(tl * 0.7, tw * 0.78 + s1, tl * 0.35, tw * 0.35, 0, 3.5);
    c.closePath(); c.fill();
    if (rays) {
      c.strokeStyle = rays; c.lineWidth = 0.9;
      for (var r = -3; r <= 3; r++) { if (!r) continue; c.beginPath(); c.moveTo(2, 0); c.lineTo(tl * 0.92, r / 3 * tw * 0.9 + (Math.abs(r) / 3) * s1); c.stroke(); }
    }
    c.restore();
  }
  function bodyPath(c, spine, nm, f, fish) {
    var i, w, k;
    c.beginPath();
    for (i = 0; i < N; i++) { k = i / (N - 1); w = wAt(k, mk(fish, k)) * f; i ? c.lineTo(spine[i].x + nm[i].nx * w, spine[i].y + nm[i].ny * w) : c.moveTo(spine[i].x + nm[i].nx * w, spine[i].y + nm[i].ny * w); }
    for (i = N - 1; i >= 0; i--) { k = i / (N - 1); w = wAt(k, mk(fish, k)) * f; c.lineTo(spine[i].x - nm[i].nx * w, spine[i].y - nm[i].ny * w); }
    c.closePath();
  }
  /* irregular patches built from overlapping blobs: spine index, lateral (-1..1), radius */
  var PATCH = [
    [1, 0, 10], [2, 0.25, 11], [3, -0.15, 10],
    [6, 0.4, 11], [7, 0.55, 9], [8, 0.2, 10], [7, -0.55, 6],
    [11, -0.4, 11], [12, -0.05, 10], [13, -0.5, 8], [12, 0.65, 5],
    [16, 0.3, 8], [17, 0.1, 7.5], [18, 0.4, 6],
    [21, -0.25, 5.5], [22, 0, 4.5]
  ];
  /* flame-like leaf: mane tufts and the dragon's tail plume */
  function leaf(c, x, y, ang, len, wid, curl) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(0, -wid * 0.5);
    c.bezierCurveTo(len * 0.4, -wid, len * 0.8, -wid * 0.4 + curl, len, curl);
    c.bezierCurveTo(len * 0.7, wid * 0.3 + curl * 0.5, len * 0.35, wid * 0.8, 0, wid * 0.5);
    c.closePath(); c.fill(); c.restore();
  }
  /* four clawed legs paddling in a walk cycle */
  function legs(c, fish, nm, shadow) {
    var COL = fish.col;
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    [7, 17].forEach(function (ii, li) {
      var m = mk(fish, ii / (N - 1));
      if (m < 0.02) return;
      [1, -1].forEach(function (sd) {
        var sp = fish.spine[ii], n = nm[ii], w = wAt(ii / (N - 1), m) * 0.8;
        var bx = sp.x + n.nx * w * sd, by = sp.y + n.ny * w * sd;
        var step = Math.sin(ft * 3.2 + li * Math.PI + (sd > 0 ? 0 : Math.PI)) * 0.35;
        var a1 = n.ang + sd * 1.25 - sd * step, a2 = a1 - sd * 1.3;
        var kx = bx + Math.cos(a1) * 18 * m, ky = by + Math.sin(a1) * 18 * m;
        var fx = kx + Math.cos(a2) * 13 * m, fy = ky + Math.sin(a2) * 13 * m;
        c.strokeStyle = shadow ? "#000" : COL.body0; c.lineWidth = 6.5 * m;
        c.beginPath(); c.moveTo(bx, by); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke();
        if (shadow) return;
        c.strokeStyle = COL.fin; c.lineWidth = 2.2 * m; c.stroke();
        c.strokeStyle = COL.eye; c.lineWidth = 1.5;
        [-0.55, 0, 0.55].forEach(function (o) {
          c.beginPath(); c.moveTo(fx, fy);
          c.lineTo(fx + Math.cos(a2 + o) * 6.5 * m, fy + Math.sin(a2 + o) * 6.5 * m); c.stroke();
        });
      });
    });
    c.restore();
  }
  function drawFish(c, fish, shadow) {
    var spine = fish.spine, COL = fish.col;
    ft = t + fish.ph;
    function mi(i) { return mk(fish, i / (N - 1)); }
    var m = fish.m;
    var nm = normals(fish), i, j, flap = Math.sin(ft * 1.4) * 0.18, rays = !shadow && COL.ray;
    var ip = 5, iv = 14, pn = nm[ip], vn = nm[iv], pw = wAt(ip / (N - 1), mi(ip)) * 0.8, vw = wAt(iv / (N - 1), mi(iv)) * 0.8;
    var kp = 1 - mi(ip), kv = 1 - mi(iv), kt = 1 - mi(N - 1);
    var tailAng = nm[N - 1].ang + Math.sin(ft * 2 - 0.6) * 0.18;
    c.fillStyle = shadow ? "#000" : COL.fin;
    /* koi fins (each shrinks away as the light reaches it) sit under the body */
    if (kp > 0.02) {
      finShape(c, spine[ip].x + pn.nx * pw, spine[ip].y + pn.ny * pw, pn.ang + 1.1 + flap, 30 * kp, 28 * kp, rays);
      finShape(c, spine[ip].x - pn.nx * pw, spine[ip].y - pn.ny * pw, pn.ang - 1.1 - flap, 30 * kp, 28 * kp, rays);
    }
    if (kv > 0.02) {
      finShape(c, spine[iv].x + vn.nx * vw, spine[iv].y + vn.ny * vw, vn.ang + 0.8 - flap, 15 * kv, 12 * kv, rays);
      finShape(c, spine[iv].x - vn.nx * vw, spine[iv].y - vn.ny * vw, vn.ang - 0.8 + flap, 15 * kv, 12 * kv, rays);
    }
    if (kt > 0.02) tailShape(c, spine[N - 1].x, spine[N - 1].y, tailAng, rays, kt);
    /* dragon underlayers grow in where the light has passed: tail plume, mane, legs */
    var mt = 1 - kt;
    if (mt > 0.02) {
      var tl = spine[N - 1];
      for (j = 0; j < 5; j++) {
        var o = j / 4 - 0.5;
        leaf(c, tl.x, tl.y, tailAng + o * 1.3 + Math.sin(ft * 2.2 + j) * 0.1, 48 * mt * (1 - Math.abs(o) * 0.6), 13 * mt, Math.sin(ft * 2.4 + j) * 7 * mt);
      }
    }
    for (j = 0; j < 3; j++) {
      var mm = mi(3 + j);
      if (mm < 0.02) continue;
      [1, -1].forEach(function (sd) {
        var ii = 3 + j, n = nm[ii], w = wAt(ii / (N - 1), mm) * 0.8;
        leaf(c, spine[ii].x + n.nx * w * sd, spine[ii].y + n.ny * w * sd,
          n.ang + sd * (0.75 + 0.2 * j) + Math.sin(ft * 3 + j) * 0.12 * sd, (25 - j * 4) * mm, 9 * mm, Math.sin(ft * 2 + j) * 3 * mm * sd);
      });
    }
    legs(c, fish, nm, shadow);
    if (shadow) { bodyPath(c, spine, nm, 1, fish); c.fillStyle = "#000"; c.fill(); return; }
    /* body */
    var g = c.createLinearGradient(spine[0].x, spine[0].y, spine[N - 1].x, spine[N - 1].y);
    g.addColorStop(0, COL.body0); g.addColorStop(1, COL.body1);
    c.save();
    bodyPath(c, spine, nm, 1, fish); c.fillStyle = g; c.fill(); c.clip();
    c.fillStyle = COL.patch;
    PATCH.forEach(function (p) {
      var pm = mi(p[0]), pr = 1 - 0.15 * pm;
      var sp = spine[p[0]], n = nm[p[0]], off = p[1] * fish.flip * wAt(p[0] / (N - 1), pm);
      c.beginPath(); c.ellipse(sp.x + n.nx * off, sp.y + n.ny * off, p[2] * 1.25 * pr, p[2] * pr, n.ang, 0, 6.283); c.fill();
    });
    /* volume: dark rim on the flanks, soft light along the back */
    bodyPath(c, spine, nm, 1, fish); c.strokeStyle = COL.rim; c.lineWidth = 7; c.stroke();
    bodyPath(c, spine, nm, 0.4, fish); c.fillStyle = "rgba(255,255,255,.07)"; c.fill();
    /* the transforming light: a bright band across the body at the sweep front */
    if (fish.t0 !== null) {
      var fk = frontK(fish), fp = spineAt(fish, fk), fn = nm[fp.i], env = Math.min(1, fish.burst * 2.2);
      var fw = wAt(fk, mk(fish, fk)) + 6;
      c.globalCompositeOperation = "lighter";
      var lg = c.createLinearGradient(fp.x - Math.cos(fn.ang) * 16, fp.y - Math.sin(fn.ang) * 16, fp.x + Math.cos(fn.ang) * 16, fp.y + Math.sin(fn.ang) * 16);
      lg.addColorStop(0, "rgba(230,255,190,0)");
      lg.addColorStop(0.5, "rgba(240,255,210," + (0.95 * env).toFixed(3) + ")");
      lg.addColorStop(1, "rgba(230,255,190,0)");
      c.fillStyle = lg;
      c.beginPath();
      c.moveTo(fp.x + fn.nx * fw - Math.cos(fn.ang) * 16, fp.y + fn.ny * fw - Math.sin(fn.ang) * 16);
      c.lineTo(fp.x + fn.nx * fw + Math.cos(fn.ang) * 16, fp.y + fn.ny * fw + Math.sin(fn.ang) * 16);
      c.lineTo(fp.x - fn.nx * fw + Math.cos(fn.ang) * 16, fp.y - fn.ny * fw + Math.sin(fn.ang) * 16);
      c.lineTo(fp.x - fn.nx * fw - Math.cos(fn.ang) * 16, fp.y - fn.ny * fw - Math.sin(fn.ang) * 16);
      c.closePath(); c.fill();
      c.globalCompositeOperation = "source-over";
    }
    c.restore();
    /* halo around the light band, spilling past the body */
    if (fish.t0 !== null) {
      var hk = frontK(fish), hp = spineAt(fish, hk), henv = Math.min(1, fish.burst * 2.2);
      c.save(); c.globalCompositeOperation = "lighter";
      var hg = c.createRadialGradient(hp.x, hp.y, 0, hp.x, hp.y, 42);
      hg.addColorStop(0, "rgba(220,255,170," + (0.55 * henv).toFixed(3) + ")");
      hg.addColorStop(1, "rgba(122,204,64,0)");
      c.fillStyle = hg; c.beginPath(); c.arc(hp.x, hp.y, 42, 0, 6.283); c.fill();
      c.restore();
    }
    /* dorsal fin seen from above: a thin ridge down the back */
    c.beginPath(); c.moveTo(spine[8].x, spine[8].y);
    for (i = 9; i <= 18; i++) c.lineTo(spine[i].x, spine[i].y);
    c.lineCap = "round"; c.strokeStyle = COL.dorsal; c.lineWidth = 3; c.stroke();
    c.strokeStyle = COL.dorsalHi; c.lineWidth = 1; c.stroke();
    {
      /* dorsal spines: a row of lime chevrons down the back */
      c.fillStyle = COL.patch;
      for (i = 5; i <= 24; i += 2) {
        var sz = mi(i) * (1 - i / 34);
        if (sz < 0.02) continue;
        var ds = spine[i], dn = nm[i], L = 11 * sz, B = 4.5 * sz;
        c.beginPath();
        c.moveTo(ds.x + dn.nx * B, ds.y + dn.ny * B);
        c.lineTo(ds.x + Math.cos(dn.ang) * L, ds.y + Math.sin(dn.ang) * L);
        c.lineTo(ds.x - dn.nx * B, ds.y - dn.ny * B);
        c.closePath(); c.fill();
      }
      /* antlers sweeping back from behind the eyes, each with one tine */
      var m2 = mi(2), hs = spine[2], hn2 = nm[2], hw = wAt(2 / (N - 1), m2) * 0.55;
      c.strokeStyle = COL.eye; c.lineCap = "round";
      if (m2 > 0.02) [1, -1].forEach(function (sd) {
        var bx = hs.x + hn2.nx * hw * sd, by = hs.y + hn2.ny * hw * sd, da = hn2.ang + sd * 0.4, len = 30 * m2;
        var ex = bx + Math.cos(da) * len, ey = by + Math.sin(da) * len;
        var cx = bx + Math.cos(da + sd * 0.5) * len * 0.6, cy = by + Math.sin(da + sd * 0.5) * len * 0.6;
        c.lineWidth = 3.4;
        c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(cx, cy, ex, ey); c.stroke();
        var mx2 = (bx + 2 * cx + ex) / 4, my2 = (by + 2 * cy + ey) / 4;
        c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(mx2, my2); c.lineTo(mx2 + Math.cos(da + sd * 0.95) * 10 * m2, my2 + Math.sin(da + sd * 0.95) * 10 * m2); c.stroke();
      });
    }
    /* barbels */
    var h0 = spine[0], hn = nm[1], fwd = hn.ang + Math.PI, fx = Math.cos(fwd), fy = Math.sin(fwd);
    var m0 = mi(0), k0 = 1 - m0;
    c.strokeStyle = COL.barbel; c.lineWidth = 1.2;
    if (k0 > 0.02) {
      c.save(); c.globalAlpha = k0;
      [1, -1].forEach(function (sd) {
        var bx = h0.x + hn.nx * 4 * sd - fx, by = h0.y + hn.ny * 4 * sd - fy, wig = Math.sin(ft * 2.5 + sd) * 1.5;
        c.beginPath(); c.moveTo(bx, by);
        c.quadraticCurveTo(bx + fx * 5 + hn.nx * 4 * sd, by + fy * 5 + hn.ny * 4 * sd, bx + fx * 8 + hn.nx * (7 + wig) * sd, by + fy * 8 + hn.ny * (7 + wig) * sd);
        c.stroke();
      });
      c.restore();
    }
    /* dragon whiskers: long, flowing back past the head */
    if (m0 > 0.02) {
      c.lineWidth = 1.8; c.lineCap = "round";
      [1, -1].forEach(function (sd) {
        var bx = h0.x + hn.nx * 5 * sd + fx * 3, by = h0.y + hn.ny * 5 * sd + fy * 3;
        var w1 = Math.sin(ft * 2.6 + sd) * 8, w2 = Math.sin(ft * 2.6 + sd - 1.4) * 11;
        c.beginPath(); c.moveTo(bx, by);
        c.bezierCurveTo(bx + fx * 11 * m0 + hn.nx * 17 * m0 * sd, by + fy * 11 * m0 + hn.ny * 17 * m0 * sd,
          bx - fx * 20 * m0 + hn.nx * (31 * m0 + w1) * sd, by - fy * 20 * m0 + hn.ny * (31 * m0 + w1) * sd,
          bx - fx * 56 * m0 + hn.nx * (20 * m0 + w2) * sd, by - fy * 56 * m0 + hn.ny * (20 * m0 + w2) * sd);
        c.stroke();
      });
    }
    /* eyes on the sides of the head */
    var e = spine[2], ew = wAt(2 / (N - 1), mi(2)) * 0.78;
    [1, -1].forEach(function (sd) {
      c.beginPath(); c.arc(e.x + nm[2].nx * ew * sd, e.y + nm[2].ny * ew * sd, 2.6, 0, 6.283);
      c.fillStyle = COL.eye; c.fill();
      c.beginPath(); c.arc(e.x + nm[2].nx * ew * sd, e.y + nm[2].ny * ew * sd, 1.6, 0, 6.283);
      c.fillStyle = COL.pupil; c.fill();
    });
  }
  /* draws one fish scaled around its head, optionally nudged (shadow offset) */
  function place(c, fish, shadow) {
    var h = fish.spine[0];
    c.save();
    c.translate(h.x, h.y); c.scale(fish.scale, fish.scale);
    c.translate(-h.x + (shadow ? SHADOW.x : 0), -h.y + (shadow ? SHADOW.y : 0));
    drawFish(c, fish, shadow); c.restore();
  }
  function draw(dt) {
    var fish = mate ? [mate, koi] : [koi];
    ctx.clearRect(0, 0, W, H);
    drawGlow(dt);
    /* drop shadow: opaque silhouettes offscreen, blurred and faded onto the floor */
    octx.setTransform(dpr, 0, 0, dpr, 0, 0); octx.clearRect(0, 0, W, H);
    fish.forEach(function (f) { place(octx, f, true); });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.38; ctx.filter = "blur(" + Math.round(4 * dpr) + "px)";
    ctx.drawImage(off, 0, 0); ctx.restore();
    fish.forEach(function (f) { place(ctx, f, false); });
  }
  requestAnimationFrame(frame);
}
