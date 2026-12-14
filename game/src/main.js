// Dawncatch Lake - game state, input, and the cast / hook / reel loop.
// Title -> aim -> charge -> cast -> wait -> hook -> reel -> catch card,
// with a shop, a log book, weather, and a day that runs dawn to dusk.

var DC = window.DC = window.DC || {};

(function () {
  var params = new URLSearchParams(window.location.search);
  var shotName = params.get('shot');
  var seed = parseInt(params.get('seed') || '20261213', 10);
  var rng = DC.makeRng(seed);
  function rand(a, b) { return a + rng() * (b - a); }
  function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }

  var canvas = document.getElementById('lake');
  var ctx = canvas.getContext('2d');

  var S = {
    mode: 'title', overlay: null, paused: false, muted: false, frozen: false,
    time: 0, day: 1, dayLeft: DC.DAY_SECONDS, phaseName: 'DAWN',
    gold: 120, caught: 0, combo: 0, bestCombo: 0,
    dayEarned: 0, goal: 500, goalDone: false,
    weather: 'clear', weatherT: 46,
    aimAngle: -0.72, power: 62, charging: false, holding: false,
    bobber: { x: 640, y: DC.WATER_Y, vx: 0, vy: 0 },
    biteIn: 0, biteElapsed: 0, nibble: 0, nibbleT: 0, castZone: 1,
    fish: null, lastCatch: null, hookGrade: '',
    shadows: [], particles: [], rings: [], floaters: [],
    log: {}, recent: [],
    owned: { rod: ['bamboo'], bait: ['worm'], line: ['basic'], boat: ['dock'] },
    equipped: { rod: 'bamboo', bait: 'worm', line: 'basic', boat: 'dock' },
    quest: { spId: 'pike', bonus: 200, done: false },
    message: '', messageT: 0, popGold: 0, popCaught: 0, poseBobber: null
  };
  DC.state = S;
  window.__game = S;

  DC.SPECIES.forEach(function (sp) { S.log[sp.id] = { count: 0, best: 0 }; });
  for (var si = 0; si < 7; si++) {
    S.shadows.push({
      sp: DC.SPECIES[Math.floor(rng() * 8)],
      x: rand(380, 940), y: rand(470, 650),
      len: rand(72, 150), dir: rng() < 0.5 ? -1 : 1,
      speed: rand(14, 34), seed: rand(0, 9)
    });
  }

  function equippedItem(key) { return DC.shopItem(key, S.equipped[key]); }

  function say(msg, secs) { S.message = msg; S.messageT = secs || 3.2; }

  function floater(str, x, y, color, size) {
    S.floaters.push({ str: str, x: x, y: y, color: color, size: size || 30, age: 0, life: 1.7 });
  }

  function splash(x, y, big) {
    var n = big ? 42 : 20;
    for (var i = 0; i < n; i++) {
      S.particles.push({
        x: x + rand(-16, 16), y: y,
        vx: rand(-130, 130) * (big ? 1.5 : 1), vy: rand(-330, -90) * (big ? 1.25 : 1),
        r: rand(2.5, big ? 6.5 : 5), color: rng() < 0.4 ? '#ffffff' : '#a8ecff',
        age: 0, life: rand(0.45, 0.95), grav: 780
      });
    }
    S.rings.push({ x: x, y: y + 3, r: 12, age: 0, life: 1.1 });
    S.rings.push({ x: x, y: y + 3, r: 4, age: -0.22, life: 1.25 });
    DC.audio.splash(big);
  }

  function sparkle(x, y, n) {
    for (var i = 0; i < n; i++) {
      S.particles.push({
        x: x + rand(-90, 90), y: y + rand(-50, 50),
        vx: rand(-40, 40), vy: rand(-90, -20),
        r: rand(2.5, 5.5), color: pick(['#ffd94d', '#fff3c4', '#7dffce', '#ff9ecb']),
        age: 0, life: rand(0.6, 1.3), grav: -60
      });
    }
  }

  // ---- casting ---------------------------------------------------------
  DC.simulateCast = function (state) {
    var rod = DC.rodTip(state);
    var rodItem = DC.shopItem('rod', state.equipped.rod);
    var boatItem = DC.shopItem('boat', state.equipped.boat);
    var speed = (300 + state.power * 5.2) * rodItem.cast + boatItem.cast * 1.1;
    var x = rod.tipX, y = rod.tipY;
    var vx = Math.cos(state.aimAngle) * speed;
    var vy = Math.sin(state.aimAngle) * speed;
    var points = [], dt = 1 / 30, guard = 0;
    while (guard++ < 240) {
      points.push({ x: x, y: y });
      if (state.weather === 'breeze') vx += 55 * dt;
      vy += 1100 * dt;
      x += vx * dt; y += vy * dt;
      if (y >= DC.WATER_Y && vy > 0) break;
    }
    return { points: points, landX: DC.clamp(x, 360, 930), vx: vx, vy: vy, speed: speed };
  };

  function doCast() {
    var sim = DC.simulateCast(S);
    var rod = DC.rodTip(S);
    S.bobber.x = rod.tipX; S.bobber.y = rod.tipY;
    S.bobber.vx = Math.cos(S.aimAngle) * sim.speed;
    S.bobber.vy = Math.sin(S.aimAngle) * sim.speed;
    S.mode = 'flying';
    S.charging = false;
    DC.audio.cast();
    say('Cast away...', 1.6);
  }

  function landBobber() {
    S.bobber.y = DC.WATER_Y;
    S.bobber.x = DC.clamp(S.bobber.x, 360, 930);
    S.castZone = DC.zoneAtX(S.bobber.x);
    S.mode = 'waiting';
    var bait = equippedItem('bait');
    var weatherFactor = S.weather === 'rain' ? 1.55 : S.weather === 'breeze' ? 1.2 : 1;
    S.biteIn = rand(2.4, 6.2) / (bait.bite * weatherFactor);
    S.nibbleT = S.biteIn * rand(0.35, 0.6);
    splash(S.bobber.x, DC.WATER_Y + 2, false);
    say('Landed in ' + DC.ZONES[S.castZone].name + ' water. Wait for the dip...', 3);
  }

  // ---- choosing the fish -------------------------------------------------
  function rollSpecies(grade) {
    var bait = equippedItem('bait');
    var boat = equippedItem('boat');
    var frac = 1 - S.dayLeft / DC.DAY_SECONDS;
    var goldenHour = frac < 0.16 || frac > 0.8;
    var total = 0, weights = [];
    DC.SPECIES.forEach(function (sp) {
      var w = sp.weight;
      var zoneGap = Math.abs(sp.zone - S.castZone);
      w *= zoneGap === 0 ? 2.6 : zoneGap === 1 ? 0.55 : 0.1;
      if (sp.rarity === 'rare') w *= Math.sqrt(bait.rare) * boat.rare;
      if (sp.rarity === 'epic') w *= bait.rare * boat.rare;
      if (sp.rarity === 'legendary') w *= bait.rare * bait.rare * boat.rare;
      if (goldenHour && sp.rarity !== 'common') w *= 1.7;
      if (S.weather === 'rain' && sp.rarity !== 'common') w *= 1.45;
      if (grade === 'PERFECT' && sp.rarity !== 'common') w *= 1.6;
      if (sp.id === S.quest.spId && !S.quest.done) w *= 1.8;
      weights.push(w); total += w;
    });
    var roll = rng() * total;
    for (var i = 0; i < DC.SPECIES.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return DC.SPECIES[i];
    }
    return DC.SPECIES[0];
  }

  function hookFish() {
    var elapsed = S.biteElapsed;
    var grade = elapsed < 0.28 ? 'PERFECT' : elapsed < 0.58 ? 'GOOD' : 'LATE';
    S.hookGrade = grade;
    var sp = rollSpecies(grade);
    var kg = rand(sp.kg[0], sp.kg[1]);
    if (grade === 'PERFECT') kg = Math.min(sp.kg[1], kg * 1.18);
    var startDist = Math.max(190, S.bobber.x - 330);
    S.fish = {
      sp: sp, kg: kg,
      lenCm: Math.round(18 + kg * 11 + rand(-3, 3)),
      len: Math.min(440, 168 + kg * 34),
      x: S.bobber.x, y: DC.WATER_Y + 34,
      dist: startDist, startDist: startDist,
      tension: grade === 'PERFECT' ? 42 : 34,
      surge: 0, surgeTarget: 0, surgeT: rand(0.9, 1.6), surging: false,
      dangerT: 0, slackT: 0, jumpPhase: -1, tickT: 0, strainT: 0
    };
    S.mode = 'reeling';
    S.holding = false;
    splash(S.bobber.x, DC.WATER_Y + 2, true);
    floater(grade + ' HOOK!', S.bobber.x, DC.WATER_Y - 92,
            grade === 'PERFECT' ? '#ffd94d' : '#ffffff', grade === 'PERFECT' ? 42 : 34);
    DC.audio.hook(grade === 'PERFECT');
    say(sp.name + ' on the line! Hold to reel, ease on surges.', 3.4);
  }

  function loseFish(kind) {
    var name = S.fish ? S.fish.sp.name : 'The fish';
    S.fish = null;
    S.combo = 0;
    S.mode = 'aim';
    S.power = 62;
    if (kind === 'snap') {
      DC.audio.snap();
      floater('LINE SNAPPED!', 560, 300, '#ff5c4d', 46);
      say(name + ' snapped the line! Ease off in the red.', 3.6);
    } else {
      DC.audio.escape();
      floater('IT GOT AWAY...', 560, 300, '#a8ecff', 40);
      say(name + ' slipped away. Keep some tension on.', 3.6);
    }
  }

  function landFish() {
    var f = S.fish;
    S.combo = Math.min(8, S.combo + 1);
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    var sizeFrac = (f.kg - f.sp.kg[0]) / Math.max(0.01, f.sp.kg[1] - f.sp.kg[0]);
    var comboMult = 1 + (S.combo - 1) * 0.15;
    var gold = Math.round(f.sp.price * (0.65 + sizeFrac * 0.9) * comboMult);
    var questBonus = 0;
    if (f.sp.id === S.quest.spId && !S.quest.done) {
      questBonus = S.quest.bonus;
      S.quest.done = true;
    }
    S.gold += gold + questBonus;
    S.dayEarned += gold + questBonus;
    S.caught += 1;
    S.popGold = 1; S.popCaught = 1;
    var entry = S.log[f.sp.id];
    entry.count += 1;
    entry.best = Math.max(entry.best, f.kg);
    S.recent.unshift({ spId: f.sp.id, kg: f.kg, gold: gold + questBonus });
    if (S.recent.length > 8) S.recent.pop();
    S.lastCatch = {
      sp: f.sp, kg: f.kg, lenCm: f.lenCm, gold: gold,
      combo: S.combo, questBonus: questBonus
    };
    splash(360, DC.WATER_Y + 4, true);
    sparkle(640, 300, f.sp.rarity === 'legendary' ? 60 : 30);
    DC.audio.catchJingle(f.sp.rarity);
    if (!S.goalDone && S.dayEarned >= S.goal) {
      S.goalDone = true;
      DC.audio.goal();
      floater('DAY GOAL DONE!', 496, 150, '#7dffce', 44);
    }
    S.fish = null;
    S.mode = 'caught';
    S.power = 62;
  }

  // ---- shop ---------------------------------------------------------------
  function buyOrEquip(catKey, itemId) {
    var item = DC.shopItem(catKey, itemId);
    if (S.owned[catKey].indexOf(itemId) >= 0) {
      S.equipped[catKey] = itemId;
      DC.audio.click();
      say(item.name + ' equipped.', 2.4);
      return;
    }
    if (S.gold < item.price) {
      DC.audio.error();
      say('Need ' + DC.fmtGold(item.price - S.gold) + ' more gold for ' + item.name + '.', 3);
      return;
    }
    S.gold -= item.price;
    S.owned[catKey].push(itemId);
    S.equipped[catKey] = itemId;
    DC.audio.buy();
    say(item.name + ' bought and equipped!', 3);
  }

  function newQuest() {
    var pool = DC.SPECIES.filter(function (sp) { return sp.rarity === 'rare' || sp.rarity === 'epic'; });
    var sp = pick(pool);
    S.quest = { spId: sp.id, bonus: sp.rarity === 'epic' ? 350 : 200, done: false };
  }

  function startDay(day) {
    S.day = day;
    S.dayLeft = DC.DAY_SECONDS;
    S.caught = 0; S.combo = 0; S.bestCombo = 0;
    S.dayEarned = 0; S.goal = 500 + (day - 1) * 250; S.goalDone = false;
    S.weather = 'clear'; S.weatherT = 46;
    S.fish = null; S.overlay = null; S.paused = false;
    S.mode = 'aim'; S.power = 62;
    newQuest();
    say('Day ' + day + ' - goal ' + DC.fmtGold(S.goal) + ' gold. Target: ' +
        DC.speciesById(S.quest.spId).name + '.', 4.5);
  }

  // ---- per-frame update -----------------------------------------------------
  function update(dt) {
    S.time += dt;
    if (S.messageT > 0) { S.messageT -= dt; if (S.messageT <= 0) S.message = ''; }
    S.popGold = Math.max(0, S.popGold - dt * 2.4);
    S.popCaught = Math.max(0, S.popCaught - dt * 2.4);

    // ambient life
    S.shadows.forEach(function (sh) {
      sh.x += sh.dir * sh.speed * dt;
      if (sh.x > 950) sh.dir = -1;
      if (sh.x < 370) sh.dir = 1;
    });
    S.particles = S.particles.filter(function (p) {
      p.age += dt;
      p.vy += (p.grav || 0) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      return p.age < p.life;
    });
    S.rings = S.rings.filter(function (r) {
      r.age += dt;
      if (r.age > 0) r.r += 95 * dt;
      return r.age < r.life;
    });
    S.floaters = S.floaters.filter(function (f) {
      f.age += dt;
      return f.age < f.life;
    });

    if (S.paused || S.overlay) return;

    var fishing = ['aim', 'charging', 'flying', 'waiting', 'bite', 'reeling', 'caught'];
    if (fishing.indexOf(S.mode) >= 0) {
      S.dayLeft -= dt;
      S.weatherT -= dt;
      if (S.weatherT <= 0) {
        S.weatherT = rand(38, 56);
        var next = pick(DC.WEATHERS).id;
        if (next !== S.weather) {
          S.weather = next;
          say('Weather turns: ' + DC.WEATHERS.filter(function (w) { return w.id === next; })[0].name +
              ' - ' + DC.WEATHERS.filter(function (w) { return w.id === next; })[0].note + '.', 3.6);
        }
      }
      if (S.dayLeft <= 0) {
        S.dayLeft = 0;
        S.fish = null;
        S.mode = 'dayend';
        say('', 0);
        return;
      }
    }

    if (S.mode === 'charging') {
      S.power = Math.min(100, S.power + dt * 78);
    } else if (S.mode === 'flying') {
      if (S.weather === 'breeze') S.bobber.vx += 55 * dt;
      S.bobber.vy += 1100 * dt;
      S.bobber.x += S.bobber.vx * dt;
      S.bobber.y += S.bobber.vy * dt;
      if (S.bobber.y >= DC.WATER_Y && S.bobber.vy > 0) landBobber();
    } else if (S.mode === 'waiting') {
      S.biteIn -= dt;
      S.nibble = Math.max(0, S.nibble - dt * 2.2);
      if (S.nibbleT > 0) {
        S.nibbleT -= dt;
        if (S.nibbleT <= 0 && S.biteIn > 0.7) {
          S.nibble = 1;
          DC.audio.plip();
          S.rings.push({ x: S.bobber.x, y: DC.WATER_Y + 5, r: 8, age: 0, life: 0.9 });
          S.nibbleT = rand(0.8, 1.8);
        }
      }
      // nearest shadow drifts toward the bobber
      var best = null, bestD = 1e9;
      S.shadows.forEach(function (sh) {
        var d = Math.abs(sh.x - S.bobber.x);
        if (d < bestD) { bestD = d; best = sh; }
      });
      if (best) {
        best.dir = best.x < S.bobber.x ? 1 : -1;
        best.x += best.dir * 46 * dt;
        best.y += (428 - best.y) * dt * 0.7;
      }
      if (S.biteIn <= 0) {
        S.mode = 'bite';
        S.biteElapsed = 0;
        splash(S.bobber.x, DC.WATER_Y + 2, false);
        DC.audio.bite();
      }
    } else if (S.mode === 'bite') {
      S.biteElapsed += dt;
      if (S.biteElapsed > 0.95) {
        S.combo = 0;
        S.mode = 'aim';
        S.power = 62;
        DC.audio.escape();
        floater('TOO SLOW!', S.bobber.x, DC.WATER_Y - 80, '#a8ecff', 36);
        say('It stole the bait. Press the instant it dips!', 3.4);
      }
    } else if (S.mode === 'reeling' && S.fish) {
      var f = S.fish;
      var rod = equippedItem('rod');
      var line = equippedItem('line');
      // surge cycle: calm, then a warning swell, then a hard pull
      f.surgeT -= dt;
      if (f.surgeT <= 0) {
        f.surging = !f.surging;
        f.surgeT = f.surging ? rand(0.85, 1.5) : rand(1.1, 2.3) / Math.max(0.6, f.sp.fight * 0.62);
        if (f.surging) {
          splash(f.x, DC.WATER_Y + 4, f.sp.fight > 1.6);
          if (rng() < 0.55) f.jumpPhase = 0;
        }
      }
      var surgeGoal = f.surging ? 1 : 0;
      f.surge += (surgeGoal - f.surge) * Math.min(1, dt * 3.2);

      if (S.holding) {
        var reelRate = (58 + rod.reel * 56) * (f.surge > 0.6 ? 0.4 : 1);
        f.dist -= reelRate * dt;
        f.tension += (11 + f.sp.fight * 7 + f.surge * 26) * dt / line.tough;
        f.tickT -= dt;
        if (f.tickT <= 0) { DC.audio.reelTick(); f.tickT = 0.07; }
      } else {
        f.tension -= 36 * dt;
        f.dist += (f.surge * 52 + 7) * dt;
      }
      f.tension = DC.clamp(f.tension, 0, 100);
      f.dist = Math.min(f.dist, f.startDist + 60);

      if (f.tension >= 97) {
        f.dangerT += dt;
        f.strainT -= dt;
        if (f.strainT <= 0) { DC.audio.strain(); f.strainT = 0.22; }
        if (f.dangerT > 0.8) { loseFish('snap'); return; }
      } else {
        f.dangerT = Math.max(0, f.dangerT - dt * 1.6);
      }
      if (f.tension <= 4) {
        f.slackT += dt;
        if (f.slackT > 1.7) { loseFish('escape'); return; }
      } else {
        f.slackT = Math.max(0, f.slackT - dt * 1.6);
      }

      f.x = 330 + f.dist;
      if (f.jumpPhase >= 0) {
        f.jumpPhase += dt * 1.5;
        if (f.jumpPhase >= 1) { f.jumpPhase = -1; splash(f.x, DC.WATER_Y + 4, true); }
      }
      var jumpLift = f.jumpPhase >= 0 ? Math.sin(f.jumpPhase * Math.PI) * 128 : 0;
      f.y = DC.WATER_Y + 30 + Math.sin(S.time * 7) * 7 - jumpLift;
      if (rng() < dt * 7) {
        S.particles.push({
          x: f.x + rand(-f.len * 0.3, f.len * 0.3), y: DC.WATER_Y + 2,
          vx: rand(-90, 90), vy: rand(-240, -70), r: rand(2.5, 5.5),
          color: '#ffffff', age: 0, life: rand(0.4, 0.8), grav: 780
        });
      }
      if (f.dist <= 55) landFish();
    }
  }

  // ---- input ------------------------------------------------------------------
  function primaryPress() {
    DC.audio.unlock();
    if (S.overlay || S.paused) return;
    if (S.mode === 'title') { startDay(1); return; }
    if (S.mode === 'dayend') { startDay(S.day + 1); return; }
    if (S.mode === 'caught') { S.mode = 'aim'; say('Cast again - the lake is full of them.', 2.6); return; }
    if (S.mode === 'aim') {
      S.mode = 'charging';
      S.power = 0;
      S.charging = true;
      return;
    }
    if (S.mode === 'waiting') {
      S.biteIn += 1.6;
      S.nibble = 1;
      splash(S.bobber.x, DC.WATER_Y + 2, false);
      say('Too soon - you scared it off a moment.', 2.4);
      return;
    }
    if (S.mode === 'bite') { hookFish(); S.holding = true; return; }
    if (S.mode === 'reeling') { S.holding = true; }
  }

  function primaryRelease() {
    if (S.mode === 'charging') { doCast(); return; }
    S.holding = false;
  }

  function toggleOverlay(name) {
    if (S.mode === 'title') return;
    S.overlay = S.overlay === name ? null : name;
    DC.audio.click();
  }

  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    var k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') { e.preventDefault(); primaryPress(); }
    else if (k === 'arrowleft' || k === 'a') { S.aimAngle = DC.clamp(S.aimAngle - 0.045, -1.25, -0.28); }
    else if (k === 'arrowright' || k === 'd') { S.aimAngle = DC.clamp(S.aimAngle + 0.045, -1.25, -0.28); }
    else if (k === 'arrowup' || k === 'w') { S.aimAngle = DC.clamp(S.aimAngle - 0.045, -1.25, -0.28); }
    else if (k === 'arrowdown') { S.aimAngle = DC.clamp(S.aimAngle + 0.045, -1.25, -0.28); }
    else if (k === 's') toggleOverlay('shop');
    else if (k === 'l') toggleOverlay('log');
    else if (k === 'h') toggleOverlay('help');
    else if (k === 'escape') S.overlay = null;
    else if (k === 'p') { if (S.mode !== 'title') S.paused = !S.paused; }
    else if (k === 'm') { S.muted = DC.audio.toggleMute(); }
    else if (k === 'r') { if (S.mode !== 'title') startDay(S.day); }
  });
  window.addEventListener('keyup', function (e) {
    var k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') primaryRelease();
  });

  function toGameCoords(e) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width * DC.W,
      y: (e.clientY - rect.top) / rect.height * DC.H
    };
  }

  canvas.addEventListener('mousemove', function (e) {
    var p = toGameCoords(e);
    if ((S.mode === 'aim' || S.mode === 'charging') && p.x < DC.RAIL_X && p.y > DC.HUD_H && p.y < DC.BOTTOM_Y) {
      var rod = DC.rodTip(S);
      var ang = Math.atan2(p.y - rod.gripY, Math.max(60, p.x - rod.gripX));
      S.aimAngle = DC.clamp(ang, -1.25, -0.28);
    }
  });

  canvas.addEventListener('mousedown', function (e) {
    var p = toGameCoords(e);
    DC.audio.unlock();
    for (var i = DC.buttons.length - 1; i >= 0; i--) {
      var b = DC.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        handleButton(b.id);
        return;
      }
    }
    primaryPress();
  });
  window.addEventListener('mouseup', function () { primaryRelease(); });
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    var touch = e.touches[0];
    var p = toGameCoords(touch);
    for (var i = DC.buttons.length - 1; i >= 0; i--) {
      var b = DC.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        handleButton(b.id);
        return;
      }
    }
    primaryPress();
  }, { passive: false });
  canvas.addEventListener('touchend', function (e) {
    e.preventDefault();
    primaryRelease();
  }, { passive: false });

  function handleButton(id) {
    DC.audio.unlock();
    if (id === 'shop') toggleOverlay('shop');
    else if (id === 'log') toggleOverlay('log');
    else if (id === 'help') toggleOverlay('help');
    else if (id === 'mute') S.muted = DC.audio.toggleMute();
    else if (id === 'nextday') startDay(S.day + 1);
    else if (id.indexOf('bait:') === 0) {
      var baitId = id.slice(5);
      if (S.owned.bait.indexOf(baitId) >= 0) {
        S.equipped.bait = baitId;
        DC.audio.click();
        say(DC.shopItem('bait', baitId).name + ' on the hook.', 2.2);
      } else {
        S.overlay = 'shop';
        say('Buy that bait in the shop first.', 2.6);
      }
    } else if (id.indexOf('buy:') === 0) {
      var parts = id.split(':');
      buyOrEquip(parts[1], parts[2]);
    }
  }

  function fitCanvas() {
    var scale = Math.min(window.innerWidth / DC.W, window.innerHeight / DC.H);
    canvas.style.width = Math.floor(DC.W * scale) + 'px';
    canvas.style.height = Math.floor(DC.H * scale) + 'px';
  }
  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  // ---- posed screenshot states ---------------------------------------------
  // Same render code, pre-seeded state, frozen clock: a real gameplay
  // moment held still so the cover reads exactly as composed.
  function seedCatchHistory() {
    S.day = 2;
    S.gold = 1240;
    S.caught = 7;
    S.combo = 3;
    S.bestCombo = 4;
    S.dayEarned = 1240;
    S.goal = 1500;
    S.goalDone = false;
    S.quest = { spId: 'pike', bonus: 200, done: false };
    S.recent = [
      { spId: 'bass', kg: 3.1, gold: 148 },
      { spId: 'trout', kg: 2.2, gold: 96 },
      { spId: 'mudcat', kg: 2.8, gold: 54 },
      { spId: 'dace', kg: 0.7, gold: 18 }
    ];
    var counts = { minnow: [6, 0.4], dace: [5, 0.8], perch: [4, 1.2], mudcat: [3, 2.8],
                   trout: [2, 2.2], pike: [1, 3.4], bass: [2, 3.1], eel: [1, 2.6],
                   sturgeon: [1, 6.2] };
    Object.keys(counts).forEach(function (id) {
      S.log[id] = { count: counts[id][0], best: counts[id][1] };
    });
  }

  function pose(name) {
    S.frozen = true;
    S.time = 14.35;
    seedCatchHistory();
    if (name === 'cover') {
      S.mode = 'reeling';
      S.dayLeft = 54;                       // golden hour
      S.weather = 'clear';
      S.aimAngle = -0.6;
      S.holding = true;
      S.owned = { rod: ['bamboo', 'fiberglass'], bait: ['worm', 'corn', 'shrimp', 'glow'],
                  line: ['basic', 'braided'], boat: ['dock', 'rowboat'] };
      S.equipped = { rod: 'fiberglass', bait: 'glow', line: 'braided', boat: 'rowboat' };
      var koi = DC.speciesById('koi');
      // the koi thrashes half out of the surface, mouth toward the rod,
      // so line, hook, bobber and splash all read in one glance
      S.fish = {
        sp: koi, kg: 8.4, lenCm: 112, len: 460, x: 678, y: DC.WATER_Y + 24,
        dist: 335, startDist: 560, tension: 56,
        surge: 0.15, surgeTarget: 0, surgeT: 2, surging: false,
        dangerT: 0, slackT: 0, jumpPhase: -1, tickT: 0, strainT: 0
      };
      for (var i = 0; i < 90; i++) {
        S.particles.push({
          x: 678 + rand(-225, 270), y: DC.WATER_Y - rand(-4, 150),
          vx: 0, vy: 0, r: rand(4, 10),
          color: rng() < 0.55 ? '#ffffff' : '#a8ecff',
          age: 0.1, life: 2, grav: 0
        });
      }
      S.rings.push({ x: 678, y: DC.WATER_Y + 8, r: 175, age: 0.2, life: 2 });
      S.rings.push({ x: 678, y: DC.WATER_Y + 8, r: 118, age: 0.2, life: 2 });
      S.rings.push({ x: 678, y: DC.WATER_Y + 8, r: 62, age: 0.2, life: 2 });
      S.floaters.push({ str: 'PERFECT HOOK!', x: 496, y: 214, color: '#ffd94d', size: 38, age: 0.05, life: 2 });
    } else if (name === 'cast') {
      S.mode = 'charging';
      S.dayLeft = 132;
      S.weather = 'breeze';
      S.gold = 860; S.caught = 3; S.combo = 2; S.dayEarned = 412; S.goal = 750;
      S.aimAngle = -0.78;
      S.power = 78;
      S.owned = { rod: ['bamboo'], bait: ['worm', 'corn', 'shrimp'],
                  line: ['basic'], boat: ['dock'] };
      S.equipped = { rod: 'bamboo', bait: 'shrimp', line: 'basic', boat: 'dock' };
      S.recent = S.recent.slice(0, 2);
      var sim = DC.simulateCast(S);
      var apex = sim.points[Math.floor(sim.points.length * 0.42)];
      S.poseBobber = { x: apex.x, y: apex.y };
      say('Release to cast into DEEP water!', 99);
    } else if (name === 'shop') {
      S.mode = 'aim';
      S.overlay = 'shop';
      S.dayLeft = 96;
      S.weather = 'clear';
      S.owned = { rod: ['bamboo', 'fiberglass'], bait: ['worm', 'corn', 'shrimp'],
                  line: ['basic', 'braided'], boat: ['dock', 'rowboat'] };
      S.equipped = { rod: 'fiberglass', bait: 'shrimp', line: 'braided', boat: 'rowboat' };
    } else if (name === 'log') {
      S.mode = 'aim';
      S.overlay = 'log';
      S.dayLeft = 71;
      S.weather = 'rain';
      S.owned = { rod: ['bamboo', 'fiberglass'], bait: ['worm', 'corn', 'shrimp', 'glow'],
                  line: ['basic', 'braided'], boat: ['dock', 'rowboat'] };
      S.equipped = { rod: 'fiberglass', bait: 'glow', line: 'braided', boat: 'rowboat' };
    }
  }

  if (shotName && ['cover', 'cast', 'shop', 'log'].indexOf(shotName) >= 0) {
    pose(shotName);
  }

  // ---- main loop --------------------------------------------------------------
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!S.frozen) update(dt);
    DC.render(ctx, S);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
