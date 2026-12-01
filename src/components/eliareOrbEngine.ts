// @ts-nocheck
/* eslint-disable */
/*
 * Eliare orb engine: the interactive wireframe orb, ported to run inside a small host element
 * on the dark portfolio theme. Differences from the standalone version:
 *  - no studio backdrop canvases, light-on-dark colours (lilac / violet / cyan)
 *  - smaller mesh counts (the orb is ~200px wide here)
 *  - starts/stops on demand (only animates while visible)
 *  - pointer is fed in from outside, and accounts for the CSS scale of the parent
 *  - click/tap on the orb sends a charge pulse through the mesh
 */
export function createEliareOrb(cv, host) {
  var reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ids = ["smoke", "far", "mid", "main", "beadblur", "bead", "bloom", "glow"], X = {};
  ids.forEach(function (k) { X[k] = cv[k].getContext("2d"); });
  var L = 200, DPR = 1, S = 74, CX = 100, CY = 100;
  var T = 0, last = 0, running = false, raf = 0, pulseV = 0;

  function fit(size) {
    L = size; DPR = Math.min(window.devicePixelRatio || 1, 2);
    ids.forEach(function (k) { cv[k].width = cv[k].height = Math.round(L * DPR); X[k].setTransform(DPR, 0, 0, DPR, 0, 0); });
    S = L * 0.37; CX = CY = L / 2;
    cv.far.style.filter = "blur(" + Math.max(0.5, L * 0.0034).toFixed(2) + "px)";
    cv.main.style.filter = "blur(" + Math.max(0.3, L * 0.0013).toFixed(2) + "px)";
    cv.mid.style.filter = "blur(" + Math.max(0.4, L * 0.0016).toFixed(2) + "px)";
    cv.smoke.style.filter = "blur(" + Math.max(1.5, L * 0.011).toFixed(1) + "px)";
    cv.beadblur.style.filter = "blur(" + Math.max(0.8, L * 0.004).toFixed(2) + "px)";
    cv.bloom.style.filter = "blur(" + Math.max(2.5, L * 0.0167).toFixed(1) + "px)";
  }

  /* ---------- deterministic random ---------- */
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = rng(20261012);

  /* ---------- geometry ---------- */
  function knn(P, k, maxD, from) {
    var n = P.length, seen = {}, E = [], Ln = [], i, j, d, l, ii, m = from ? from.length : n;
    for (ii = 0; ii < m; ii++) {
      i = from ? from[ii] : ii; l = [];
      for (j = 0; j < n; j++) { if (i === j) continue; var dx = P[i].x - P[j].x, dy = P[i].y - P[j].y, dz = P[i].z - P[j].z; d = dx * dx + dy * dy + dz * dz; if (d < maxD * maxD) l.push([d, j]); }
      l.sort(function (a, b) { return a[0] - b[0]; });
      for (j = 0; j < Math.min(k, l.length); j++) { var a = Math.min(i, l[j][1]), b = Math.max(i, l[j][1]), key = a * 10000 + b; if (!seen[key]) { seen[key] = 1; E.push(a, b); Ln.push(Math.sqrt(l[j][0])); } }
    }
    E.lens = Ln; return E;
  }

  /* outer shell: dense barrel wall plus sparse front/back caps */
  var shell = [], tries = 0, WH = 0.17, PH = [R() * 6.28, R() * 6.28, R() * 6.28], i, dx, dy, dz;
  function rimR(th) { return 1 + 0.085 * (Math.sin(5 * th + PH[0]) + 0.5 * Math.sin(3 * th + PH[1]) + 0.4 * Math.sin(8 * th + PH[2]) + 0.3 * Math.sin(13 * th + PH[0] * 2)) / 1.6; }
  while (shell.length < 560 && tries < 30000) {
    tries++;
    var th = R() * 6.2832, zz = (R() * 2 - 1) * WH, rd = rimR(th) * (1 - 0.2 * (zz / WH) * (zz / WH)) + (R() - .5) * 0.08, ok = true,
      nx = Math.cos(th) * rd, ny = Math.sin(th) * rd, nz = zz + (R() - .5) * 0.07;
    for (i = 0; i < shell.length; i++) { dx = shell[i].x - nx; dy = shell[i].y - ny; dz = shell[i].z - nz; if (dx * dx + dy * dy + dz * dz < 0.045 * 0.045) { ok = false; break; } }
    if (ok) shell.push({ x: nx, y: ny, z: nz, hot: R() < 0.05, h: 0, wall: true });
  }
  var nWall = shell.length;
  tries = 0; var nFace = 0;
  while (nFace < 210 && tries < 20000) {
    tries++;
    var th2 = R() * 6.2832, rr0 = 0.2 + Math.sqrt(R()) * 0.62, side = R() < 0.5 ? 1 : -1, nx2 = Math.cos(th2) * rr0 * rimR(th2), ny2 = Math.sin(th2) * rr0 * rimR(th2), nz2 = side * (WH * 0.55 + R() * 0.5 * WH), ok2 = true;
    for (i = nWall; i < shell.length; i++) { dx = shell[i].x - nx2; dy = shell[i].y - ny2; dz = shell[i].z - nz2; if (dx * dx + dy * dy + dz * dz < 0.14 * 0.14) { ok2 = false; break; } }
    if (ok2) { shell.push({ x: nx2, y: ny2, z: nz2, hot: false, h: 0, wall: false }); nFace++; }
  }
  shell.forEach(function (n) { n.rays = [R() * 6.28, R() * 6.28, R() * 6.28]; n.rl = [0.08 + R() * 0.2, 0.06 + R() * 0.18, 0.05 + R() * 0.15]; });
  shell.forEach(function (n) {
    var th = Math.atan2(n.y, n.x), rim = rimR(th), RC = 0.84 * rim;
    n.ox = n.x; n.oy = n.y; n.oz = n.z; n.ph = [R() * 6.28, R() * 6.28, R() * 6.28]; n.fr = [0.7 + R() * 1.1, 0.7 + R() * 1.1, 0.7 + R() * 1.1];
    if (n.wall) { var phi = (n.z / WH) * 1.0, cp = Math.cos(phi); n.cx = Math.cos(th) * cp * RC; n.cy = Math.sin(th) * cp * RC; n.cz = Math.sin(phi) * RC * 0.92; }
    else { var u = Math.min(1, Math.hypot(n.x, n.y) / rim / 0.86), lat = 1.0 + (1 - u) * (1.5708 - 1.0), cl2 = Math.cos(lat); n.cx = Math.cos(th) * cl2 * RC; n.cy = Math.sin(th) * cl2 * RC; n.cz = (n.z > 0 ? 1 : -1) * Math.sin(lat) * RC * 0.92; }
  });
  var wallIdx = [], faceIdx = []; for (i = 0; i < shell.length; i++) (shell[i].wall ? wallIdx : faceIdx).push(i);
  var eW = knn(shell, 5, 0.14, wallIdx), eF = knn(shell, 4, 0.45, faceIdx);
  var shellE = eW.concat(eF); shellE.lens = eW.lens.concat(eF.lens);

  /* inner ring + halo: tori around a hollow centre */
  function torus(n, Rm, rm, jit, seed) {
    var o = [], rr = rng(seed);
    for (var i = 0; i < n; i++) {
      var a = rr() * 6.2832, b = rr() * 6.2832, rad = Rm + rm * Math.cos(b) + (rr() - .5) * jit;
      o.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad * 0.92, z: rm * Math.sin(b) * 1.2 + (rr() - .5) * jit, h: 0, a: a });
    }
    return o;
  }
  var ring = torus(240, 0.25, 0.1, 0.08, 5), ringE = knn(ring, 4, 0.15);
  var halo = torus(650, 0.30, 0.16, 0.32, 9), haloE = knn(halo, 4, 0.18);
  (function () {
    var added = 0, tr = 0;
    while (added < 110 && tr < 4000) {
      tr++; var ia = R() * halo.length | 0, ib = R() * halo.length | 0, ddx = halo[ia].x - halo[ib].x, ddy = halo[ia].y - halo[ib].y, ddz = halo[ia].z - halo[ib].z, dl = Math.sqrt(ddx * ddx + ddy * ddy + ddz * ddz);
      if (dl > 0.15 && dl < 0.42) { haloE.push(Math.min(ia, ib), Math.max(ia, ib)); haloE.lens.push(dl); added++; }
    }
  })();

  /* beads orbit the inner ring; dots sit on shell nodes. Palette follows the site: magenta, violet, sky, cyan, pale lilac. */
  var PAL = [[189, 47, 255], [139, 92, 246], [56, 189, 248], [0, 210, 255], [236, 214, 255]];
  var beads = [], b;
  for (b = 0; b < 70; b++) {
    var ang = (R() < 0.7 ? 0.2 + R() * 2.7 : R() * 6.28), rr2 = 0.19 + R() * 0.14;
    beads.push({ a: ang, rr: rr2, z: (R() - .5) * 0.25, w: R(), sp: (R() - .5) * 0.12, c: PAL[R() * PAL.length | 0], s: 0.9 + R() * 1.7, blur: R() < 0.35 });
  }
  var dots = [];
  shell.forEach(function (n, idx) {
    var th = Math.atan2(n.y, n.x), cl2 = 0.5 + 0.5 * Math.sin(th * 2 + 1.7), thr = n.wall ? 0.1 + 0.5 * cl2 * cl2 : 0.62;
    if (R() < thr) { var q = R(); dots.push({ i: idx, c: (q < 0.38 ? PAL[0] : q < 0.62 ? PAL[1] : q < 0.82 ? PAL[2] : PAL[3]), s: 0.9 + R() * 1.5, w: R() }); }
  });

  /* ---------- smoke: soft violet puffs swirling around the inner ring ---------- */
  var sprite = document.createElement("canvas"); sprite.width = sprite.height = 96;
  (function () {
    var c = sprite.getContext("2d"), g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, "rgba(120,50,220,1)"); g.addColorStop(.45, "rgba(120,50,220,.55)"); g.addColorStop(1, "rgba(120,50,220,0)"); c.fillStyle = g; c.fillRect(0, 0, 96, 96);
  })();
  var puffs = [], pi;
  for (pi = 0; pi < 120; pi++) { var rq = R(); puffs.push({ a: R() * 6.2832, r: 0.2 + 0.3 * rq * rq, z: (R() - .5) * 0.3, s: 0.05 + R() * 0.1, al: 0.03 + R() * 0.07, ph: R() * 6.28 }); }

  /* ---------- heat: moving hot spots ---------- */
  var HA = [[0, .05, .62, .30, 1], [2, .50, .52, .34, 1], [4, .62, .15, .22, .7], [6, .12, .30, .18, 1], [9, .05, .34, .16, .9], [11, -.55, .32, .26, .8], [13, .05, .62, .30, 1]];
  var HB = [[0, -.2, -.65, .28, .9], [3, -.2, -.6, .2, .5], [5, .3, -.5, .2, .3], [8, -.6, .1, .2, .3], [10.5, -.5, -.4, .26, .6], [13, -.2, -.65, .28, .9]];
  var LOOP = 13;
  function ss(x) { return x * x * (3 - 2 * x); }
  function key(K, t) {
    t = t % LOOP;
    for (var i = 0; i < K.length - 1; i++) {
      if (t >= K[i][0] && t < K[i + 1][0]) {
        var f = ss((t - K[i][0]) / (K[i + 1][0] - K[i][0])), a = K[i], b = K[i + 1];
        return { x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f, s: a[3] + (b[3] - a[3]) * f, a: a[4] + (b[4] - a[4]) * f };
      }
    }
    var l = K[K.length - 1]; return { x: l[1], y: l[2], s: l[3], a: l[4] };
  }
  var heat = [];
  function heatAt(nx, ny) { var h = 0, sh = 0.5; for (var i = 0; i < heat.length; i++) { var s = heat[i], dx = nx - s.x, dy = ny - s.y, ss2 = s.s * sh; h += s.a * Math.exp(-(dx * dx + dy * dy) / (2 * ss2 * ss2)); } return h > 1 ? 1 : h; }

  /* ---------- pointer: orb tilts toward the cursor, lights up near it, mesh is nudged away ---------- */
  var ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0, cx: 0, cy: 0 };
  function toOrbSpace(clientX, clientY) {
    var r = host.getBoundingClientRect();
    if (!r.width) return null;
    var unit = S * r.width / L; // accounts for the CSS scale applied to the section
    return { x: (clientX - (r.left + r.width / 2)) / unit, y: (clientY - (r.top + r.height / 2)) / unit };
  }
  function stepPtr() {
    var cx = Math.max(-1.6, Math.min(1.6, ptr.tx)) * (ptr.ton ? 1 : 0), cy = Math.max(-1.6, Math.min(1.6, ptr.ty)) * (ptr.ton ? 1 : 0);
    ptr.x += (ptr.tx - ptr.x) * 0.14; ptr.y += (ptr.ty - ptr.y) * 0.14; ptr.on += (ptr.ton - ptr.on) * 0.08;
    ptr.cx += (cx - ptr.cx) * 0.06; ptr.cy += (cy - ptr.cy) * 0.06;
  }
  function nudge(P) {
    if (ptr.on < 0.02) return;
    var px = CX + ptr.x * S, py = CY + ptr.y * S, rad = S * (0.36 + 0.3 * pulseV), i, p, dx, dy, d, f;
    for (i = 0; i < P.length; i++) { p = P[i]; dx = p.x - px; dy = p.y - py; d = Math.sqrt(dx * dx + dy * dy); if (d < rad && d > 0.5) { f = Math.pow(1 - d / rad, 2) * S * (0.07 + 0.08 * pulseV) * ptr.on / d; p.x += dx * f; p.y += dy * f; } }
  }

  /* ---------- projection ---------- */
  var M = {};
  function setCam(t) {
    var roll = t * 0.11, tx = 0.2 + 0.07 * Math.sin(t * 0.37) + ptr.cy * 0.2, ty = 0.12 * Math.sin(t * 0.23) + ptr.cx * 0.24;
    M.cr = Math.cos(roll); M.sr = Math.sin(roll); M.cx = Math.cos(tx); M.sx = Math.sin(tx); M.cy = Math.cos(ty); M.sy = Math.sin(ty);
  }
  function proj(x, y, z, out) {
    var X1 = x * M.cr - y * M.sr, Y1 = x * M.sr + y * M.cr, Z1 = z;
    var Y2 = Y1 * M.cx - Z1 * M.sx, Z2 = Y1 * M.sx + Z1 * M.cx;
    var X3 = X1 * M.cy + Z2 * M.sy, Z3 = -X1 * M.sy + Z2 * M.cy;
    var k = 3.4 / (3.4 - Z3);
    out.x = CX + X3 * k * S; out.y = CY + Y2 * k * S; out.z = Z3; out.nx = X3 * k; out.ny = Y2 * k;
  }
  function projectAll(A, spin, t, off, sc, jit) {
    sc = sc || 1; jit = jit || 0;
    var out = new Array(A.length), i, p, c = Math.cos(spin), s = Math.sin(spin);
    for (i = 0; i < A.length; i++) {
      p = A[i]; var o = {}; var jx = jit * Math.sin(t * 0.8 + i * 1.7 + p.x * 5), jy = jit * Math.sin(t * 0.7 + i * 2.3 + p.y * 5), jz = jit * Math.sin(t * 0.9 + i * 0.9);
      proj((p.x * c - p.y * s) * sc + (off ? off[0] : 0) + jx, (p.x * s + p.y * c) * sc + (off ? off[1] : 0) + jy, p.z * (2 - sc) + jz, o); out[i] = o;
    }
    return out;
  }

  /* ---------- drawing ---------- */
  var NB = 4;
  function drawEdges(ctx, P, E, base, width, rgb) {
    var bk = [], i, k; for (k = 0; k < NB; k++) bk.push([]);
    for (i = 0; i < E.length; i += 2) { var a = P[E[i]], b = P[E[i + 1]], z = (a.z + b.z) / 2, bi = Math.max(0, Math.min(NB - 1, Math.floor((z + 1.1) / 2.2 * NB))); bk[bi].push(a.x, a.y, b.x, b.y); }
    ctx.lineWidth = width; ctx.lineCap = "round";
    for (k = 0; k < NB; k++) {
      ctx.strokeStyle = "rgba(" + rgb + "," + (base * (0.4 + 0.6 * k / (NB - 1))).toFixed(3) + ")"; ctx.beginPath();
      var s = bk[k]; for (i = 0; i < s.length; i += 4) { ctx.moveTo(s[i], s[i + 1]); ctx.lineTo(s[i + 2], s[i + 3]); } ctx.stroke();
    }
  }
  /* shell wires; back = draw only the far side of the barrel, dimmer, for depth */
  function drawEdgesLen(ctx, P, E, width, back, aMul) {
    var bk = [[], [], [], []], al = [0.4, 0.55, 0.78, 0.92], i, k, Ln = E.lens;
    for (i = 0; i < E.length; i += 2) {
      var ln = Ln[i / 2], bi = ln > 0.3 ? 0 : ln > 0.15 ? 1 : ln > 0.08 ? 2 : 3, a = P[E[i]], b = P[E[i + 1]], isBack = (a.z + b.z) / 2 < -0.05;
      if (isBack !== !!back) continue; bk[bi].push(a.x, a.y, b.x, b.y);
    }
    ctx.lineWidth = width; ctx.lineCap = "round";
    for (k = 0; k < 4; k++) { ctx.strokeStyle = "rgba(205,178,255," + (al[k] * aMul).toFixed(3) + ")"; ctx.beginPath(); var s = bk[k]; for (i = 0; i < s.length; i += 4) { ctx.moveTo(s[i], s[i + 1]); ctx.lineTo(s[i + 2], s[i + 3]); } ctx.stroke(); }
  }
  function glowEdges(P, nodes, E, wsc) {
    var g = X.glow, bl = X.bloom, i;
    for (i = 0; i < E.length; i += 2) {
      var a = E[i], b = E[i + 1], h = (nodes[a].h + nodes[b].h) / 2; if (h < 0.14) continue;
      var al = Math.min(0.9, h * 1.1), gg = 80 + h * 160 | 0, rr = 150 + h * 105 | 0;
      g.strokeStyle = "rgba(" + rr + "," + gg + ",255," + al.toFixed(2) + ")"; g.lineWidth = (0.8 + h * 1.8) * wsc;
      g.beginPath(); g.moveTo(P[a].x, P[a].y); g.lineTo(P[b].x, P[b].y); g.stroke();
      bl.strokeStyle = "rgba(170,70,255," + (al * 0.2).toFixed(2) + ")"; bl.lineWidth = (3 + h * 4) * wsc;
      bl.beginPath(); bl.moveTo(P[a].x, P[a].y); bl.lineTo(P[b].x, P[b].y); bl.stroke();
    }
  }

  function render(t, dt) {
    var wsc = Math.max(0.7, L / 600 * 1.15), i, k;
    ids.forEach(function (n) { X[n].clearRect(0, 0, L, L); });
    setCam(t);
    var o = Math.max(0, Math.min(1, (t - 0.3) / 2.7)), e = o * o * (3 - 2 * o), cl = 1 - e;
    var near = Math.max(0, 1 - Math.hypot(ptr.x, ptr.y) / 1.5) * ptr.on;

    /* core haze: the "sun" glow behind the mesh, brighter when the cursor is close or after a click */
    var br = (0.92 + 0.08 * Math.sin(t * 1.3)) * (1 + 0.7 * near + 0.5 * pulseV);
    var hz = X.smoke.createRadialGradient(CX, CY, 0, CX, CY, S * 1.25);
    hz.addColorStop(0, "rgba(189,47,255," + Math.min(0.9, 0.32 * e * br).toFixed(3) + ")");
    hz.addColorStop(0.5, "rgba(110,50,220," + Math.min(0.5, 0.12 * e * br).toFixed(3) + ")");
    hz.addColorStop(1, "rgba(60,20,140,0)");
    X.smoke.fillStyle = hz; X.smoke.fillRect(0, 0, L, L);

    for (i = 0; i < shell.length; i++) {
      var sn = shell[i]; var ja = sn.wall ? 0.017 : 0.075, ca = sn.wall ? 0.03 : 0.06, mv = 0.25 + 0.75 * e;
      sn.x = sn.cx + (sn.ox - sn.cx) * e + mv * (ja * Math.sin(t * sn.fr[0] + sn.ph[0]) + ca * Math.sin(t * 0.75 + sn.ox * 2.6 + sn.oy * 1.9));
      sn.y = sn.cy + (sn.oy - sn.cy) * e + mv * (ja * Math.sin(t * sn.fr[1] + sn.ph[1]) + ca * Math.sin(t * 0.5 + sn.oy * 2.4 - sn.oz * 2.2));
      sn.z = sn.cz + (sn.oz - sn.cz) * e + mv * (ja * Math.sin(t * sn.fr[2] + sn.ph[2]) + ca * Math.sin(t * 0.6 + sn.ox * 1.8 + sn.oz * 3));
    }
    heat = [key(HA, t), key(HB, t)];
    if (ptr.on > 0.02) heat.push({ x: ptr.x, y: ptr.y, s: 0.17 + 0.2 * pulseV, a: 0.95 * ptr.on + 0.6 * pulseV });
    heat[0].a *= 1 + 0.1 * cl; heat[0].s *= 1 - 0.25 * cl; heat[1].s *= 1 - 0.25 * cl;
    var Ps = projectAll(shell, 0, t), Pr = projectAll(ring, t * 0.22, t, [0.02, 0.06], 0.5 + 0.5 * e, 0.014), Ph = projectAll(halo, -t * 0.1, t, [0.0, 0.04], 0.58 + 0.42 * e, 0.03);
    nudge(Ps); nudge(Pr); nudge(Ph);
    for (i = 0; i < shell.length; i++) shell[i].h = heatAt(Ps[i].nx, Ps[i].ny) * (Ps[i].z > -0.1 ? 1 : 0.55);
    for (i = 0; i < ring.length; i++) ring[i].h = heatAt(Pr[i].nx, Pr[i].ny);
    for (i = 0; i < halo.length; i++) halo[i].h = 0;

    drawEdges(X.far, Ph, haloE, 0.4, 1.0 * wsc, "150,120,255");
    for (k = 0; k < puffs.length; k++) {
      var pf = puffs[k], an = pf.a + t * (0.2 / (0.25 + pf.r)), rr3 = (pf.r + 0.035 * Math.sin(t * 0.6 + pf.ph)) * (0.58 + 0.42 * e), po = {};
      proj(Math.cos(an) * rr3 - 0.03, Math.sin(an) * rr3 * 0.92 - 0.05, pf.z, po);
      var ps = pf.s * S * 2.2; X.smoke.globalAlpha = Math.min(1, pf.al * (1 + cl * 2.2) * (1 + 0.6 * near)); X.smoke.drawImage(sprite, po.x - ps / 2, po.y - ps / 2, ps, ps);
    }
    X.smoke.globalAlpha = 1; X.far.globalAlpha = 1;
    drawEdges(X.mid, Pr, ringE, 0.65, 1.2 * wsc, "130,215,255");
    drawEdgesLen(X.far, Ps, shellE, 0.9 * wsc, 1, 0.5);
    drawEdgesLen(X.main, Ps, shellE, 1.0 * wsc, 0, 0.85);

    /* shell + ring nodes */
    var m = X.main, d = X.mid;
    for (i = 0; i < shell.length; i++) {
      var p = Ps[i], n = shell[i];
      if (n.hot) { m.fillStyle = "rgba(0,210,255,.95)"; m.beginPath(); m.arc(p.x, p.y, 2.1 * wsc * (0.75 + 0.35 * Math.sin(t * 2.4 + i)), 0, 6.2832); m.fill(); }
      else { m.fillStyle = "rgba(220,200,255,.7)"; m.beginPath(); m.arc(p.x, p.y, (n.wall ? 0.9 : 1.4) * wsc, 0, 6.2832); m.fill(); }
    }
    for (i = 0; i < ring.length; i++) { d.fillStyle = "rgba(150,220,255,.6)"; d.beginPath(); d.arc(Pr[i].x, Pr[i].y, 1.2 * wsc, 0, 6.2832); d.fill(); }

    /* beads */
    for (k = 0; k < beads.length; k++) {
      var bd = beads[k], o2 = {}, a = bd.a + t * bd.sp + t * 0.22, bs = 0.55 + 0.45 * e;
      proj(Math.cos(a) * bd.rr * bs + 0.02, Math.sin(a) * bd.rr * 0.92 * bs + 0.06, bd.z, o2);
      var hh = heatAt(o2.nx, o2.ny), c = bd.c, r = bd.s * wsc * (1 + hh * 0.9);
      var mix = hh * 0.8, cr = c[0] + (250 - c[0]) * mix | 0, cg = c[1] + (240 - c[1]) * mix | 0, cb = c[2] + (255 - c[2]) * mix | 0;
      var ctx = bd.blur ? X.beadblur : X.bead;
      ctx.fillStyle = "rgba(" + cr + "," + cg + "," + cb + "," + (bd.blur ? 0.6 : 0.95) + ")"; ctx.beginPath(); ctx.arc(o2.x, o2.y, bd.blur ? r * 1.9 : r, 0, 6.2832); ctx.fill();
      if (bd.blur) { ctx.strokeStyle = "rgba(" + cr + "," + cg + "," + cb + ",.4)"; ctx.lineWidth = 0.8 * wsc; ctx.beginPath(); ctx.arc(o2.x, o2.y, r * 1.9, 0, 6.2832); ctx.stroke(); }
      if (hh > 0.25) { X.bloom.fillStyle = "rgba(170,90,255," + (hh * 0.5).toFixed(2) + ")"; X.bloom.beginPath(); X.bloom.arc(o2.x, o2.y, r * 3, 0, 6.2832); X.bloom.fill(); }
    }

    /* dots attached to mesh nodes */
    for (k = 0; k < dots.length; k++) {
      var dt2 = dots[k], pn = Ps[dt2.i], nh = shell[dt2.i].h, cc = dt2.c, mx = nh * 0.8, back = pn.z < -0.2;
      var dr = dt2.s * wsc * (0.8 + 0.3 * Math.sin(t * 2.6 + dt2.w * 30)) * (1 + nh * 0.8) * (back ? 0.8 : 1);
      X.bead.fillStyle = "rgba(" + (cc[0] + (250 - cc[0]) * mx | 0) + "," + (cc[1] + (240 - cc[1]) * mx | 0) + "," + (cc[2] + (255 - cc[2]) * mx | 0) + "," + (back ? 0.6 : 0.95) + ")";
      X.bead.beginPath(); X.bead.arc(pn.x, pn.y, dr, 0, 6.2832); X.bead.fill();
    }

    /* emissive edges, crystalline fans and heat bloom */
    X.glow.lineCap = X.bloom.lineCap = "round";
    glowEdges(Ps, shell, shellE, wsc);
    glowEdges(Pr, ring, ringE, wsc);
    var hot = [];
    for (i = 0; i < shell.length; i++) if (shell[i].h > 0.35) hot.push([Ps[i], shell[i].h]);
    for (i = 0; i < ring.length; i++) if (ring[i].h > 0.35) hot.push([Pr[i], ring[i].h]);
    X.glow.lineWidth = 1.1 * wsc;
    for (i = 0; i < shell.length; i++) {
      var nn = shell[i]; if (nn.h < 0.6 || i % 3) continue;
      for (k = 0; k < 3; k++) {
        var rx = Ps[i].x + Math.cos(nn.rays[k]) * nn.rl[k] * S, ry = Ps[i].y + Math.sin(nn.rays[k]) * nn.rl[k] * S,
          gr2 = X.glow.createLinearGradient(Ps[i].x, Ps[i].y, rx, ry);
        gr2.addColorStop(0, "rgba(240,220,255," + (0.8 * nn.h).toFixed(2) + ")"); gr2.addColorStop(1, "rgba(150,80,255,0)");
        X.glow.strokeStyle = gr2; X.glow.beginPath(); X.glow.moveTo(Ps[i].x, Ps[i].y); X.glow.lineTo(rx, ry); X.glow.stroke();
      }
    }
    X.glow.lineWidth = 0.7 * wsc;
    for (i = 0; i < hot.length; i++) for (k = i + 1; k < hot.length; k++) {
      var A = hot[i][0], B = hot[k][0], ddx = A.x - B.x, ddy = A.y - B.y, dd = Math.sqrt(ddx * ddx + ddy * ddy);
      if (dd < S * 0.42 && dd > S * 0.05) {
        var al = 0.5 * Math.min(hot[i][1], hot[k][1]);
        X.glow.strokeStyle = "rgba(215,180,255," + al.toFixed(2) + ")"; X.glow.beginPath(); X.glow.moveTo(A.x, A.y); X.glow.lineTo(B.x, B.y); X.glow.stroke();
      }
    }
    for (i = 0; i < hot.length; i++) {
      var q = hot[i], rr = (1.0 + q[1] * 1.8) * wsc;
      X.glow.fillStyle = "rgba(250,240,255," + Math.min(1, q[1]).toFixed(2) + ")"; X.glow.beginPath(); X.glow.arc(q[0].x, q[0].y, rr, 0, 6.2832); X.glow.fill();
    }
    for (i = 0; i < heat.length; i++) {
      var s = heat[i], gx = CX + s.x * S, gy = CY + s.y * S, gr = s.s * S * 0.9;
      var gd = X.bloom.createRadialGradient(gx, gy, 0, gx, gy, gr); gd.addColorStop(0, "rgba(189,47,255," + (0.3 * s.a).toFixed(2) + ")"); gd.addColorStop(1, "rgba(139,92,246,0)");
      X.bloom.fillStyle = gd; X.bloom.fillRect(0, 0, L, L);
    }
  }

  function frame(ts) {
    if (!running) return;
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts; T += dt;
    stepPtr(); pulseV *= Math.exp(-dt * 2.2);
    render(T, dt); raf = requestAnimationFrame(frame);
  }

  return {
    resize: function (size) { fit(size); if (!running) render(reduce ? 3 : Math.max(T, 3), 0); },
    start: function () { if (reduce) { render(3, 0); return; } if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); },
    stop: function () { running = false; cancelAnimationFrame(raf); },
    pointer: function (cx, cy) { var p = toOrbSpace(cx, cy); if (!p) return; ptr.tx = p.x; ptr.ty = p.y; ptr.ton = 1; },
    leave: function () { ptr.ton = 0; },
    pulse: function (cx, cy) { var p = toOrbSpace(cx, cy); if (p && Math.hypot(p.x, p.y) < 1.3) pulseV = 1; },
    destroy: function () { running = false; cancelAnimationFrame(raf); },
  };
}