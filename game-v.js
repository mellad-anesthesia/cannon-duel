(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var cvs = $('#c'), ctx = cvs.getContext('2d');
  var field = $('#field');
  var hpEls = [$('#hp0'), $('#hp1')];
  var scoreEls = [$('#sc0'), $('#sc1')];
  var windVal = $('#windVal'), windArrow = $('#windArrow');
  var strip = $('#ammoStrip');
  var ammoNameEl = $('#ammoName'), ammoDescEl = $('#ammoDesc');
  var angleVal = $('#angleVal');
  var fireBtn = $('#fireBtn');
  var banner = $('#turnBanner');
  var chargeWrap = $('#chargeWrap'), chargeBar = $('#chargeBar');
  var menu = $('#menu'), over = $('#over');
  var overBig = $('#overBig'), overSub = $('#overSub');

  var G = 430;
  var INK = '#171c26';

  /* ---------------- ammo ---------------- */
  var AMMO = [
    { id: 'std',     name: 'قذيفة عادية',    desc: 'ضرر ٣٠ — مسار عادي',                 c: '#e8554a', dmg: 30,  blast: 34, uses: Infinity },
    { id: 'heavy',   name: 'قذيفة ثقيلة',    desc: 'ضرر ٥٢ — بطيئة وانفجار كبير',         c: '#8d9aa8', dmg: 52,  blast: 56, grav: 1.5, speed: 0.86, uses: 3 },
    { id: 'cluster', name: 'عنقودية',        desc: 'تنقسم لثلاث قذائف بالجو',             c: '#ffc93c', dmg: 15,  blast: 26, split: 3, uses: 3 },
    { id: 'bounce',  name: 'نطاطة',          desc: 'تتنطط على الجدران ٣ مرات',            c: '#7fd1a6', dmg: 20,  blast: 28, bounces: 3, uses: 3 },
    { id: 'homing',  name: 'موجهة',          desc: 'تلتف نحو مدفع العدو',                 c: '#b892ff', dmg: 24,  blast: 30, homing: 300, speed: 0.92, uses: 3 },
    { id: 'smoke',   name: 'دخان',           desc: 'تحجب الرؤية عن العدو دور كامل',       c: '#9aa8b4', dmg: 0,   blast: 18, smoke: 1, uses: 3 },
    { id: 'napalm',  name: 'نابالم',         desc: 'نار على الأرض ٣ أدوار',               c: '#ff7b3c', dmg: 12,  blast: 36, fire: 3, uses: 3 },
    { id: 'ice',     name: 'ثلجية',          desc: 'تجمّد العدو دور كامل',                c: '#8fd8ff', dmg: 10,  blast: 30, freeze: 1, uses: 3 },
    { id: 'double',  name: 'مزدوجة',         desc: 'طلقتين ورا بعض',                      c: '#ff9bb3', dmg: 17,  blast: 26, multi: 2, uses: 3 },
    { id: 'rocket',  name: 'صاروخ',          desc: 'سريع ومدى طويل، الريح ما تأثر عليه',  c: '#ffd166', dmg: 26,  blast: 28, speed: 1.8, grav: 0.35, wind: 0.15, uses: 3 },
    { id: 'golden',  name: 'الذهبية',        desc: 'تقتل بضربة وحدة — مرة بالمبارزة',      c: '#ffcf33', dmg: 100, blast: 30, oneHit: true, uses: 1 },
    { id: 'pierce',  name: 'خارقة',          desc: 'تخترق الأرض وتطلع من الجهة الثانية',  c: '#c9d6df', dmg: 34,  blast: 30, pierce: 1.1, uses: 3 },
    { id: 'frag',    name: 'شظايا',          desc: 'تنفجر بالجو وتنزل شظايا',             c: '#ff8b6b', dmg: 7,   blast: 22, frag: 5, uses: 3 },
    { id: 'emp',     name: 'كهرومغناطيسية',  desc: 'تضعّف قوة ضرب العدو دوره الجاي',      c: '#4dd0e1', dmg: 12,  blast: 30, emp: 1, uses: 3 },
    { id: 'meteor',  name: 'نيزك',           desc: 'قوس عالي وضرر ٤٢',                   c: '#ff5c39', dmg: 42,  blast: 46, grav: 1.2, speed: 1.05, uses: 2 },
    { id: 'lob',     name: 'قافزة',          desc: 'قوس عالي، الريح ما تأثر عليها',       c: '#9be564', dmg: 30,  blast: 30, grav: 1.35, wind: 0, uses: 3 },
    { id: 'crawler', name: 'دودة أرضية',     desc: 'تزحف على الأرض لحد العدو',            c: '#c58a5a', dmg: 22,  blast: 26, crawler: true, uses: 3 },
    { id: 'gas',     name: 'غاز',            desc: 'تسميم ٦ ضرر لثلاث أدوار',             c: '#b7e778', dmg: 8,   blast: 34, poison: 3, uses: 3 },
    { id: 'triple',  name: 'ثلاثية',         desc: 'ثلاث قذائف متفرقة',                   c: '#ffb703', dmg: 12,  blast: 22, multi: 3, uses: 3 },
    { id: 'thunder', name: 'رعدية',          desc: 'صاعقة على منطقة واسعة',               c: '#ffe066', dmg: 28,  blast: 74, uses: 2 }
  ];

  var LOOK = {
    std:     { shape: 'ball',   size: 6,  trail: '#ff8a7a', tw: 3 },
    heavy:   { shape: 'ball',   size: 10, trail: '#aab6c2', tw: 7 },
    cluster: { shape: 'ball',   size: 5,  trail: '#ffc93c', tw: 3 },
    bounce:  { shape: 'ball',   size: 6,  trail: '#7fd1a6', tw: 3 },
    homing:  { shape: 'ball',   size: 6,  trail: '#b892ff', tw: 4 },
    smoke:   { shape: 'puff',   size: 9,  trail: '#c3ccd6', tw: 8 },
    napalm:  { shape: 'ball',   size: 7,  trail: '#ff7b3c', tw: 6 },
    ice:     { shape: 'star',   size: 7,  trail: '#8fd8ff', tw: 3 },
    double:  { shape: 'ball',   size: 5,  trail: '#ff9bb3', tw: 3 },
    rocket:  { shape: 'rocket', size: 8,  trail: '#ffd166', tw: 5 },
    golden:  { shape: 'star',   size: 9,  trail: '#ffcf33', tw: 6 },
    pierce:  { shape: 'dart',   size: 8,  trail: '#c9d6df', tw: 4 },
    frag:    { shape: 'ball',   size: 6,  trail: '#ff8b6b', tw: 3 },
    emp:     { shape: 'bolt',   size: 8,  trail: '#4dd0e1', tw: 4 },
    meteor:  { shape: 'ball',   size: 12, trail: '#ff5c39', tw: 9 },
    lob:     { shape: 'ball',   size: 7,  trail: '#9be564', tw: 3 },
    crawler: { shape: 'blob',   size: 7,  trail: '#c58a5a', tw: 4 },
    gas:     { shape: 'puff',   size: 8,  trail: '#b7e778', tw: 6 },
    triple:  { shape: 'ball',   size: 4,  trail: '#ffb703', tw: 3 },
    thunder: { shape: 'bolt',   size: 8,  trail: '#ffe066', tw: 5 }
  };

  /* ---------------- state ---------------- */
  var W = 0, H = 0, DPR = 1;
  var topY = null, botY = null, rocks = [];

  var S = {
    phase: 'menu',
    mode: 'ai',
    diff: 'mid',
    turn: 0,
    hp: [100, 100],
    wins: [0, 0],
    counts: [{}, {}],
    sel: 0,
    angle: 24,
    side: 1,
    power: 0,
    charging: false,
    chargeDir: 1,
    wind: 0,
    fx: { freeze: [0, 0], poison: [0, 0], emp: [0, 0], smoke: [0, 0] },
    fires: [],
    shots: [],
    parts: [],
    floats: [],
    cannons: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
    busy: false
  };

  var DIFF = {
    easy: { windMax: 14, errA: 9,  errP: 11, delay: 1500 },
    mid:  { windMax: 40, errA: 3,  errP: 4,  delay: 850 },
    hard: { windMax: 70, errA: 0.6, errP: 1.2, delay: 420 }
  };

  /* ---------------- icons ---------------- */
  function icon(id, col) {
    var s = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
    var f = 'fill="' + col + '" stroke="none"';
    switch (id) {
      case 'std':     s += '<circle cx="12" cy="12" r="6.5" ' + f + '/>'; break;
      case 'heavy':   s += '<circle cx="12" cy="12" r="8" stroke-width="3"/><circle cx="12" cy="12" r="3" ' + f + '/>'; break;
      case 'cluster': s += '<circle cx="8" cy="9" r="3" ' + f + '/><circle cx="16" cy="9" r="3" ' + f + '/><circle cx="12" cy="16" r="3" ' + f + '/>'; break;
      case 'bounce':  s += '<path d="M3 18c4 0 4-8 8-8s4 8 8 8"/><circle cx="20" cy="18" r="2" ' + f + '/>'; break;
      case 'homing':  s += '<path d="M4 18c6 0 4-12 10-12"/><path d="M14 3l4 3-4 3"/>'; break;
      case 'smoke':   s += '<circle cx="8" cy="14" r="4"/><circle cx="15" cy="11" r="5"/><circle cx="11" cy="18" r="3"/>'; break;
      case 'napalm':  s += '<path d="M12 3c3 5 6 6 6 10a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 2 3 3 3 0-3 0-4 0-6z" ' + f + '/>'; break;
      case 'ice':     s += '<path d="M12 2v20M3 7l18 10M21 7L3 17"/>'; break;
      case 'double':  s += '<circle cx="8" cy="12" r="3.5" ' + f + '/><circle cx="16" cy="12" r="3.5" ' + f + '/>'; break;
      case 'rocket':  s += '<path d="M6 18l9-12 3 3-12 9z" ' + f + '/><path d="M5 19l-2 2"/>'; break;
      case 'golden':  s += '<path d="M12 2l3 6 6 1-4.5 4.5L18 20l-6-3-6 3 1.5-6.5L3 9l6-1z" ' + f + '/>'; break;
      case 'pierce':  s += '<path d="M2 12h16"/><path d="M14 8l4 4-4 4"/>'; break;
      case 'frag':    s += '<path d="M12 6v-3M12 21v-3M6 12H3M21 12h-3M7 7L5 5M17 17l2 2M17 7l2-2M7 17l-2 2"/><circle cx="12" cy="12" r="2.5" ' + f + '/>'; break;
      case 'emp':     s += '<path d="M13 2L5 14h6l-2 8 8-12h-6l2-8z" ' + f + '/>'; break;
      case 'meteor':  s += '<circle cx="15" cy="9" r="4.5" ' + f + '/><path d="M9 15L3 21M12 17l-4 4"/>'; break;
      case 'lob':     s += '<path d="M3 19c0-9 6-14 9-14s9 5 9 14"/><circle cx="3" cy="19" r="1.6" ' + f + '/>'; break;
      case 'crawler': s += '<path d="M2 17c2 0 3-4 5-4s2 4 4 4 3-4 5-4 3 4 6 4"/>'; break;
      case 'gas':     s += '<circle cx="8" cy="14" r="3.5"/><circle cx="15" cy="9" r="2.5"/><circle cx="17" cy="16" r="3"/>'; break;
      case 'triple':  s += '<circle cx="6" cy="10" r="2.6" ' + f + '/><circle cx="12" cy="10" r="2.6" ' + f + '/><circle cx="18" cy="10" r="2.6" ' + f + '/>'; break;
      case 'thunder': s += '<path d="M12 2l-4 10h5l-3 10 9-13h-6l3-7z" ' + f + '/>'; break;
      default:        s += '<circle cx="12" cy="12" r="6" ' + f + '/>';
    }
    return s + '</svg>';
  }

  /* ---------------- terrain ---------------- */
  function resize() {
    var r = field.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = Math.round(W * DPR);
    cvs.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildTerrain();
  }

  function buildTerrain() {
    topY = new Float32Array(W + 2);
    botY = new Float32Array(W + 2);
    var amp = Math.min(30, H * 0.06);
    for (var x = 0; x <= W + 1; x++) {
      var t = x / W;
      topY[x] = H * 0.13 + Math.sin(t * 6.1 + 1.7) * amp + Math.sin(t * 11.3) * amp * 0.35;
      botY[x] = H * 0.87 + Math.sin(t * 5.3 + 4.1) * amp + Math.sin(t * 9.7 + 2) * amp * 0.35;
    }
    S.cannons[0] = { x: Math.round(W * 0.27), y: 0 };
    S.cannons[1] = { x: Math.round(W * 0.73), y: 0 };
    S.cannons[0].y = topY[S.cannons[0].x] + 6;
    S.cannons[1].y = botY[S.cannons[1].x] - 6;
  }

  function topAt(x) { return topY ? topY[Math.max(0, Math.min(W, Math.round(x)))] : H * 0.13; }
  function botAt(x) { return botY ? botY[Math.max(0, Math.min(W, Math.round(x)))] : H * 0.87; }

  /* ---------------- ammo strip ---------------- */
  function buildStrip() {
    strip.innerHTML = '';
    AMMO.forEach(function (a, i) {
      var d = document.createElement('button');
      d.className = 'ammo';
      d.innerHTML = icon(a.id, a.c) + '<span class="an">' + a.name + '</span><span class="ct">0</span>';
      d.addEventListener('click', function () { pick(i); });
      strip.appendChild(d);
    });
    strip.scrollLeft = strip.scrollWidth;
  }

  function pick(i) {
    if (S.phase !== 'aim') return;
    if (!S.counts[S.turn][AMMO[i].id]) return;
    S.sel = i;
    refreshAmmo();
    var el = strip.children[i];
    if (el && el.scrollIntoView) el.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  function refreshAmmo() {
    var counts = S.counts[S.turn] || {};
    Array.prototype.forEach.call(strip.children, function (el, i) {
      var a = AMMO[i], n = counts[a.id] || 0;
      el.classList.toggle('sel', i === S.sel && n > 0);
      el.classList.toggle('dead', n <= 0);
      el.querySelector('.ct').textContent = (n === Infinity || n > 90) ? '∞' : n;
    });
    if (!counts[AMMO[S.sel].id]) {
      for (var k = 0; k < AMMO.length; k++) { if (counts[AMMO[k].id]) { S.sel = k; break; } }
    }
    var cur = AMMO[S.sel];
    ammoNameEl.textContent = cur.name;
    ammoDescEl.textContent = cur.desc;
  }

  /* ---------------- match ---------------- */
  function newMatch(mode, keepScore) {
    S.mode = mode;
    if (!keepScore) S.wins = [0, 0];
    S.hp = [100, 100];
    S.turn = 0;
    S.sel = 0;
    S.fires = []; S.shots = []; S.parts = []; S.floats = [];
    S.charging = false; S.power = 0; S.busy = false;
    S.fx = { freeze: [0, 0], poison: [0, 0], emp: [0, 0], smoke: [0, 0] };
    S.counts = [{}, {}];
    AMMO.forEach(function (a) { S.counts[0][a.id] = a.uses; S.counts[1][a.id] = a.uses; });
    var d = DIFF[S.diff];
    S.wind = Math.round((Math.random() * 2 - 1) * d.windMax);
    S.angle = 24; S.power = 0;
    buildTerrain();
    menu.classList.add('hide');
    over.classList.add('hide');
    updateHud();
    refreshAmmo();
    syncAim();
    startTurn();
  }

  function startTurn() {
    if (S.hp[0] <= 0 || S.hp[1] <= 0) return;
    var p = S.turn;
    S.phase = 'aim';
    S.charging = false;
    S.power = 0;
    fireBtn.disabled = false;
    fireBtn.classList.remove('charging');
    fireBtn.textContent = 'اضغط مطوّل ← قوة';
    chargeWrap.classList.remove('on');

    var dot = 0;
    for (var i = S.fires.length - 1; i >= 0; i--) {
      var f = S.fires[i];
      if (Math.hypot(f.x - S.cannons[p].x, f.y - S.cannons[p].y) < f.r + 20) dot += 7;
      f.turns--;
      if (f.turns <= 0) S.fires.splice(i, 1);
    }
    if (S.fx.poison[p] > 0) { dot += 6; S.fx.poison[p]--; }
    if (dot > 0) {
      damage(p, dot, '#b7e778');
      if (S.hp[p] <= 0) return gameOver(1 - p);
    }

    if (S.fx.freeze[p] > 0) {
      S.fx.freeze[p]--;
      showBanner('🧊 ' + (p === 0 ? 'الأزرق' : 'الأحمر') + ' متجمد — خسر دوره');
      S.busy = true;
      setTimeout(function () { S.busy = false; S.turn = 1 - S.turn; startTurn(); }, 1300);
      return;
    }

    updateHud();
    refreshAmmo();
    syncAim();

    if (S.mode === 'pvp') {
      showBanner('دور ' + (p === 0 ? 'الأزرق' : 'الأحمر'));
    } else if (p === 1) {
      showBanner('دور الخصم…');
      S.busy = true;
      fireBtn.disabled = true;
      setTimeout(aiTurn, DIFF[S.diff].delay);
    } else {
      showBanner('دورك');
    }
  }

  var bannerT = null;
  function showBanner(txt) {
    banner.textContent = txt;
    banner.classList.add('on');
    clearTimeout(bannerT);
    bannerT = setTimeout(function () { banner.classList.remove('on'); }, 1700);
  }

  function syncAim() { angleVal.textContent = Math.round(S.angle) + '°'; }

  /* ---------------- physics ---------------- */
  function muzzle(owner) {
    var c = S.cannons[owner];
    var dir = owner === 0 ? 1 : -1;
    var a = S.angle * Math.PI / 180;
    return {
      x: c.x + Math.sin(a) * 26 * S.sideSign(owner),
      y: c.y + Math.cos(a) * 26 * dir
    };
  }

  // helper hung on S to keep muzzle() readable
  S.sideSign = function (owner) {
    var other = S.cannons[1 - owner];
    return other.x >= S.cannons[owner].x ? 1 : -1;
  };

  function launch(owner, angle, power, ammo) {
    var c = S.cannons[owner];
    var dir = owner === 0 ? 1 : -1;
    var side = S.sideSign(owner);
    var count = ammo.multi || 1;
    for (var i = 0; i < count; i++) {
      var a = (angle + (i - (count - 1) / 2) * 3) * Math.PI / 180;
      var v = (210 + power * 5.0) * (ammo.speed || 1);
      var m = muzzle(owner);
      S.shots.push({
        x: m.x, y: m.y,
        vx: Math.sin(a) * v * side,
        vy: Math.cos(a) * v * dir,
        t: 0, ammo: ammo, owner: owner,
        bounces: ammo.bounces || 0, split: false, crawl: false,
        trail: [], child: false
      });
    }
    var mz = muzzle(owner);
    for (var k = 0; k < 10; k++) {
      S.parts.push({
        x: mz.x, y: mz.y,
        vx: (Math.random() - 0.5) * 220, vy: dir * (60 + Math.random() * 180),
        life: 0.3 + Math.random() * 0.2, max: 0.5, size: 3 + Math.random() * 3,
        color: '#ffd166', g: 300
      });
    }
  }

  function simulate(owner, angle, power, ammo, maxT) {
    var c = S.cannons[owner];
    var dir = owner === 0 ? 1 : -1;
    var side = S.sideSign(owner);
    var a = angle * Math.PI / 180;
    var v = (210 + power * 5.0) * (ammo.speed || 1);
    var m = muzzle(owner);
    var x = m.x, y = m.y;
    var vx = Math.sin(a) * v * side, vy = Math.cos(a) * v * dir, t = 0;
    var pts = [];
    var windF = ammo.wind === undefined ? 1 : ammo.wind;
    while (t < (maxT || 6)) {
      var dt = 0.02;
      vy += G * (ammo.grav || 1) * dt;
      vx += S.wind * windF * dt;
      if (ammo.homing) {
        var e = S.cannons[1 - owner];
        vx += Math.sign(e.x - x) * ammo.homing * dt;
        vy += Math.sign(e.y - y) * ammo.homing * 0.2 * dt;
      }
      x += vx * dt; y += vy * dt; t += dt;
      pts.push(x, y);
      if (x < -80 || x > W + 80 || y < -120 || y > H + 120) break;
      if ((y < topAt(x) || y > botAt(x)) && !(ammo.pierce && t < ammo.pierce)) break;
    }
    return { pts: pts, x: x, y: y };
  }

  function fire() {
    if (S.phase !== 'aim' || S.busy) return;
    var a = AMMO[S.sel];
    if (!S.counts[S.turn][a.id]) return;
    if (S.counts[S.turn][a.id] !== Infinity) S.counts[S.turn][a.id]--;
    var pw = S.power;
    if (S.fx.emp[S.turn] > 0) { pw *= 0.65; S.fx.emp[S.turn]--; }
    S.phase = 'fly';
    S.charging = false;
    chargeWrap.classList.remove('on');
    fireBtn.disabled = true;
    fireBtn.classList.remove('charging');
    fireBtn.textContent = 'اضغط مطوّل ← قوة';
    launch(S.turn, S.angle, pw, a);
    refreshAmmo();
  }

  /* ---------------- charging ---------------- */
  var chargeStart = 0;
  function startCharge() {
    if (S.phase !== 'aim' || S.busy || S.charging) return;
    S.charging = true;
    S.power = 0;
    S.chargeDir = 1;
    chargeStart = performance.now();
    chargeWrap.classList.add('on');
    fireBtn.classList.add('charging');
  }

  function stopChargeAndFire() {
    if (!S.charging) return;
    S.charging = false;
    fire();
  }

  function tickCharge(dt) {
    if (!S.charging) return;
    S.power += S.chargeDir * dt * 95;
    if (S.power >= 100) { S.power = 100; S.chargeDir = -1; }
    if (S.power <= 0) { S.power = 0; S.chargeDir = 1; }
    chargeBar.style.width = S.power.toFixed(0) + '%';
    fireBtn.textContent = 'قوة ' + Math.round(S.power) + '%';
  }

  /* ---------------- aiming input ---------------- */
  function aimAt(px, py) {
    var c = S.cannons[S.turn];
    var dir = S.turn === 0 ? 1 : -1;
    var dx = Math.abs(px - c.x);
    var dy = (py - c.y) * dir;
    var ang = Math.atan2(Math.max(0.001, dx), Math.max(0.001, dy)) * 180 / Math.PI;
    if (dy < 0) ang = 80;
    S.angle = Math.max(4, Math.min(80, ang));
    syncAim();
  }

  cvs.addEventListener('pointerdown', function (e) {
    if (S.phase !== 'aim' || S.busy) return;
    if (e.isPrimary === false) return;
    e.preventDefault();
    var r = cvs.getBoundingClientRect();
    aimAt(e.clientX - r.left, e.clientY - r.top);
    startCharge();
  }, { passive: false });

  cvs.addEventListener('pointermove', function (e) {
    if (S.phase !== 'aim' || S.busy) return;
    var r = cvs.getBoundingClientRect();
    aimAt(e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  cvs.addEventListener('pointerup', function (e) { e.preventDefault(); stopChargeAndFire(); }, { passive: false });
  cvs.addEventListener('pointercancel', function () { stopChargeAndFire(); });

  fireBtn.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (S.phase !== 'aim' || S.busy) return;
    startCharge();
  });
  fireBtn.addEventListener('pointerup', function (e) { e.preventDefault(); stopChargeAndFire(); });
  fireBtn.addEventListener('pointercancel', function () { stopChargeAndFire(); });

  Array.prototype.forEach.call(document.querySelectorAll('.pm'), function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (S.phase !== 'aim' || S.busy) return;
      var d = parseInt(b.dataset.d, 10);
      S.angle = Math.max(4, Math.min(80, S.angle + d * 2));
      syncAim();
    });
  });

  document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });

  /* ---------------- AI ---------------- */
  function aiTurn() {
    if (S.phase === 'over') return;
    var d = DIFF[S.diff];
    var avail = [];
    for (var i = 0; i < AMMO.length; i++) if (S.counts[1][AMMO[i].id]) avail.push(i);
    var pickIdx = avail[Math.floor(Math.random() * avail.length)];
    if (S.hp[0] <= 35 && S.counts[1].golden) {
      pickIdx = 0;
      for (var g = 0; g < AMMO.length; g++) if (AMMO[g].id === 'golden') pickIdx = g;
    }
    S.sel = pickIdx;
    var ammo = AMMO[pickIdx];

    var best = null;
    for (var ang = 4; ang <= 80; ang += 3) {
      for (var pw = 8; pw <= 100; pw += 3) {
        var r = simulate(1, ang, pw, ammo, 6);
        var tgt = S.cannons[0];
        var dd = Math.hypot(r.x - tgt.x, r.y - tgt.y);
        if (!best || dd < best.d) best = { d: dd, a: ang, p: pw };
      }
    }
    var a2 = Math.max(4, Math.min(80, best.a + (Math.random() * 2 - 1) * d.errA));
    var p2 = Math.max(5, Math.min(100, best.p + (Math.random() * 2 - 1) * d.errP));

    S.angle = a2;
    syncAim();
    refreshAmmo();

    // show the charge building, then fire
    S.charging = false;
    S.power = 0;
    chargeWrap.classList.add('on');
    fireBtn.classList.add('charging');
    var target = p2;
    var iv = setInterval(function () {
      if (S.phase === 'over') { clearInterval(iv); return; }
      S.power += 7;
      chargeBar.style.width = Math.min(100, S.power) + '%';
      if (S.power >= target) {
        clearInterval(iv);
        S.charging = false;
        S.power = target;
        S.busy = false;
        fire();
      }
    }, 40);
  }

  /* ---------------- shot updates ---------------- */
  function updateShots(dt) {
    for (var i = S.shots.length - 1; i >= 0; i--) {
      var p = S.shots[i];
      var a = p.ammo;
      var windF = a.wind === undefined ? 1 : a.wind;
      p.t += dt;

      if (p.crawl) {
        var enemy = S.cannons[1 - p.owner];
        var sgn = Math.sign(enemy.x - p.x) || 1;
        p.x += sgn * 150 * dt;
        var onTop = p.surface === 'top';
        p.y = onTop ? topAt(p.x) + 4 : botAt(p.x) - 4;
        if (Math.abs(p.x - enemy.x) < 28) explode(p, p.x, p.y);
        else if (p.x < -40 || p.x > W + 40) S.shots.splice(i, 1);
        continue;
      }

      p.vy += G * (a.grav || 1) * dt;
      p.vx += S.wind * windF * dt;

      if (a.homing) {
        var e = S.cannons[1 - p.owner];
        p.vx += Math.sign(e.x - p.x) * a.homing * dt;
        p.vy += Math.sign(e.y - p.y) * a.homing * 0.2 * dt;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.trail.push(p.x, p.y);
      if (p.trail.length > 80) p.trail.splice(0, 2);

      if (a.split && !p.split && p.t > 0.28 && p.vy > 0) {
        p.split = true;
        for (var k = 0; k < a.split; k++) {
          S.shots.push({
            x: p.x, y: p.y,
            vx: p.vx + (k - (a.split - 1) / 2) * 80,
            vy: p.vy - 30, t: p.t, ammo: a, owner: p.owner,
            bounces: 0, split: true, crawl: false, trail: [], child: true
          });
        }
        S.shots.splice(i, 1);
        continue;
      }

      if (a.frag && !p.split && p.t > 0.3 && p.vy > 0) {
        p.split = true;
        for (var f = 0; f < a.frag; f++) {
          S.shots.push({
            x: p.x, y: p.y,
            vx: (f - (a.frag - 1) / 2) * 60 + (Math.random() - 0.5) * 30,
            vy: 80 + Math.random() * 60, t: p.t, ammo: a, owner: p.owner,
            bounces: 0, split: true, crawl: false, trail: [], child: true
          });
        }
        S.shots.splice(i, 1);
        continue;
      }

      if (p.x < -100 || p.x > W + 100 || p.y < -160 || p.y > H + 160 || p.t > 12) {
        S.shots.splice(i, 1);
        continue;
      }

      var ec = S.cannons[1 - p.owner];
      if (Math.hypot(p.x - ec.x, p.y - ec.y) < 30) {
        explode(p, p.x, p.y);
        S.shots.splice(i, 1);
        continue;
      }

      var hitTop = p.y < topAt(p.x), hitBot = p.y > botAt(p.x);
      if ((hitTop || hitBot) && !(a.pierce && p.t < a.pierce)) {
        if (p.bounces > 0) {
          p.bounces--;
          if (hitTop) { p.y = topAt(p.x) + 2; p.vy = Math.abs(p.vy) * 0.62; }
          else { p.y = botAt(p.x) - 2; p.vy = -Math.abs(p.vy) * 0.62; }
          p.vx *= 0.82;
          continue;
        }
        if (a.crawler) {
          p.crawl = true;
          p.surface = hitTop ? 'top' : 'bot';
          p.y = hitTop ? topAt(p.x) + 4 : botAt(p.x) - 4;
          continue;
        }
        explode(p, p.x, p.y);
        S.shots.splice(i, 1);
      }
    }

    if (S.phase === 'fly' && S.shots.length === 0 && !S.pendingEnd) {
      S.pendingEnd = true;
      setTimeout(function () {
        S.pendingEnd = false;
        if (S.phase === 'over') return;
        endTurn();
      }, 650);
    }
  }

  function explode(p, x, y) {
    var a = p.ammo;
    var r = a.blast || 30;
    for (var i = 0; i < 22; i++) {
      var ang = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 260;
      S.parts.push({
        x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60,
        life: 0.45 + Math.random() * 0.5, max: 0.95, size: 2 + Math.random() * 4,
        color: a.c, g: 520
      });
    }
    S.parts.push({ x: x, y: y, vx: 0, vy: 0, life: 0.35, max: 0.35, size: r * 0.9, color: '#ffd166', g: 0, flash: true });

    var enemy = S.cannons[1 - p.owner];
    var d = Math.hypot(enemy.x - x, enemy.y - y);
    if (d < r + 24 && a.dmg > 0) {
      var dmg = a.oneHit ? 100 : Math.round(a.dmg * Math.max(0.4, 1 - d / (r + 60)));
      damage(1 - p.owner, dmg, a.c);
      if (a.fire) S.fires.push({ x: x, y: y, r: r * 0.75, turns: a.fire });
      if (a.freeze) S.fx.freeze[1 - p.owner] = a.freeze;
      if (a.emp) S.fx.emp[1 - p.owner] = a.emp;
      if (a.poison) S.fx.poison[1 - p.owner] = a.poison;
    }
    if (a.fire) S.fires.push({ x: x, y: y, r: r * 0.75, turns: a.fire });
    if (a.smoke) {
      S.fx.smoke[1 - p.owner] = a.smoke;
      for (var k = 0; k < 9; k++) {
        S.parts.push({
          x: x + (Math.random() - 0.5) * 70, y: y + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30,
          life: 1.6 + Math.random(), max: 2.4, size: 18 + Math.random() * 20,
          color: 'rgba(200,210,220,.55)', g: 0, smoke: true
        });
      }
    }
    if (S.hp[0] <= 0 || S.hp[1] <= 0) gameOver(S.hp[0] <= 0 ? 1 : 0);
  }

  function damage(idx, dmg, color) {
    if (S.phase === 'over') return;
    S.hp[idx] = Math.max(0, S.hp[idx] - dmg);
    var c = S.cannons[idx];
    S.floats.push({ x: c.x, y: c.y + (idx === 0 ? 0 : 0), text: '-' + dmg, color: color || '#fff', life: 1.1 });
    updateHud();
  }

  function endTurn() {
    if (S.phase === 'over') return;
    if (S.hp[0] <= 0 || S.hp[1] <= 0) return;
    if (S.fx.smoke[S.turn] > 0) S.fx.smoke[S.turn]--;
    S.turn = 1 - S.turn;
    startTurn();
  }

  function gameOver(winner) {
    if (S.phase === 'over') return;
    S.phase = 'over';
    S.shots = [];
    S.charging = false;
    chargeWrap.classList.remove('on');
    fireBtn.disabled = true;
    S.wins[winner]++;
    scoreEls[winner].textContent = String(S.wins[winner]);
    var name = winner === 0 ? 'الأزرق' : 'الأحمر';
    overBig.textContent = 'فاز ' + name;
    overSub.textContent = (S.wins[0] + S.wins[1]) + ' جولات — ' + S.wins[0] + ' : ' + S.wins[1];
    setTimeout(function () { over.classList.remove('hide'); }, 850);
  }

  function updateHud() {
    hpEls[0].style.width = S.hp[0] + '%';
    hpEls[1].style.width = S.hp[1] + '%';
    scoreEls[0].textContent = String(S.wins[0]);
    scoreEls[1].textContent = String(S.wins[1]);
    var w = S.wind;
    windVal.textContent = String(Math.abs(w));
    windArrow.textContent = Math.abs(w) < 3 ? '·' : (w > 0 ? '→' : '←');
  }

  /* ---------------- drawing ---------------- */
  function drawScene() {
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#4a6a85');
    sky.addColorStop(1, '#3b5872');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // stars / haze
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    for (var i = 0; i < 26; i++) {
      var sx = (i * 97 % W), sy = (i * 61 % H);
      ctx.fillRect(sx, sy, 2, 2);
    }

    // top ground (ceiling) and bottom ground (floor)
    drawGround(topY, true);
    drawGround(botY, false);

    // fires
    for (var f = 0; f < S.fires.length; f++) {
      var fi = S.fires[f];
      var t = performance.now() / 150;
      for (var k = 0; k < 5; k++) {
        var fx = fi.x + (k - 2) * (fi.r / 2.6);
        var hgt = 12 + Math.sin(t + k * 1.7) * 7;
        ctx.beginPath();
        ctx.moveTo(fx - 7, fi.y);
        ctx.quadraticCurveTo(fx, fi.y - hgt * 1.8, fx + 7, fi.y);
        ctx.fillStyle = k % 2 ? '#ff7b3c' : '#ffb703';
        ctx.fill();
      }
    }

    drawCannon(0);
    drawCannon(1);

    // aim arc
    if (S.phase === 'aim' && !S.busy) {
      var ammo = AMMO[S.sel];
      var pw = Math.max(4, S.power);
      var sim = simulate(S.turn, S.angle, pw, ammo, 3.2);
      ctx.save();
      ctx.strokeStyle = 'rgba(253,246,236,.8)';
      ctx.lineWidth = 3;
      ctx.setLineDash([3, 8]);
      ctx.beginPath();
      for (var q = 0; q < sim.pts.length; q += 2) {
        if (q === 0) ctx.moveTo(sim.pts[0], sim.pts[1]);
        else ctx.lineTo(sim.pts[q], sim.pts[q + 1]);
      }
      ctx.stroke();
      ctx.restore();

      // charge ring at the muzzle
      if (S.charging) {
        var m = muzzle(S.turn);
        ctx.save();
        ctx.strokeStyle = 'rgba(23,28,38,.6)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = S.power > 75 ? '#e8554a' : (S.power > 45 ? '#ffc93c' : '#7fd1a6');
        ctx.beginPath();
        ctx.arc(m.x, m.y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (S.power / 100));
        ctx.stroke();
        ctx.fillStyle = '#fdf6ec';
        ctx.font = '900 15px "SF Arabic",Tahoma,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(Math.round(S.power) + '%', m.x, m.y + 5);
        ctx.restore();
      }
    }

    for (var s = 0; s < S.shots.length; s++) drawShot(S.shots[s]);

    for (var pi = 0; pi < S.parts.length; pi++) {
      var pa = S.parts[pi];
      var k2 = Math.max(0, pa.life / pa.max);
      ctx.save();
      ctx.globalAlpha = pa.flash ? k2 * 0.85 : k2;
      ctx.fillStyle = pa.color;
      ctx.beginPath();
      ctx.arc(pa.x, pa.y, pa.size * (pa.flash ? (2 - k2) : k2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (var fi2 = 0; fi2 < S.floats.length; fi2++) {
      var fl = S.floats[fi2];
      ctx.save();
      ctx.globalAlpha = Math.min(1, fl.life);
      ctx.fillStyle = fl.color;
      ctx.font = '900 22px "SF Arabic",Tahoma,sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y - 40);
      ctx.fillText(fl.text, fl.x, fl.y - 40);
      ctx.restore();
    }

    if (S.fx.smoke[S.turn] > 0 && S.phase === 'aim') {
      var side = S.turn === 0 ? 1 : 0;
      var cs = S.cannons[side];
      ctx.save();
      ctx.globalAlpha = 0.92;
      for (var m2 = 0; m2 < 7; m2++) {
        var ang2 = m2 / 7 * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cs.x + Math.cos(ang2) * 26, cs.y + Math.sin(ang2) * 26, 42 + (m2 % 3) * 9, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(90,104,118,.96)';
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawGround(arr, isTop) {
    ctx.beginPath();
    if (isTop) {
      ctx.moveTo(0, -2);
      for (var x = 0; x <= W; x += 3) ctx.lineTo(x, arr[x]);
      ctx.lineTo(W, -2);
    } else {
      ctx.moveTo(0, H + 2);
      for (var x2 = 0; x2 <= W; x2 += 3) ctx.lineTo(x2, arr[x2]);
      ctx.lineTo(W, H + 2);
    }
    ctx.closePath();
    ctx.fillStyle = '#b0735c';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (var x3 = 0; x3 <= W; x3 += 3) {
      if (x3 === 0) ctx.moveTo(x3, arr[x3]); else ctx.lineTo(x3, arr[x3]);
    }
    ctx.stroke();
  }

  function drawCannon(owner) {
    var c = S.cannons[owner];
    var color = owner === 0 ? '#3fc0ea' : '#e8554a';
    var dir = owner === 0 ? 1 : -1;
    var side = S.sideSign(owner);
    var ang = (S.phase === 'aim' && S.turn === owner) ? S.angle : 22;
    var rad = ang * Math.PI / 180;

    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(1.15, 1.15);

    // barrel
    ctx.save();
    var bx = Math.sin(rad) * side;
    var by = Math.cos(rad) * dir;
    ctx.rotate(Math.atan2(by, bx));
    ctx.fillStyle = INK;
    roundRect(0, -9, 46, 18, 9);
    ctx.fill();
    ctx.fillStyle = color;
    roundRect(24, -5, 20, 10, 5);
    ctx.fill();
    ctx.restore();

    // body
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function starPath(r, n) {
    ctx.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var rr = i % 2 ? r * 0.45 : r;
      var a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      var px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawShot(p) {
    var L = LOOK[p.ammo.id] || LOOK.std;
    var sc = p.child ? 0.72 : 1;

    if (p.trail.length > 3) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = L.trail;
      ctx.lineWidth = L.tw * sc;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (var i = 0; i < p.trail.length; i += 2) {
        if (i === 0) ctx.moveTo(p.trail[0], p.trail[1]);
        else ctx.lineTo(p.trail[i], p.trail[i + 1]);
      }
      ctx.stroke();
      ctx.restore();
    }

    var sz = L.size * sc;
    ctx.save();
    ctx.translate(p.x, p.y);
    var ang = Math.atan2(p.vy, p.vx);
    ctx.fillStyle = p.ammo.c;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;

    if (L.shape === 'rocket') {
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(sz * 2, 0); ctx.lineTo(-sz * 1.1, -sz * 0.9);
      ctx.lineTo(-sz * 0.5, 0); ctx.lineTo(-sz * 1.1, sz * 0.9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-sz * 0.9, 0); ctx.lineTo(-sz * 2.4, -sz * 0.55); ctx.lineTo(-sz * 2.4, sz * 0.55);
      ctx.closePath(); ctx.fillStyle = '#ffb703'; ctx.fill();
    } else if (L.shape === 'star') {
      starPath(sz * 1.5, 5); ctx.fill(); ctx.stroke();
    } else if (L.shape === 'bolt') {
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(sz * 1.7, 0); ctx.lineTo(0, -sz); ctx.lineTo(-sz * 0.3, 0);
      ctx.lineTo(-sz * 1.7, sz * 0.8); ctx.lineTo(sz * 0.2, sz * 0.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (L.shape === 'dart') {
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, 0, sz * 2.2, sz * 0.62, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (L.shape === 'puff') {
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(0, 0, sz * 1.25, 0, Math.PI * 2); ctx.fill();
    } else if (L.shape === 'blob') {
      roundRect(-sz, -sz * 0.8, sz * 2, sz * 1.6, 4); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, 0, sz, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------------- loop ---------------- */
  var last = 0;
  function loop(now) {
    if (!last) last = now;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    tickCharge(dt);
    if (S.phase === 'fly') updateShots(dt);

    for (var i = S.parts.length - 1; i >= 0; i--) {
      var p = S.parts[i];
      p.life -= dt;
      if (p.life <= 0) { S.parts.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.99;
    }
    for (var f = S.floats.length - 1; f >= 0; f--) {
      S.floats[f].life -= dt;
      S.floats[f].y -= 34 * dt;
      if (S.floats[f].life <= 0) S.floats.splice(f, 1);
    }

    drawScene();
    requestAnimationFrame(loop);
  }

  /* ---------------- wiring ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('#diffRow button'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('#diffRow button'), function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      S.diff = b.dataset.d;
    });
  });

  $('#playAI').addEventListener('click', function () { newMatch('ai'); });
  $('#playPVP').addEventListener('click', function () { newMatch('pvp'); });
  $('#againBtn').addEventListener('click', function () { newMatch(S.mode, true); });
  $('#menuBtn').addEventListener('click', function () {
    S.phase = 'menu';
    over.classList.add('hide');
    menu.classList.remove('hide');
  });

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', function () { setTimeout(resize, 250); });

  if (location.hash.indexOf('debug') >= 0) {
    window.__cd = S;
    window.__cdBest = function (owner) {
      var ammo = AMMO[S.sel], best = null;
      for (var ang = 4; ang <= 80; ang += 1) {
        for (var pw = 5; pw <= 100; pw += 1) {
          var r = simulate(owner, ang, pw, ammo, 6);
          var t = S.cannons[1 - owner];
          var dd = Math.hypot(r.x - t.x, r.y - t.y);
          if (!best || dd < best.d) best = { d: dd, a: ang, p: pw, x: r.x, y: r.y };
        }
      }
      return best;
    };
    window.__cdFire = function (angle, power) {
      S.angle = angle; S.power = power; syncAim(); fire();
      return { angle: S.angle, power: S.power, phase: S.phase };
    };
  }

  buildStrip();
  resize();
  refreshAmmo();
  updateHud();
  syncAim();
  requestAnimationFrame(loop);
})();
