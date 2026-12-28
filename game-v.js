(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var cvs = $('#c'), ctx = cvs.getContext('2d');
  var field = $('#field');
  var hpEls = [$('#hp0'), $('#hp1')];
  var windVal = $('#windVal');
  var strip = $('#ammoStrip');
  var ammoNameEl = $('#ammoName'), ammoDescEl = $('#ammoDesc');
  var angleVal = $('#angleVal'), powerVal = $('#powerVal');
  var fireBtn = $('#fireBtn');
  var banner = $('#turnBanner');
  var menu = $('#menu'), over = $('#over');
  var overBig = $('#overBig'), overSub = $('#overSub');

  var G = 900;
  var INK = '#171c26';

  /* ------------------------------------------------------------------ */
  /*  AMMO — 20 types                                                    */
  /* ------------------------------------------------------------------ */
  var AMMO = [
    { id: 'std',     name: 'قذيفة عادية',    desc: 'ضرر ٣٠ — مسار عادي',                 c: '#e8554a', dmg: 30,  blast: 34, uses: Infinity },
    { id: 'heavy',   name: 'قذيفة ثقيلة',    desc: 'ضرر ٥٢ — مدى قصير وانفجار كبير',      c: '#8d9aa8', dmg: 52,  blast: 54, grav: 1.55, speed: 0.86, uses: 3 },
    { id: 'cluster', name: 'عنقودية',        desc: 'تنقسم لثلاث قذائف بالجو',             c: '#ffc93c', dmg: 15,  blast: 26, split: 3, uses: 3 },
    { id: 'bounce',  name: 'نطاطة',          desc: 'تتنطط على الأرض ٣ مرات',              c: '#7fd1a6', dmg: 20,  blast: 28, bounces: 3, uses: 3 },
    { id: 'homing',  name: 'موجهة',          desc: 'تلتف نحو مدفع العدو',                 c: '#b892ff', dmg: 24,  blast: 30, homing: 260, speed: 0.92, uses: 3 },
    { id: 'smoke',   name: 'دخان',           desc: 'تحجب الرؤية عن العدو دور كامل',       c: '#9aa8b4', dmg: 0,   blast: 18, smoke: 1, uses: 3 },
    { id: 'napalm',  name: 'نابالم',         desc: 'نار على الأرض ٣ أدوار',               c: '#ff7b3c', dmg: 12,  blast: 34, fire: 3, uses: 3 },
    { id: 'ice',     name: 'ثلجية',          desc: 'تجمّد العدو دور كامل',                c: '#8fd8ff', dmg: 10,  blast: 30, freeze: 1, uses: 3 },
    { id: 'double',  name: 'مزدوجة',         desc: 'طلقتين ورا بعض',                      c: '#ff9bb3', dmg: 17,  blast: 26, multi: 2, uses: 3 },
    { id: 'rocket',  name: 'صاروخ',          desc: 'سريع ومدى طويل، الريح ما تأثر عليه',  c: '#ffd166', dmg: 26,  blast: 28, speed: 1.85, grav: 0.38, wind: 0.15, uses: 3 },
    { id: 'golden',  name: 'الذهبية',        desc: 'تقتل بضربة وحدة — مرة بالمبارزة',      c: '#ffcf33', dmg: 100, blast: 30, oneHit: true, uses: 1 },
    { id: 'pierce',  name: 'خارقة',          desc: 'تخترق التل وتطلع من الجهة الثانية',    c: '#c9d6df', dmg: 34,  blast: 30, pierce: 1.1, uses: 3 },
    { id: 'frag',    name: 'شظايا',          desc: 'تنفجر بالجو وتنزل شظايا',             c: '#ff8b6b', dmg: 7,   blast: 22, frag: 5, uses: 3 },
    { id: 'emp',     name: 'كهرومغناطيسية',  desc: 'تضعّف قوة ضرب العدو دوره الجاي',      c: '#4dd0e1', dmg: 12,  blast: 30, emp: 1, uses: 3 },
    { id: 'meteor',  name: 'نيزك',           desc: 'قوس عالي وضرر ٤٢',                   c: '#ff5c39', dmg: 42,  blast: 44, grav: 1.25, speed: 1.05, uses: 2 },
    { id: 'lob',     name: 'قافزة',          desc: 'قوس عالي، الريح ما تأثر عليها',       c: '#9be564', dmg: 30,  blast: 30, grav: 1.4, wind: 0, uses: 3 },
    { id: 'crawler', name: 'دودة أرضية',     desc: 'تزحف على الأرض لحد العدو',            c: '#c58a5a', dmg: 22,  blast: 26, crawler: true, uses: 3 },
    { id: 'gas',     name: 'غاز',            desc: 'تسميم ٦ ضرر لثلاث أدوار',             c: '#b7e778', dmg: 8,   blast: 34, poison: 3, uses: 3 },
    { id: 'triple',  name: 'ثلاثية',         desc: 'ثلاث قذائف متفرقة',                   c: '#ffb703', dmg: 12,  blast: 22, multi: 3, uses: 3 },
    { id: 'thunder', name: 'رعدية',          desc: 'صاعقة على منطقة واسعة',               c: '#ffe066', dmg: 28,  blast: 72, uses: 2 }
  ];
  var AI_IDS = AMMO.map(function (a) { return a.id; });

  /* ------------------------------------------------------------------ */
  /*  State                                                             */
  /* ------------------------------------------------------------------ */
  var W = 0, H = 0, SW = 0, SH = 0, DPR = 1;
  var heights = null, terrain = null;
  var seedA = 1, seedB = 2;

  var S = {
    phase: 'menu',          // menu | aim | fly | over
    mode: 'ai',             // ai | pvp
    diff: 'mid',
    turn: 0,
    hp: [100, 100],
    counts: [{}, {}],
    sel: 0,
    angle: 45,
    power: 62,
    wind: 0,
    fx: { freeze: [0, 0], poison: [0, 0], emp: [0, 0], smoke: [0, 0] },
    fires: [],
    shots: [],
    parts: [],
    floats: [],
    cannons: [{ x: 0, y: 0 }, { x: 0, y: 0 }],
    aiming: false,
    busy: false
  };

  var DIFF = {
    easy: { windMax: 14, errA: 15, errP: 15, delay: 1500, label: 'سهل' },
    mid:  { windMax: 45, errA: 4.5, errP: 4.5, delay: 850, label: 'متوسط' },
    hard: { windMax: 85, errA: 0.7, errP: 0.9, delay: 420, label: 'صعب' }
  };

  /* ------------------------------------------------------------------ */
  /*  Icons                                                             */
  /* ------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------ */
  /*  Terrain                                                           */
  /* ------------------------------------------------------------------ */
  function resize() {
    var r = field.getBoundingClientRect();
    SW = Math.max(1, Math.round(r.width));
    SH = Math.max(1, Math.round(r.height));
    W = SH;   // world long axis (screen vertical)
    H = SW;   // world short axis (screen horizontal)
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = Math.round(SW * DPR);
    cvs.height = Math.round(SH * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildTerrain();
  }

  function buildTerrain() {
    terrain = new Float32Array(W + 2);
    var base = H * 0.72;
    for (var x = 0; x <= W + 1; x++) {
      var t = x / W;
      var y = base
        + Math.sin(t * Math.PI * 2.2 + seedA) * H * 0.035
        + Math.sin(t * Math.PI * 5.5 + seedB) * H * 0.014;
      var l = Math.exp(-Math.pow((t - 0.15) / 0.20, 2)) * H * 0.18;
      var rr = Math.exp(-Math.pow((t - 0.85) / 0.20, 2)) * H * 0.18;
      var mid = Math.exp(-Math.pow((t - 0.5) / 0.22, 2)) * H * 0.14;
      y = y - l - rr + mid * 0.75;
      terrain[x] = Math.max(H * 0.30, Math.min(H - 4, y));
    }
    S.cannons[0] = { x: Math.round(W * 0.15), y: 0 };
    S.cannons[1] = { x: Math.round(W * 0.85), y: 0 };
    S.cannons[0].y = terrainY(S.cannons[0].x);
    S.cannons[1].y = terrainY(S.cannons[1].x);
  }

  function terrainY(x) {
    if (!terrain) return H * 0.8;
    var i = Math.max(0, Math.min(W, Math.round(x)));
    return terrain[i];
  }

  /* ------------------------------------------------------------------ */
  /*  Ammo strip                                                        */
  /* ------------------------------------------------------------------ */
  function buildStrip() {
    strip.innerHTML = '';
    AMMO.forEach(function (a, i) {
      var d = document.createElement('button');
      d.className = 'ammo';
      d.dataset.i = i;
      d.innerHTML = icon(a.id, a.c) + '<span class="an">' + a.name + '</span><span class="ct">0</span>';
      d.addEventListener('click', function () { pick(i); });
      strip.appendChild(d);
    });
    strip.scrollLeft = strip.scrollWidth;
  }

  function pick(i) {
    if (S.phase !== 'aim') return;
    var a = AMMO[i];
    var left = S.counts[S.turn][a.id];
    if (!left) return;
    S.sel = i;
    refreshAmmo();
    var el = strip.children[i];
    if (el && el.scrollIntoView) el.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  function refreshAmmo() {
    var counts = S.counts[S.turn] || {};
    Array.prototype.forEach.call(strip.children, function (el, i) {
      var a = AMMO[i];
      var n = counts[a.id] || 0;
      el.classList.toggle('sel', i === S.sel && n > 0);
      el.classList.toggle('dead', n <= 0);
      el.querySelector('.ct').textContent = (n === Infinity || n > 90) ? '∞' : n;
    });
    var cur = AMMO[S.sel];
    if (!counts[cur.id]) {
      for (var k = 0; k < AMMO.length; k++) { if (counts[AMMO[k].id]) { S.sel = k; break; } }
      cur = AMMO[S.sel];
    }
    ammoNameEl.textContent = cur.name;
    ammoDescEl.textContent = cur.desc;
  }

  /* ------------------------------------------------------------------ */
  /*  Match lifecycle                                                   */
  /* ------------------------------------------------------------------ */
  function newMatch(mode) {
    S.mode = mode;
    S.phase = 'aim';
    S.hp = [100, 100];
    S.turn = 0;
    S.sel = 0;
    S.fires = [];
    S.shots = [];
    S.parts = [];
    S.floats = [];
    S.aiming = false;
    S.busy = false;
    S.fx = { freeze: [0, 0], poison: [0, 0], emp: [0, 0], smoke: [0, 0] };
    S.counts = [{}, {}];
    AMMO.forEach(function (a) {
      S.counts[0][a.id] = a.uses;
      S.counts[1][a.id] = a.uses;
    });
    seedA = Math.random() * 6.28;
    seedB = Math.random() * 6.28;
    var d = DIFF[S.diff];
    S.wind = Math.round((Math.random() * 2 - 1) * d.windMax);
    S.angle = 45; S.power = 64; syncAim();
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
    S.aiming = false;
    fireBtn.disabled = false;

    // damage over time
    var dot = 0;
    for (var i = S.fires.length - 1; i >= 0; i--) {
      var f = S.fires[i];
      if (Math.abs(f.x - S.cannons[p].x) < f.r + 14) dot += 7;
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
      setTimeout(function () {
        S.busy = false;
        S.turn = 1 - S.turn;
        startTurn();
      }, 1400);
      return;
    }

    updateHud();
    refreshAmmo();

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
    bannerT = setTimeout(function () { banner.classList.remove('on'); }, 1800);
  }

  /* ------------------------------------------------------------------ */
  /*  Firing                                                            */
  /* ------------------------------------------------------------------ */
  function launch(angle, power, ammo, owner) {
    var dir = owner === 0 ? 1 : -1;
    var c = S.cannons[owner];
    var a = angle * Math.PI / 180;
    var v = (170 + power * 4.8) * (ammo.speed || 1);
    var count = ammo.multi || 1;
    for (var i = 0; i < count; i++) {
      var off = (i - (count - 1) / 2) * 3.2;
      var aa = (angle + off) * Math.PI / 180;
      S.shots.push({
        x: c.x + dir * 26, y: c.y - 40,
        vx: dir * Math.cos(aa) * v, vy: -Math.sin(aa) * v,
        t: 0, ammo: ammo, owner: owner,
        bounces: ammo.bounces || 0,
        split: false, crawl: false, trail: [], dead: false
      });
    }
    // muzzle flash
    for (var k = 0; k < 10; k++) {
      S.parts.push({
        x: c.x + dir * 26, y: c.y - 34,
        vx: dir * (60 + Math.random() * 200), vy: (Math.random() - 0.6) * 160,
        life: 0.35 + Math.random() * 0.2, max: 0.55, size: 3 + Math.random() * 3,
        color: '#ffd166', g: 300
      });
    }
  }

  function fire() {
    if (S.phase !== 'aim' || S.busy) return;
    var a = AMMO[S.sel];
    if (!S.counts[S.turn][a.id]) return;
    if (S.counts[S.turn][a.id] !== Infinity) S.counts[S.turn][a.id]--;
    var pw = S.power;
    if (S.fx.emp[S.turn] > 0) { pw *= 0.65; S.fx.emp[S.turn]--; }
    S.phase = 'fly';
    S.aiming = false;
    fireBtn.disabled = true;
    launch(S.angle, pw, a, S.turn);
    refreshAmmo();
  }

  /* ------------------------------------------------------------------ */
  /*  Simulation helper (preview + AI)                                  */
  /* ------------------------------------------------------------------ */
  function simulate(angle, power, ammo, owner, maxT) {
    var dir = owner === 0 ? 1 : -1;
    var c = S.cannons[owner];
    var a = angle * Math.PI / 180;
    var v = (170 + power * 4.8) * (ammo.speed || 1);
    var x = c.x + dir * 26, y = c.y - 40;
    var vx = dir * Math.cos(a) * v, vy = -Math.sin(a) * v, t = 0;
    var pts = [];
    var windF = ammo.wind === undefined ? 1 : ammo.wind;
    while (t < (maxT || 7)) {
      var dt = 0.02;
      vy += G * (ammo.grav || 1) * dt;
      vx += S.wind * windF * dt;
      if (ammo.homing) {
        var e = S.cannons[1 - owner];
        vx += Math.sign(e.x - x) * ammo.homing * dt;
      }
      x += vx * dt; y += vy * dt; t += dt;
      pts.push(x, y);
      if (x < -80 || x > W + 80 || y > H + 120) break;
      if (y >= terrainY(x) && !(ammo.pierce && t < ammo.pierce)) break;
    }
    return { pts: pts, x: x, y: y };
  }

  /* ------------------------------------------------------------------ */
  /*  AI                                                                */
  /* ------------------------------------------------------------------ */
  function aiTurn() {
    if (S.phase === 'over') return;
    var d = DIFF[S.diff];
    // choose ammo: prefer something with uses left, favour damage when close
    var avail = [];
    for (var i = 0; i < AMMO.length; i++) {
      if (S.counts[1][AMMO[i].id]) avail.push(i);
    }
    var pickIdx = avail[Math.floor(Math.random() * avail.length)];
    if (S.hp[0] <= 35 && S.counts[1].golden) pickIdx = AMMO.findIndex(function (a) { return a.id === 'golden'; });
    S.sel = pickIdx;
    var ammo = AMMO[pickIdx];

    // search best shot
    var best = null;
    for (var ang = 28; ang <= 72; ang += 4) {
      for (var pw = 20; pw <= 100; pw += 2) {
        var r = simulate(ang, pw, ammo, 1, 6);
        var dist = Math.hypot(r.x - S.cannons[0].x, (r.y - S.cannons[0].y));
        if (!best || dist < best.d) best = { d: dist, a: ang, p: pw };
      }
    }
    var ang2 = best.a + (Math.random() * 2 - 1) * d.errA;
    var pw2 = best.p + (Math.random() * 2 - 1) * d.errP;
    ang2 = Math.max(8, Math.min(84, ang2));
    pw2 = Math.max(12, Math.min(100, pw2));

    S.angle = ang2; S.power = pw2;
    refreshAmmo();
    syncAim();

    // animate the aim then fire
    var t0 = performance.now(), dur = 420;
    (function anim() {
      if (S.phase === 'over') return;
      if (performance.now() - t0 < dur) { requestAnimationFrame(anim); return; }
      S.phase = 'aim';
      S.busy = false;
      fire();
    })();
  }

  /* ------------------------------------------------------------------ */
  /*  Projectile updates                                                */
  /* ------------------------------------------------------------------ */
  function updateShots(dt) {
    for (var i = S.shots.length - 1; i >= 0; i--) {
      var p = S.shots[i];
      var a = p.ammo;
      var windF = a.wind === undefined ? 1 : a.wind;
      p.t += dt;

      if (p.crawl) {
        var dir = p.owner === 0 ? 1 : -1;
        p.x += dir * 165 * dt;
        p.y = terrainY(p.x) - 5;
        var enemy = S.cannons[1 - p.owner];
        if (Math.abs(p.x - enemy.x) < 30) { explode(p, p.x, p.y); }
        else if (p.x < -40 || p.x > W + 40) { S.shots.splice(i, 1); }
        continue;
      }

      p.vy += G * (a.grav || 1) * dt;
      p.vx += S.wind * windF * dt;

      if (a.homing) {
        var e = S.cannons[1 - p.owner];
        p.vx += Math.sign(e.x - p.x) * a.homing * dt;
        p.vy += Math.sign((e.y - 30) - p.y) * a.homing * 0.25 * dt;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.trail.push(p.x, p.y);
      if (p.trail.length > 70) p.trail.splice(0, 2);

      // split at apex
      if (a.split && !p.split && p.vy > 0 && p.t > 0.25) {
        p.split = true;
        for (var k = 0; k < a.split; k++) {
          S.shots.push({
            x: p.x, y: p.y,
            vx: p.vx + (k - (a.split - 1) / 2) * 70,
            vy: p.vy - 40,
            t: p.t, ammo: a, owner: p.owner, bounces: 0, split: true,
            crawl: false, trail: [], dead: false, child: true
          });
        }
        S.shots.splice(i, 1);
        continue;
      }

      // frag burst
      if (a.frag && !p.split && p.vy > 0 && p.t > 0.3) {
        p.split = true;
        for (var f = 0; f < a.frag; f++) {
          S.shots.push({
            x: p.x, y: p.y,
            vx: (f - (a.frag - 1) / 2) * 55 + (Math.random() - 0.5) * 30,
            vy: 90 + Math.random() * 60,
            t: p.t, ammo: a, owner: p.owner, bounces: 0, split: true,
            crawl: false, trail: [], dead: false, child: true
          });
        }
        S.shots.splice(i, 1);
        continue;
      }

      // out of bounds
      if (p.x < -100 || p.x > W + 100 || p.y > H + 150 || p.t > 12) {
        S.shots.splice(i, 1);
        continue;
      }

      // hit enemy cannon
      var ec = S.cannons[1 - p.owner];
      if (Math.hypot(p.x - ec.x, p.y - (ec.y - 26)) < 32) {
        explode(p, p.x, p.y);
        S.shots.splice(i, 1);
        continue;
      }

      // terrain
      if (p.y >= terrainY(p.x) && !(a.pierce && p.t < a.pierce)) {
        if (p.bounces > 0) {
          p.bounces--;
          p.y = terrainY(p.x) - 2;
          p.vy = -Math.abs(p.vy) * 0.58;
          p.vx *= 0.78;
          continue;
        }
        if (a.crawler) { p.crawl = true; p.y = terrainY(p.x) - 5; continue; }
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
      }, 700);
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
    var d = Math.hypot(enemy.x - x, (enemy.y - 26) - y);
    var hit = d < r + 22;
    if (hit && a.dmg > 0) {
      var dmg = a.oneHit ? 100 : Math.round(a.dmg * Math.max(0.4, 1 - d / (r + 60)));
      damage(1 - p.owner, dmg, a.c);
      if (a.fire) S.fires.push({ x: x, r: r * 0.8, turns: a.fire });
      if (a.freeze) S.fx.freeze[1 - p.owner] = a.freeze;
      if (a.emp) S.fx.emp[1 - p.owner] = a.emp;
      if (a.poison) S.fx.poison[1 - p.owner] = a.poison;
    }
    if (a.smoke) {
      S.fx.smoke[1 - p.owner] = a.smoke;
      for (var k = 0; k < 9; k++) {
        S.parts.push({
          x: x + (Math.random() - 0.5) * 70, y: y + (Math.random() - 0.5) * 50,
          vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30,
          life: 1.6 + Math.random(), max: 2.4, size: 16 + Math.random() * 18,
          color: 'rgba(200,210,220,.55)', g: 0, smoke: true
        });
      }
    }
    if (a.fire) {
      S.fires.push({ x: x, r: r * 0.8, turns: a.fire });
    }
    if (S.hp[0] <= 0 || S.hp[1] <= 0) gameOver(S.hp[0] <= 0 ? 1 : 0);
  }

  function damage(idx, dmg, color) {
    if (S.phase === 'over') return;
    S.hp[idx] = Math.max(0, S.hp[idx] - dmg);
    var c = S.cannons[idx];
    S.floats.push({ x: c.x, y: c.y - 70, text: '-' + dmg, color: color || '#fff', life: 1.1 });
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
    fireBtn.disabled = true;
    var name = winner === 0 ? 'الأزرق' : 'الأحمر';
    overBig.textContent = 'فاز ' + name;
    overSub.textContent = S.mode === 'ai'
      ? (winner === 0 ? 'غلبت الكمبيوتر 👏' : 'الكمبيوتر غلبك — جرّب مرة ثانية')
      : 'خلصت المبارزة';
    setTimeout(function () { over.classList.remove('hide'); }, 900);
  }

  function updateHud() {
    hpEls[0].style.width = S.hp[0] + '%';
    hpEls[1].style.width = S.hp[1] + '%';
    var w = S.wind;
    windVal.textContent = (w > 0 ? '→ ' : w < 0 ? '← ' : '· ') + Math.abs(w);
  }

  /* ------------------------------------------------------------------ */
  /*  Aiming input                                                      */
  /* ------------------------------------------------------------------ */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function syncAim() {
    angleVal.textContent = Math.round(S.angle) + '\u00b0';
    powerVal.textContent = Math.round(S.power) + '%';
  }

  var drag = null;

  cvs.addEventListener('pointerdown', function (e) {
    if (S.phase !== 'aim' || S.busy) return;
    if (e.isPrimary === false) return;
    var r = cvs.getBoundingClientRect();
    var px = e.clientX - r.left, py = e.clientY - r.top;
    drag = { x: py, y: SW - px, a0: S.angle, p0: S.power };
    S.aiming = true;
    e.preventDefault();
  }, { passive: false });

  cvs.addEventListener('pointermove', function (e) {
    if (!drag || S.phase !== 'aim') return;
    var r = cvs.getBoundingClientRect();
    var x = e.clientY - r.top, y = SW - (e.clientX - r.left);
    var dir = S.turn === 0 ? 1 : -1;
    var dy = drag.y - y;
    var dx = (x - drag.x) * dir;
    S.angle = clamp(drag.a0 + dy * 0.5, 6, 86);
    S.power = clamp(drag.p0 + dx * 0.6, 10, 100);
    syncAim();
    e.preventDefault();
  }, { passive: false });

  function endAim(e) {
    if (!drag) return;
    drag = null;
    S.aiming = false;
    if (e && e.preventDefault) e.preventDefault();
  }
  cvs.addEventListener('pointerup', endAim);
  cvs.addEventListener('pointercancel', endAim);
  window.addEventListener('pointerup', endAim);

  Array.prototype.forEach.call(document.querySelectorAll('.pm'), function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (S.phase !== 'aim' || S.busy) return;
      var d = parseInt(b.dataset.d, 10);
      if (b.dataset.k === 'angle') S.angle = clamp(S.angle + d * 2, 6, 86);
      else S.power = clamp(S.power + d * 4, 10, 100);
      syncAim();
    });
  });

  document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });

  /* ------------------------------------------------------------------ */
  /*  Rendering                                                         */
  /* ------------------------------------------------------------------ */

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

  function drawScene() {
    ctx.save();
    ctx.translate(SW, 0);
    ctx.rotate(Math.PI / 2);
    // sky
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#4a6a85');
    sky.addColorStop(1, '#3b5872');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // clouds
    ctx.fillStyle = 'rgba(255,255,255,.07)';
    cloud(W * 0.22, H * 0.16, 1.1);
    cloud(W * 0.68, H * 0.10, 0.85);
    cloud(W * 0.5, H * 0.26, 0.7);

    // ground
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x = 0; x <= W; x += 3) ctx.lineTo(x, terrainY(x));
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = '#b0735c';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (var x2 = 0; x2 <= W; x2 += 3) {
      if (x2 === 0) ctx.moveTo(x2, terrainY(x2)); else ctx.lineTo(x2, terrainY(x2));
    }
    ctx.stroke();

    // fire patches
    for (var i = 0; i < S.fires.length; i++) {
      var f = S.fires[i];
      var t = performance.now() / 160;
      for (var k = 0; k < 5; k++) {
        var fx = f.x + (k - 2) * (f.r / 2.6);
        var hgt = 12 + Math.sin(t + k * 1.7) * 7;
        ctx.beginPath();
        ctx.moveTo(fx - 7, terrainY(fx));
        ctx.quadraticCurveTo(fx, terrainY(fx) - hgt * 1.8, fx + 7, terrainY(fx));
        ctx.fillStyle = k % 2 ? '#ff7b3c' : '#ffb703';
        ctx.fill();
      }
    }

    // cannons
    drawCannon(S.cannons[0], '#3fc0ea', S.phase === 'aim' && S.turn === 0 ? S.angle : 40, 1);
    drawCannon(S.cannons[1], '#e8554a', S.phase === 'aim' && S.turn === 1 ? S.angle : 40, -1);

    // aim readout
    if (S.phase === 'aim' && !S.busy) {
      var cc = S.cannons[S.turn];
      ctx.save();
      ctx.translate(cc.x, cc.y - 76);
      ctx.rotate(-Math.PI / 2);
      ctx.font = '900 26px "SF Arabic",Tahoma,sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(23,28,38,.9)';
      ctx.fillStyle = '#fdf6ec';
      var aTxt = Math.round(S.angle) + '\u00b0';
      var pTxt = Math.round(S.power) + '%';
      ctx.strokeText(aTxt, 0, -26);
      ctx.fillText(aTxt, 0, -26);
      ctx.strokeText(pTxt, 0, 26);
      ctx.fillText(pTxt, 0, 26);
      ctx.restore();
    }

    // aim preview
    if (S.phase === 'aim' && !S.busy && S.fx.smoke[S.turn] === 0) {
      var ammo = AMMO[S.sel];
      var pw = S.fx.emp[S.turn] > 0 ? S.power * 0.65 : S.power;
      var sim = simulate(S.angle, pw, ammo, S.turn, 0.8);
      ctx.save();
      ctx.strokeStyle = 'rgba(253,246,236,.8)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([3, 8]);
      ctx.beginPath();
      for (var q = 0; q < sim.pts.length; q += 2) {
        if (q === 0) ctx.moveTo(sim.pts[0], sim.pts[1]);
        else ctx.lineTo(sim.pts[q], sim.pts[q + 1]);
      }
      ctx.stroke();
      ctx.restore();
    }

    // projectiles
    for (var s = 0; s < S.shots.length; s++) drawShot(S.shots[s]);

    // particles
    for (var i2 = 0; i2 < S.parts.length; i2++) {
      var pa = S.parts[i2];
      var k2 = Math.max(0, pa.life / pa.max);
      ctx.save();
      ctx.globalAlpha = pa.flash ? k2 * 0.85 : k2;
      ctx.fillStyle = pa.color;
      ctx.beginPath();
      ctx.arc(pa.x, pa.y, pa.size * (pa.flash ? (2 - k2) : k2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // floating damage
    for (var i3 = 0; i3 < S.floats.length; i3++) {
      var fl = S.floats[i3];
      ctx.save();
      ctx.globalAlpha = Math.min(1, fl.life);
      ctx.translate(fl.x, fl.y);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = fl.color;
      ctx.font = '900 24px "SF Arabic",Tahoma,sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, 0, 0);
      ctx.fillText(fl.text, 0, 0);
      ctx.restore();
    }

    // smoke over the enemy half when blinded
    var blinded = S.fx.smoke[S.turn] > 0;
    if (blinded && S.phase === 'aim') {
      var side = S.turn === 0 ? 1 : 0;
      var cxs = S.cannons[side].x;
      ctx.save();
      ctx.globalAlpha = 0.92;
      for (var m = 0; m < 7; m++) {
        var ang2 = m / 7 * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cxs + Math.cos(ang2) * 30, S.cannons[side].y - 40 + Math.sin(ang2) * 26,
                46 + (m % 3) * 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(90,104,118,.96)';
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function cloud(x, y, sc) {
    ctx.beginPath();
    ctx.arc(x, y, 26 * sc, 0, Math.PI * 2);
    ctx.arc(x + 30 * sc, y + 6 * sc, 20 * sc, 0, Math.PI * 2);
    ctx.arc(x - 30 * sc, y + 8 * sc, 17 * sc, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCannon(c, color, angle, dir) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(1.2, 1.2);

    // barrel
    ctx.save();
    ctx.translate(0, -22);
    ctx.rotate(dir === 1 ? -angle * Math.PI / 180 : angle * Math.PI / 180);
    ctx.fillStyle = INK;
    roundRect(dir === 1 ? -4 : -38, -9, 42, 18, 9);
    ctx.fill();
    ctx.fillStyle = color;
    roundRect(dir === 1 ? 16 : -34, -5, 18, 10, 5);
    ctx.fill();
    ctx.restore();

    // base
    ctx.beginPath();
    ctx.arc(0, 0, 20, Math.PI, 0);
    ctx.lineTo(20, 4);
    ctx.lineTo(-20, 4);
    ctx.closePath();
    ctx.fillStyle = INK;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -2, 11, 0, Math.PI * 2);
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

  /* ------------------------------------------------------------------ */
  /*  Loop                                                              */
  /* ------------------------------------------------------------------ */
  var last = 0;
  function loop(now) {
    if (!last) last = now;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;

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
      S.floats[f].y -= 42 * dt;
      if (S.floats[f].life <= 0) S.floats.splice(f, 1);
    }

    drawScene();
    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------ */
  /*  Wiring                                                            */
  /* ------------------------------------------------------------------ */
  Array.prototype.forEach.call(document.querySelectorAll('#diffRow button'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('#diffRow button'), function (x) {
        x.classList.remove('on');
      });
      b.classList.add('on');
      S.diff = b.dataset.d;
    });
  });

  $('#playAI').addEventListener('click', function () { newMatch('ai'); });
  $('#playPVP').addEventListener('click', function () { newMatch('pvp'); });
  fireBtn.addEventListener('click', fire);
  $('#againBtn').addEventListener('click', function () { newMatch(S.mode); });
  $('#menuBtn').addEventListener('click', function () {
    S.phase = 'menu';
    over.classList.add('hide');
    menu.classList.remove('hide');
  });

  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', function () { setTimeout(resize, 250); });

  if (location.hash.indexOf('debug') >= 0) { window.__cd = S; window.__cdAmmo = AMMO; }

  buildStrip();
  resize();
  refreshAmmo();
  updateHud();
  requestAnimationFrame(loop);
})();
