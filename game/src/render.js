// Dawncatch Lake - all drawing. v3: a clean scenic poster title, a
// quiet game-like HUD with small hints instead of banners, and the
// depth shown where it belongs - the catch log and the shop.

var DC = window.DC = window.DC || {};
DC.buttons = [];

(function () {
  var W = DC.W, H = DC.H;

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  DC.rr = rr;

  function text(c, str, x, y, size, color, align, weight) {
    c.font = (weight || '800') + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
    c.textAlign = align || 'left';
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.fillText(str, x, y);
  }
  DC.text = text;

  function outlined(c, str, x, y, size, color, align) {
    c.font = '900 ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
    c.textAlign = align || 'center';
    c.textBaseline = 'middle';
    c.lineWidth = Math.max(3, size / 7);
    c.strokeStyle = 'rgba(8,48,58,0.85)';
    c.lineJoin = 'round';
    c.strokeText(str, x, y);
    c.fillStyle = color;
    c.fillText(str, x, y);
  }
  DC.outlined = outlined;

  function panel(c, x, y, w, h, fill, stroke) {
    rr(c, x, y, w, h, 14);
    c.fillStyle = fill; c.fill();
    c.lineWidth = 3; c.strokeStyle = stroke || 'rgba(8,48,58,0.35)'; c.stroke();
  }
  DC.panel = panel;

  function button(c, id, x, y, w, h, label, fill, color, size) {
    rr(c, x, y, w, h, 10);
    c.fillStyle = fill; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = 'rgba(8,48,58,0.5)'; c.stroke();
    text(c, label, x + w / 2, y + h / 2 + 1, size || 20, color || '#ffffff', 'center');
    DC.buttons.push({ id: id, x: x, y: y, w: w, h: h });
  }
  DC.button = button;

  // ---- the fish themselves -------------------------------------------
  // Drawn facing right in local space, flipped by dir. len is nose-to-tail.
  function drawFish(c, sp, x, y, len, dir, opts) {
    opts = opts || {};
    var hgt = len * sp.shape;
    c.save();
    c.translate(x, y);
    c.scale(dir || 1, 1);
    if (opts.tilt) c.rotate(opts.tilt);
    var sil = opts.silhouette;
    var body = sil ? 'rgba(10,70,95,0.42)' : sp.body;
    var belly = sil ? 'rgba(10,70,95,0.26)' : sp.belly;
    var fin = sil ? 'rgba(10,70,95,0.42)' : sp.fin;

    // tail fin, forked
    c.fillStyle = fin;
    c.beginPath();
    c.moveTo(-len * 0.38, 0);
    c.lineTo(-len * 0.58, -hgt * 0.62);
    c.quadraticCurveTo(-len * 0.46, 0, -len * 0.58, hgt * 0.62);
    c.closePath(); c.fill();
    // dorsal fin
    c.beginPath();
    c.moveTo(-len * 0.22, -hgt * 0.34);
    c.quadraticCurveTo(0, -hgt * 0.95, len * 0.20, -hgt * 0.36);
    c.quadraticCurveTo(0, -hgt * 0.52, -len * 0.22, -hgt * 0.34);
    c.closePath(); c.fill();
    // anal fin
    c.beginPath();
    c.moveTo(-len * 0.24, hgt * 0.32);
    c.quadraticCurveTo(-len * 0.02, hgt * 0.78, len * 0.14, hgt * 0.34);
    c.closePath(); c.fill();

    // body
    function bodyPath() {
      c.beginPath();
      c.moveTo(len * 0.5, 0);
      c.quadraticCurveTo(len * 0.28, -hgt * 0.58, -len * 0.05, -hgt * 0.5);
      c.quadraticCurveTo(-len * 0.34, -hgt * 0.4, -len * 0.42, 0);
      c.quadraticCurveTo(-len * 0.34, hgt * 0.4, -len * 0.05, hgt * 0.5);
      c.quadraticCurveTo(len * 0.28, hgt * 0.58, len * 0.5, 0);
      c.closePath();
    }
    bodyPath();
    if (!sil && sp.pattern === 'aurora') {
      var grad = c.createLinearGradient(-len / 2, -hgt / 2, len / 2, hgt / 2);
      grad.addColorStop(0, '#7dffce');
      grad.addColorStop(0.35, '#57b6ff');
      grad.addColorStop(0.62, '#ff7ad9');
      grad.addColorStop(1, '#ffd94d');
      c.fillStyle = grad;
    } else {
      c.fillStyle = body;
    }
    c.fill();
    c.save();
    bodyPath(); c.clip();
    // pale belly
    c.fillStyle = belly;
    c.beginPath();
    c.ellipse(len * 0.02, hgt * 0.34, len * 0.44, hgt * 0.34, 0, 0, Math.PI * 2);
    c.fill();
    // patterns, clipped inside the body
    if (!sil) {
      var i, px;
      if (sp.pattern === 'stripes' || sp.pattern === 'bands') {
        c.fillStyle = fin;
        c.globalAlpha = sp.pattern === 'bands' ? 0.75 : 0.55;
        var n = sp.pattern === 'bands' ? 4 : 6;
        for (i = 0; i < n; i++) {
          px = len * (0.3 - i * (0.72 / n));
          c.save();
          c.translate(px, 0); c.rotate(0.28);
          c.fillRect(-len * 0.028, -hgt * 0.62, len * 0.056, hgt * 1.24);
          c.restore();
        }
        c.globalAlpha = 1;
      } else if (sp.pattern === 'spots' || sp.pattern === 'glow') {
        c.fillStyle = sp.pattern === 'glow' ? '#b6ffe9' : fin;
        c.globalAlpha = 0.8;
        for (i = 0; i < 16; i++) {
          var sx = Math.sin(i * 12.9898) * 43758.5453;
          var sy = Math.sin(i * 78.233) * 12543.123;
          var fx = (sx - Math.floor(sx)) * 0.8 - 0.38;
          var fy = (sy - Math.floor(sy)) * 0.72 - 0.36;
          c.beginPath();
          c.arc(len * fx, hgt * fy, Math.max(2, len * 0.022), 0, Math.PI * 2);
          c.fill();
        }
        c.globalAlpha = 1;
      } else if (sp.pattern === 'aurora') {
        c.fillStyle = 'rgba(255,255,255,0.9)';
        for (i = 0; i < 12; i++) {
          var ax = Math.sin(i * 31.7) * 24634.6;
          var ay = Math.sin(i * 17.3) * 9876.5;
          var gx = ((ax - Math.floor(ax)) * 0.82 - 0.4) * len;
          var gy = ((ay - Math.floor(ay)) * 0.7 - 0.35) * hgt;
          var r = Math.max(2.5, len * 0.016);
          c.beginPath();
          c.moveTo(gx, gy - r * 1.8); c.lineTo(gx + r * 0.5, gy - r * 0.5);
          c.lineTo(gx + r * 1.8, gy); c.lineTo(gx + r * 0.5, gy + r * 0.5);
          c.lineTo(gx, gy + r * 1.8); c.lineTo(gx - r * 0.5, gy + r * 0.5);
          c.lineTo(gx - r * 1.8, gy); c.lineTo(gx - r * 0.5, gy - r * 0.5);
          c.closePath(); c.fill();
        }
      }
    }
    c.restore();
    bodyPath();
    c.lineWidth = Math.max(1.5, len * 0.008);
    c.strokeStyle = sil ? 'rgba(10,60,80,0.4)' : 'rgba(8,48,58,0.45)';
    c.stroke();

    // pectoral fin
    c.fillStyle = fin;
    c.beginPath();
    c.moveTo(len * 0.16, hgt * 0.1);
    c.quadraticCurveTo(len * 0.02, hgt * 0.55, -len * 0.08, hgt * 0.42);
    c.quadraticCurveTo(len * 0.04, hgt * 0.18, len * 0.16, hgt * 0.1);
    c.closePath(); c.fill();

    if (!sil) {
      // gill curve and smiling mouth
      c.strokeStyle = 'rgba(8,48,58,0.4)';
      c.lineWidth = Math.max(1.5, len * 0.007);
      c.beginPath();
      c.arc(len * 0.3, 0, hgt * 0.34, -1.1, 1.1);
      c.stroke();
      c.beginPath();
      c.arc(len * 0.44, hgt * 0.05, len * 0.045, 0.4, 2.2);
      c.stroke();
      // eye
      var er = Math.max(2.5, len * 0.032);
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(len * 0.36, -hgt * 0.14, er * 1.35, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#10303c';
      c.beginPath(); c.arc(len * 0.375, -hgt * 0.14, er, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(len * 0.39, -hgt * 0.2, er * 0.38, 0, Math.PI * 2); c.fill();
      // cheek blush
      c.fillStyle = 'rgba(255,120,150,0.45)';
      c.beginPath();
      c.ellipse(len * 0.3, hgt * 0.12, len * 0.045, hgt * 0.09, 0, 0, Math.PI * 2);
      c.fill();
      if (sp.whiskers) {
        c.strokeStyle = 'rgba(60,40,20,0.8)';
        c.lineWidth = Math.max(1.5, len * 0.008);
        for (var wSide = -1; wSide <= 1; wSide += 2) {
          c.beginPath();
          c.moveTo(len * 0.47, hgt * 0.08);
          c.quadraticCurveTo(len * 0.62, hgt * 0.08 + wSide * hgt * 0.22,
                             len * 0.6, hgt * 0.08 + wSide * hgt * 0.42);
          c.stroke();
        }
      }
      if (sp.lantern) {
        c.strokeStyle = '#14706a';
        c.lineWidth = Math.max(2, len * 0.01);
        c.beginPath();
        c.moveTo(len * 0.3, -hgt * 0.42);
        c.quadraticCurveTo(len * 0.55, -hgt * 0.85, len * 0.66, -hgt * 0.55);
        c.stroke();
        var glow = c.createRadialGradient(len * 0.66, -hgt * 0.48, 1, len * 0.66, -hgt * 0.48, len * 0.14);
        glow.addColorStop(0, 'rgba(255,240,160,0.95)');
        glow.addColorStop(1, 'rgba(255,240,160,0)');
        c.fillStyle = glow;
        c.beginPath(); c.arc(len * 0.66, -hgt * 0.48, len * 0.14, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffe97a';
        c.beginPath(); c.arc(len * 0.66, -hgt * 0.48, Math.max(3, len * 0.03), 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }
  DC.drawFish = drawFish;

  // ---- sky, hills, water ----------------------------------------------
  function phasePalette(frac) {
    var P = DC.PHASES, i = 0;
    while (i < P.length - 2 && frac >= P[i + 1].at) i++;
    var a = P[i], b = P[i + 1];
    var t = DC.clamp((frac - a.at) / Math.max(0.001, b.at - a.at), 0, 1);
    if (frac >= P[P.length - 1].at) { a = b = P[P.length - 1]; t = 0; }
    return {
      name: t < 0.5 ? a.name : b.name,
      skyTop: DC.mixColor(a.skyTop, b.skyTop, t),
      skyLow: DC.mixColor(a.skyLow, b.skyLow, t),
      sun: DC.mixColor(a.sun, b.sun, t),
      waterTop: DC.mixColor(a.waterTop, b.waterTop, t),
      waterLow: DC.mixColor(a.waterLow, b.waterLow, t),
      hill: DC.mixColor(a.hill, b.hill, t)
    };
  }
  DC.phasePalette = phasePalette;

  function drawCloud(c, x, y, s, alpha) {
    c.fillStyle = 'rgba(255,255,255,' + alpha + ')';
    var blobs = [[0, 0, 46], [42, 6, 36], [-44, 8, 34], [8, -16, 38], [70, 12, 26]];
    for (var i = 0; i < blobs.length; i++) {
      c.beginPath();
      c.ellipse(x + blobs[i][0] * s, y + blobs[i][1] * s, blobs[i][2] * s, blobs[i][2] * 0.55 * s, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawPines(c, baseY, color, seed, minH, maxH) {
    c.fillStyle = color;
    for (var x = -10; x < DC.W + 30; x += 34) {
      var n = Math.sin(x * 0.37 + seed) * 0.5 + Math.sin(x * 0.11 + seed * 2) * 0.5;
      var h = DC.lerp(minH, maxH, (n + 1) / 2);
      var w = h * 0.42;
      c.beginPath();
      c.moveTo(x, baseY - h);
      c.lineTo(x + w / 2, baseY);
      c.lineTo(x - w / 2, baseY);
      c.closePath(); c.fill();
      c.beginPath();
      c.moveTo(x, baseY - h * 0.72);
      c.lineTo(x + w * 0.62, baseY - h * 0.28);
      c.lineTo(x - w * 0.62, baseY - h * 0.28);
      c.closePath(); c.fill();
    }
  }

  function drawReeds(c, x, baseY, count, t, tall) {
    c.lineCap = 'round';
    for (var i = 0; i < count; i++) {
      var rx = x + i * 13 + Math.sin(i * 7.3) * 5;
      var h = (tall || 86) + Math.sin(i * 3.1) * 22;
      var sway = Math.sin(t * 1.4 + i * 0.9) * 6;
      c.strokeStyle = i % 2 ? '#3e9e4f' : '#57b84a';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(rx, baseY);
      c.quadraticCurveTo(rx + sway * 0.4, baseY - h * 0.6, rx + sway, baseY - h);
      c.stroke();
      if (i % 3 === 0) {  // cattail head
        c.fillStyle = '#8a5a2b';
        rr(c, rx + sway - 4, baseY - h - 4, 8, 26, 4); c.fill();
      }
    }
  }

  function drawLily(c, x, y, s, flower) {
    c.fillStyle = '#3fae5a';
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, 30 * s, 0.5, Math.PI * 2 - 0.5);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,90,40,0.5)'; c.lineWidth = 2; c.stroke();
    if (flower) {
      c.fillStyle = '#ff9ecb';
      for (var i = 0; i < 5; i++) {
        var a = i / 5 * Math.PI * 2;
        c.beginPath();
        c.ellipse(x + Math.cos(a) * 8 * s, y - 6 * s + Math.sin(a) * 5 * s, 8 * s, 5 * s, a, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#ffd94d';
      c.beginPath(); c.arc(x, y - 6 * s, 5 * s, 0, Math.PI * 2); c.fill();
    }
  }

  function drawScene(c, S) {
    var t = S.time;
    var frac = 1 - S.dayLeft / DC.DAY_SECONDS;
    var pal = phasePalette(frac);
    S.phaseName = pal.name;

    // sky
    var sky = c.createLinearGradient(0, DC.HUD_H, 0, DC.WATER_Y + 40);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(1, pal.skyLow);
    c.fillStyle = sky;
    c.fillRect(0, DC.HUD_H, DC.RAIL_X, DC.WATER_Y - DC.HUD_H + 40);

    // sun travelling its arc, with rays
    var sunX = DC.lerp(150, 880, frac);
    var sunY = 250 - Math.sin(frac * Math.PI) * 130;
    var glow = c.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
    glow.addColorStop(0, 'rgba(255,240,170,0.85)');
    glow.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = glow;
    c.beginPath(); c.arc(sunX, sunY, 150, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,210,90,0.75)';
    c.lineWidth = 6; c.lineCap = 'round';
    for (var ri = 0; ri < 8; ri++) {
      var ra = ri / 8 * Math.PI * 2 + t * 0.05;
      c.beginPath();
      c.moveTo(sunX + Math.cos(ra) * 58, sunY + Math.sin(ra) * 58);
      c.lineTo(sunX + Math.cos(ra) * 78, sunY + Math.sin(ra) * 78);
      c.stroke();
    }
    c.fillStyle = pal.sun;
    c.beginPath(); c.arc(sunX, sunY, 46, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(240,154,31,0.8)'; c.lineWidth = 4; c.stroke();

    // clouds and birds
    var drift = (t * 9) % 1200;
    drawCloud(c, ((180 + drift) % 1150) - 80, 118, 1.0, 0.92);
    drawCloud(c, ((620 + drift * 0.7) % 1150) - 80, 92, 0.75, 0.85);
    drawCloud(c, ((940 + drift * 1.25) % 1150) - 80, 150, 0.6, 0.8);
    if (S.weather === 'rain') {
      drawCloud(c, 330, 104, 1.35, 0.96);
      drawCloud(c, 720, 96, 1.2, 0.96);
      c.fillStyle = 'rgba(90,110,140,0.25)';
      c.fillRect(0, DC.HUD_H, DC.RAIL_X, DC.WATER_Y - DC.HUD_H);
    }
    c.strokeStyle = 'rgba(20,60,80,0.75)';
    c.lineWidth = 3.5;
    for (var bi = 0; bi < 5; bi++) {
      var bx = ((bi * 230 + t * (16 + bi * 3)) % 1080) - 40;
      var by = 120 + bi * 26 + Math.sin(t * 2 + bi * 2) * 7;
      var flap = Math.sin(t * 7 + bi * 1.7) * 7;
      c.beginPath();
      c.moveTo(bx - 15, by + flap);
      c.quadraticCurveTo(bx - 5, by - 7, bx, by);
      c.quadraticCurveTo(bx + 5, by - 7, bx + 15, by + flap);
      c.stroke();
    }

    // hills and pine shore
    c.fillStyle = DC.mixColor(pal.hill, '#cfe8a8', 0.45);
    c.beginPath();
    c.moveTo(0, DC.WATER_Y);
    c.quadraticCurveTo(240, 218, 520, 292);
    c.quadraticCurveTo(760, 238, DC.RAIL_X, 300);
    c.lineTo(DC.RAIL_X, DC.WATER_Y);
    c.closePath(); c.fill();
    drawPines(c, DC.WATER_Y - 6, DC.mixColor(pal.hill, '#1d5c3a', 0.35), 4.2, 44, 86);
    c.fillStyle = pal.hill;
    c.beginPath();
    c.moveTo(0, DC.WATER_Y);
    c.quadraticCurveTo(300, 288, 640, 322);
    c.quadraticCurveTo(840, 300, DC.RAIL_X, 326);
    c.lineTo(DC.RAIL_X, DC.WATER_Y);
    c.closePath(); c.fill();
    drawPines(c, DC.WATER_Y + 2, DC.mixColor(pal.hill, '#14402a', 0.45), 9.7, 30, 58);

    // water body
    var wat = c.createLinearGradient(0, DC.WATER_Y, 0, DC.BOTTOM_Y);
    wat.addColorStop(0, pal.waterTop);
    wat.addColorStop(1, pal.waterLow);
    c.fillStyle = wat;
    c.fillRect(0, DC.WATER_Y, DC.RAIL_X, DC.BOTTOM_Y - DC.WATER_Y);

    // sun glitter path on the surface
    c.fillStyle = 'rgba(255,240,170,0.5)';
    for (var gi = 0; gi < 26; gi++) {
      var gy = DC.WATER_Y + 8 + gi * 5.5;
      var gw = 26 + gi * 4.5 + Math.sin(t * 3 + gi * 1.8) * 16;
      rr(c, sunX - gw / 2 + Math.sin(gi * 4.7 + t * 2) * 14, gy, gw, 3.5, 2);
      c.fill();
    }
    // light rays under the surface
    c.fillStyle = 'rgba(255,255,255,0.07)';
    for (var li = 0; li < 6; li++) {
      var lx = 360 + li * 110 + Math.sin(t * 0.6 + li) * 12;
      c.beginPath();
      c.moveTo(lx, DC.WATER_Y);
      c.lineTo(lx + 42, DC.WATER_Y);
      c.lineTo(lx + 96, DC.BOTTOM_Y);
      c.lineTo(lx + 10, DC.BOTTOM_Y);
      c.closePath(); c.fill();
    }

    // depth zone dividers and labels
    c.save();
    c.setLineDash([8, 9]);
    c.strokeStyle = 'rgba(255,255,255,0.4)';
    c.lineWidth = 2.5;
    [DC.ZONES[1].x0, DC.ZONES[2].x0].forEach(function (zx) {
      c.beginPath(); c.moveTo(zx, DC.WATER_Y + 26); c.lineTo(zx, DC.BOTTOM_Y - 8); c.stroke();
    });
    c.restore();
    // (zone name pills are drawn last, over plants and shadows)

    // lake bed: rocks, seaweed, bubbles
    c.fillStyle = 'rgba(8,60,70,0.35)';
    [[420, 700, 90], [640, 706, 120], [880, 698, 100]].forEach(function (r) {
      c.beginPath(); c.ellipse(r[0], r[1], r[2], 26, 0, 0, Math.PI * 2); c.fill();
    });
    for (var wi = 0; wi < 9; wi++) {
      var wx = 380 + wi * 72 + Math.sin(wi * 5.1) * 18;
      var wh = 70 + (wi % 3) * 34;
      c.strokeStyle = wi % 2 ? 'rgba(46,174,96,0.75)' : 'rgba(32,140,110,0.75)';
      c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(wx, DC.BOTTOM_Y);
      c.quadraticCurveTo(wx + Math.sin(t * 1.6 + wi) * 14, DC.BOTTOM_Y - wh * 0.55,
                         wx + Math.sin(t * 1.6 + wi + 1) * 20, DC.BOTTOM_Y - wh);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.5)';
    for (var bu = 0; bu < 18; bu++) {
      var bubX = 360 + ((bu * 173) % 600);
      var bubY = DC.BOTTOM_Y - ((t * (14 + bu % 5 * 4) + bu * 67) % 320);
      c.beginPath(); c.arc(bubX + Math.sin(t * 2 + bu) * 4, bubY, 2.5 + (bu % 3), 0, Math.PI * 2); c.fill();
    }

    // wandering fish shadows
    S.shadows.forEach(function (sh) {
      drawFish(c, sh.sp, sh.x, sh.y + Math.sin(t * 2.2 + sh.seed) * 5,
               sh.len, sh.dir, { silhouette: true });
    });

    // surface wavelets
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.lineWidth = 3; c.lineCap = 'round';
    for (var wv = 0; wv < 14; wv++) {
      var wvx = 330 + ((wv * 97 + t * 22) % 640);
      var wvy = DC.WATER_Y + 44 + (wv % 4) * 26;
      c.beginPath();
      c.arc(wvx, wvy, 13, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
    }

    drawLily(c, 356, 452, 1.0, true);
    drawLily(c, 428, 492, 0.75, false);
    drawLily(c, 918, 446, 0.95, true);
    drawLily(c, 862, 502, 0.7, false);
    drawReeds(c, 300, 470, 5, t, 104);
    drawReeds(c, 936, 478, 5, t, 118);

    // depth zone names as quiet lettering on the lake bed, no pills
    DC.ZONES.forEach(function (z) {
      var cx = (z.x0 + z.x1) / 2;
      c.globalAlpha = 0.85;
      outlined(c, z.name, cx, DC.BOTTOM_Y - 24, 17, z.color, 'center');
      c.globalAlpha = 1;
    });

    if (S.weather === 'rain') {
      c.strokeStyle = 'rgba(210,240,255,0.75)';
      c.lineWidth = 2.5;
      for (var rd = 0; rd < 70; rd++) {
        var rx2 = (rd * 149 + t * 260) % DC.RAIL_X;
        var ry2 = DC.HUD_H + ((rd * 211 + t * 620) % (DC.WATER_Y + 120));
        c.beginPath(); c.moveTo(rx2, ry2); c.lineTo(rx2 - 5, ry2 + 17); c.stroke();
      }
    }
    if (S.weather === 'breeze') {
      c.fillStyle = 'rgba(126,200,80,0.85)';
      for (var lf = 0; lf < 12; lf++) {
        var lx2 = (lf * 211 + t * 130) % DC.RAIL_X;
        var ly2 = 150 + ((lf * 83 + Math.sin(t * 2 + lf) * 30) % 260);
        c.save(); c.translate(lx2, ly2); c.rotate(t * 3 + lf);
        c.beginPath(); c.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }
  }

  // ---- dock, angler, rod ----------------------------------------------
  function rodTip(S) {
    var gripX = DC.DOCK_X + 42, gripY = DC.DECK_Y - 96;
    var bend = 0;
    if (S.mode === 'charging') bend = S.power * 0.35;
    if (S.mode === 'reeling') bend = 14 + S.fish.tension * 0.4;
    if (S.mode === 'bite' || S.mode === 'waiting') bend = 8;
    var ang = S.aimAngle;
    var len = 235;
    return {
      gripX: gripX, gripY: gripY,
      tipX: gripX + Math.cos(ang) * len,
      tipY: gripY + Math.sin(ang) * len + bend,
      bend: bend
    };
  }
  DC.rodTip = rodTip;

  function drawDockAndAngler(c, S) {
    var t = S.time;
    var boat = S.equipped.boat;
    // posts and planks
    c.fillStyle = '#7a4a21';
    [26, 120, 214, 292].forEach(function (px) {
      c.fillRect(px, DC.DECK_Y, 17, 150);
    });
    c.fillStyle = '#a06a35';
    rr(c, -6, DC.DECK_Y - 4, 336, 22, 6); c.fill();
    c.strokeStyle = 'rgba(80,45,15,0.6)'; c.lineWidth = 2.5;
    for (var px2 = 34; px2 < 330; px2 += 42) {
      c.beginPath(); c.moveTo(px2, DC.DECK_Y - 2); c.lineTo(px2, DC.DECK_Y + 16); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.35)';
    [34, 128, 222, 300].forEach(function (px3) {
      c.beginPath(); c.ellipse(px3, DC.WATER_Y + 112 + Math.sin(t * 2.4 + px3) * 2, 30, 6, 0, 0, Math.PI * 2); c.fill();
    });

    if (boat !== 'dock') {
      // boat hull riding in front of the dock
      var bobY = Math.sin(t * 1.8) * 4;
      c.fillStyle = boat === 'lantern' ? '#8a4a8c' : '#c75b39';
      c.beginPath();
      c.moveTo(38, 512 + bobY);
      c.lineTo(318, 512 + bobY);
      c.quadraticCurveTo(288, 568 + bobY, 220, 576 + bobY);
      c.lineTo(110, 576 + bobY);
      c.quadraticCurveTo(58, 560 + bobY, 38, 512 + bobY);
      c.closePath(); c.fill();
      c.fillStyle = '#f2c14e';
      c.fillRect(38, 512 + bobY, 280, 13);
      c.fillStyle = 'rgba(255,255,255,0.5)';
      c.beginPath(); c.ellipse(178, 584 + bobY, 130, 9, 0, 0, Math.PI * 2); c.fill();
      if (boat === 'lantern') {
        [70, 178, 286].forEach(function (lx, i) {
          var ly = 486 + bobY + Math.sin(t * 2.6 + i * 2) * 4;
          var g = c.createRadialGradient(lx, ly, 2, lx, ly, 44);
          g.addColorStop(0, 'rgba(255,220,120,0.95)');
          g.addColorStop(1, 'rgba(255,220,120,0)');
          c.fillStyle = g;
          c.beginPath(); c.arc(lx, ly, 44, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffdf6b';
          rr(c, lx - 11, ly - 14, 22, 28, 8); c.fill();
          c.strokeStyle = '#9a6a00'; c.lineWidth = 2.5; c.stroke();
        });
      }
    }

    // crate, bucket of caught fish, lantern post, sign
    c.fillStyle = '#b57e42';
    rr(c, 24, DC.DECK_Y - 52, 58, 50, 5); c.fill();
    c.strokeStyle = 'rgba(80,45,15,0.7)'; c.lineWidth = 3; c.stroke();
    c.beginPath();
    c.moveTo(24, DC.DECK_Y - 52); c.lineTo(82, DC.DECK_Y - 2);
    c.moveTo(82, DC.DECK_Y - 52); c.lineTo(24, DC.DECK_Y - 2);
    c.stroke();
    c.fillStyle = '#3d7bd6';
    c.beginPath();
    c.moveTo(238, DC.DECK_Y - 44); c.lineTo(292, DC.DECK_Y - 44);
    c.lineTo(284, DC.DECK_Y - 2); c.lineTo(246, DC.DECK_Y - 2);
    c.closePath(); c.fill();
    c.fillStyle = '#57b6ff';
    c.beginPath(); c.ellipse(265, DC.DECK_Y - 44, 27, 7, 0, 0, Math.PI * 2); c.fill();
    drawFish(c, DC.SPECIES[1], 252, DC.DECK_Y - 52, 44, 1, { tilt: -0.7 });
    drawFish(c, DC.SPECIES[2], 280, DC.DECK_Y - 50, 40, -1, { tilt: 0.7 });
    c.fillStyle = '#6e4f30';
    c.fillRect(96, DC.DECK_Y - 128, 9, 128);
    var lampGlow = c.createRadialGradient(100, DC.DECK_Y - 140, 2, 100, DC.DECK_Y - 140, 52);
    lampGlow.addColorStop(0, 'rgba(255,224,130,0.9)');
    lampGlow.addColorStop(1, 'rgba(255,224,130,0)');
    c.fillStyle = lampGlow;
    c.beginPath(); c.arc(100, DC.DECK_Y - 140, 52, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffdf6b';
    rr(c, 86, DC.DECK_Y - 156, 28, 34, 8); c.fill();
    c.strokeStyle = '#9a6a00'; c.lineWidth = 3; c.stroke();
    // wooden sign
    c.fillStyle = '#8a5a2b';
    rr(c, 300, DC.DECK_Y - 96, 118, 40, 8); c.fill();
    c.strokeStyle = '#5e3a14'; c.lineWidth = 3; c.stroke();
    text(c, 'FISHING', 359, DC.DECK_Y - 83, 21, '#ffe9b8', 'center');
    text(c, 'this way >', 359, DC.DECK_Y - 63, 16, '#ffe9b8', 'center', '700');
    c.fillStyle = '#6e4f30';
    c.fillRect(350, DC.DECK_Y - 56, 10, 56);

    // the angler
    var ax = DC.DOCK_X, feet = DC.DECK_Y - 2;
    var lean = S.mode === 'reeling' ? -7 : (S.mode === 'charging' ? 4 : 0);
    c.strokeStyle = '#33566b'; c.lineWidth = 17; c.lineCap = 'round';
    c.beginPath(); c.moveTo(ax - 4, feet - 62); c.lineTo(ax - 20, feet - 6); c.stroke();
    c.beginPath(); c.moveTo(ax + 6, feet - 62); c.lineTo(ax + 24, feet - 6); c.stroke();
    c.fillStyle = '#5e3a14';
    rr(c, ax - 38, feet - 13, 32, 13, 5); c.fill();
    rr(c, ax + 10, feet - 13, 32, 13, 5); c.fill();
    // jacket
    c.fillStyle = '#e4572e';
    rr(c, ax - 27 + lean, feet - 128, 56, 74, 16); c.fill();
    c.fillStyle = '#f2c14e';
    rr(c, ax - 27 + lean, feet - 128, 56, 16, 8); c.fill();
    c.fillStyle = '#c7431f';
    rr(c, ax - 27 + lean, feet - 72, 56, 12, 5); c.fill();
    // head and straw hat
    var hx = ax + 2 + lean, hy = feet - 152;
    c.fillStyle = '#f2b98a';
    c.beginPath(); c.arc(hx, hy, 24, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#10303c';
    c.beginPath(); c.arc(hx + 10, hy - 2, 3.4, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#a05a2c'; c.lineWidth = 3;
    c.beginPath(); c.arc(hx + 8, hy + 6, 8, 0.3, 2.0); c.stroke();
    c.fillStyle = 'rgba(255,120,150,0.5)';
    c.beginPath(); c.ellipse(hx + 15, hy + 6, 6, 4, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f2c14e';
    c.beginPath(); c.ellipse(hx, hy - 16, 42, 11, -0.06, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(hx, hy - 24, 25, 15, 0, Math.PI, Math.PI * 2); c.fill();
    c.fillStyle = '#e4572e';
    c.fillRect(hx - 25, hy - 26, 50, 8);
    // scarf tail fluttering
    c.strokeStyle = '#2ea8a0'; c.lineWidth = 11;
    c.beginPath();
    c.moveTo(hx - 16, hy + 24);
    c.quadraticCurveTo(hx - 44, hy + 34 + Math.sin(t * 5) * 5, hx - 58, hy + 20 + Math.sin(t * 5 + 1) * 7);
    c.stroke();

    // rod, bent by the fight
    var rod = rodTip(S);
    var midX = (rod.gripX + rod.tipX) / 2, midY = (rod.gripY + rod.tipY) / 2 + rod.bend * 0.35;
    c.strokeStyle = '#6e4f30'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(rod.gripX - 26, rod.gripY + 16);
    c.quadraticCurveTo(midX, midY, rod.tipX, rod.tipY);
    c.stroke();
    c.strokeStyle = '#a06a35'; c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(rod.gripX - 26, rod.gripY + 16);
    c.quadraticCurveTo(midX, midY, rod.tipX, rod.tipY);
    c.stroke();
    // arms to the grip
    c.strokeStyle = '#e4572e'; c.lineWidth = 15;
    c.beginPath();
    c.moveTo(ax + 16 + lean, feet - 112);
    c.quadraticCurveTo(ax + 44, feet - 104, rod.gripX, rod.gripY);
    c.stroke();
    c.strokeStyle = '#c7431f';
    c.beginPath();
    c.moveTo(ax + 8 + lean, feet - 100);
    c.quadraticCurveTo(ax + 36, feet - 86, rod.gripX - 14, rod.gripY + 9);
    c.stroke();
    c.fillStyle = '#f2b98a';
    c.beginPath(); c.arc(rod.gripX, rod.gripY, 9, 0, Math.PI * 2); c.fill();
    // reel drum, spinning while reeling
    c.fillStyle = '#33566b';
    c.beginPath(); c.arc(rod.gripX - 4, rod.gripY + 20, 13, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f2c14e'; c.lineWidth = 3.5;
    var spin = S.mode === 'reeling' && S.holding ? t * 22 : 0.8;
    c.beginPath();
    c.moveTo(rod.gripX - 4, rod.gripY + 20);
    c.lineTo(rod.gripX - 4 + Math.cos(spin) * 16, rod.gripY + 20 + Math.sin(spin) * 16);
    c.stroke();
    return rod;
  }

  // Fishing line: a dark outline pass under a bright core, so the line
  // from rod tip to hook reads clearly against sky and water alike.
  function drawLine(c, x1, y1, x2, y2, sag, color, width) {
    var w = width || 3;
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(8,48,58,0.9)';
    c.lineWidth = w + 5;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2);
    c.stroke();
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2);
    c.stroke();
  }

  // A small translucent hint at the top of the scene. v2 shouted every
  // phase in a huge banner and the scene disappeared behind the text;
  // the bottom bar already carries the detailed instructions.
  function phaseBanner(c, cx, y, w, h, fill, main, sub) {
    var label = main;
    c.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
    var tw = c.measureText(label).width + 44;
    var px = DC.clamp(cx, tw / 2 + 14, DC.RAIL_X - tw / 2 - 14);
    rr(c, px - tw / 2, y, tw, 36, 18);
    c.fillStyle = 'rgba(6,42,52,0.62)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.45)'; c.stroke();
    c.fillStyle = fill;
    c.beginPath(); c.arc(px - tw / 2 + 20, y + 18, 6, 0, Math.PI * 2); c.fill();
    text(c, label, px + 10, y + 19, 19, '#ffffff', 'center', '800');
  }

  function drawBobber(c, x, y, dip) {
    c.save();
    c.translate(x, y);
    c.fillStyle = '#e4572e';
    c.beginPath(); c.arc(0, 0, 17, Math.PI, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(0, 0, 17, 0, Math.PI); c.fill();
    c.strokeStyle = 'rgba(8,48,58,0.85)'; c.lineWidth = 3.5;
    c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#33566b'; c.lineWidth = 4.5;
    c.beginPath(); c.moveTo(0, -15); c.lineTo(0, -34 - (dip || 0)); c.stroke();
    c.fillStyle = '#ffd94d';
    c.beginPath(); c.arc(0, -38 - (dip || 0), 7, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(8,48,58,0.7)'; c.lineWidth = 2.5; c.stroke();
    c.restore();
  }

  function drawSplashRings(c, S) {
    S.rings.forEach(function (r) {
      c.strokeStyle = 'rgba(255,255,255,' + (0.95 * (1 - r.age / r.life)) + ')';
      c.lineWidth = 7;
      c.beginPath();
      c.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
      c.stroke();
    });
  }

  function drawParticles(c, S) {
    S.particles.forEach(function (p) {
      c.globalAlpha = DC.clamp(1 - p.age / p.life, 0, 1);
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
    });
    c.globalAlpha = 1;
    S.floaters.forEach(function (f) {
      var a = DC.clamp(1 - f.age / f.life, 0, 1);
      c.globalAlpha = a;
      outlined(c, f.str, f.x, f.y - f.age * 46, f.size || 30, f.color, 'center');
      c.globalAlpha = 1;
    });
  }

  // ---- top HUD ----------------------------------------------------------
  function pill(c, x, w, label, value, accent, pop) {
    var scale = 1 + (pop || 0) * 0.12;
    c.save();
    c.translate(x + w / 2, 31); c.scale(scale, scale); c.translate(-w / 2, -31);
    rr(c, 0, 8, w, 46, 12);
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.stroke();
    c.fillStyle = accent;
    c.beginPath(); c.arc(17, 31, 7, 0, Math.PI * 2); c.fill();
    text(c, label, 30, 31, 18, 'rgba(255,255,255,0.85)', 'left', '900');
    var labelW = c.measureText(label).width;
    text(c, value, 37 + labelW, 31, 27, '#ffffff', 'left', '900');
    c.restore();
  }

  function weatherIcon(c, id, x, y) {
    if (id === 'clear') {
      c.fillStyle = '#ffd94d';
      c.beginPath(); c.arc(x, y, 10, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#ffd94d'; c.lineWidth = 3.5; c.lineCap = 'round';
      for (var i = 0; i < 8; i++) {
        var a = i / 8 * Math.PI * 2;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14);
        c.lineTo(x + Math.cos(a) * 19, y + Math.sin(a) * 19);
        c.stroke();
      }
    } else if (id === 'breeze') {
      c.strokeStyle = '#a8ecff'; c.lineWidth = 4; c.lineCap = 'round';
      [-8, 0, 8].forEach(function (dy, i) {
        c.beginPath();
        c.moveTo(x - 16, y + dy);
        c.quadraticCurveTo(x + 4, y + dy - 6, x + 16 - i * 5, y + dy);
        c.stroke();
      });
    } else {
      c.fillStyle = '#dfeaf2';
      c.beginPath(); c.ellipse(x, y - 5, 17, 10, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(x - 9, y - 11, 11, 8, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#57b6ff'; c.lineWidth = 3.5; c.lineCap = 'round';
      [-10, 0, 10].forEach(function (dx) {
        c.beginPath(); c.moveTo(x + dx, y + 7); c.lineTo(x + dx - 3, y + 16); c.stroke();
      });
    }
  }

  function drawHud(c, S) {
    var grad = c.createLinearGradient(0, 0, 0, DC.HUD_H);
    grad.addColorStop(0, '#0e5a68');
    grad.addColorStop(1, '#08303a');
    c.fillStyle = grad;
    c.fillRect(0, 0, W, DC.HUD_H);
    c.fillStyle = '#f2c14e';
    c.fillRect(0, DC.HUD_H - 4, W, 4);
    drawFish(c, DC.SPECIES[11], 46, 30, 66, 1, {});
    text(c, 'DAWNCATCH', 86, 23, 20, '#ffffff', 'left', '900');
    text(c, 'L A K E', 88, 45, 15, '#ffd94d', 'left', '900');
    pill(c, 222, 158, 'DAY ' + S.day, DC.fmtClock(S.dayLeft), '#7dffce');
    pill(c, 388, 176, 'GOLD', DC.fmtGold(S.gold), '#ffd94d', S.popGold);
    pill(c, 572, 162, 'CAUGHT', String(S.caught), '#57b6ff', S.popCaught);
    pill(c, 742, 150, 'COMBO', 'x' + Math.max(1, S.combo), '#ff8fa3');
    // weather pill with drawn icon
    rr(c, 900, 8, 170, 46, 12);
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.stroke();
    weatherIcon(c, S.weather, 926, 31);
    var wName = S.weather === 'rain' ? 'RAIN' : S.weather.toUpperCase();
    text(c, wName, 952, 24, 19, '#ffffff', 'left', '900');
    text(c, S.phaseName || 'DAWN', 952, 45, 15, '#a8ecff', 'left', '800');
    // goal pill with progress
    rr(c, 1078, 8, 190, 46, 12);
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.stroke();
    text(c, S.goalDone ? 'GOAL DONE!' : 'GOAL ' + DC.fmtGold(S.goal) + 'g',
         1173, 22, 17, S.goalDone ? '#7dffce' : '#ffffff', 'center', '900');
    rr(c, 1092, 36, 162, 11, 5);
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.fill();
    var gp = DC.clamp(S.dayEarned / S.goal, 0, 1);
    if (gp > 0) {
      rr(c, 1092, 36, Math.max(11, 162 * gp), 11, 5);
      c.fillStyle = S.goalDone ? '#7dffce' : '#ffd94d'; c.fill();
    }
  }

  // ---- right rail: log, shop, depth -------------------------------------
  function railHeader(c, y, label, hint) {
    rr(c, DC.RAIL_X + 10, y, DC.W - DC.RAIL_X - 20, 32, 10);
    c.fillStyle = '#0e5a68'; c.fill();
    text(c, label, DC.RAIL_X + 24, y + 17, 20, '#ffffff', 'left', '900');
    if (hint) text(c, hint, DC.W - 24, y + 17, 16, '#ffd94d', 'right', '900');
  }

  // Left-aligned text that shrinks to fit its slot instead of overlapping.
  function fitText(c, str, x, y, size, color, maxW, weight) {
    var s = size;
    c.font = (weight || '900') + ' ' + s + 'px "Trebuchet MS", Verdana, sans-serif';
    while (s > 12 && c.measureText(str).width > maxW) {
      s -= 1;
      c.font = (weight || '900') + ' ' + s + 'px "Trebuchet MS", Verdana, sans-serif';
    }
    text(c, str, x, y, s, color, 'left', weight);
  }

  function drawRail(c, S) {
    var x = DC.RAIL_X;
    c.fillStyle = '#fff6dd';
    c.fillRect(x, DC.HUD_H, W - x, H - DC.HUD_H);
    c.fillStyle = '#f2c14e';
    c.fillRect(x, DC.HUD_H, 5, H - DC.HUD_H);

    // catch log mini
    railHeader(c, 72, 'CATCH LOG', '[L]');
    var ly = 110;
    if (S.recent.length === 0) {
      text(c, 'No fish yet today.', x + 24, ly + 16, 19, '#7a6a4a', 'left', '700');
      text(c, 'Cast out and change that!', x + 24, ly + 44, 19, '#7a6a4a', 'left', '700');
      ly += 64;
    } else {
      S.recent.slice(0, 4).forEach(function (r) {
        var sp = DC.speciesById(r.spId);
        rr(c, x + 14, ly, W - x - 28, 38, 9);
        c.fillStyle = '#ffffff'; c.fill();
        c.lineWidth = 2.5; c.strokeStyle = DC.RARITY[sp.rarity].color; c.stroke();
        drawFish(c, sp, x + 48, ly + 19, 54, 1, {});
        fitText(c, sp.name, x + 90, ly + 13, 19, '#17323c', 108);
        text(c, r.kg.toFixed(1) + ' kg', x + 90, ly + 30, 16, '#7a6a4a', 'left', '800');
        text(c, '+' + DC.fmtGold(r.gold) + 'g', W - 22, ly + 20, 23, '#b8860b', 'right', '900');
        ly += 43;
      });
    }
    rr(c, x + 14, ly + 2, W - x - 28, 44, 10);
    c.fillStyle = '#0e5a68'; c.fill();
    c.lineWidth = 3; c.strokeStyle = '#ffd94d'; c.stroke();
    text(c, 'DAY WORTH', x + 22, ly + 25, 17, '#a8ecff', 'left', '900');
    text(c, DC.fmtGold(S.dayEarned) + ' gold', W - 20, ly + 25, 27, '#ffd94d', 'right', '900');
    ly += 53;

    // shop mini: the next upgrade in each row, with prices
    railHeader(c, ly, 'SHOP', '[S]');
    ly += 38;
    DC.SHOP.forEach(function (cat) {
      var equippedId = S.equipped[cat.key];
      var next = null, current = null;
      cat.items.forEach(function (it) {
        if (it.id === equippedId) current = it;
        if (!next && S.owned[cat.key].indexOf(it.id) < 0) next = it;
      });
      rr(c, x + 14, ly, W - x - 28, 38, 9);
      c.fillStyle = '#ffffff'; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(14,90,104,0.3)'; c.stroke();
      text(c, cat.cat, x + 22, ly + 20, 15, '#0e5a68', 'left', '900');
      if (next) {
        fitText(c, next.name, x + 82, ly + 13, 19, '#17323c', 110);
        fitText(c, 'now: ' + current.name, x + 82, ly + 30, 15, '#7a6a4a', 110, '700');
        text(c, DC.fmtGold(next.price) + 'g', W - 22, ly + 20, 23,
             S.gold >= next.price ? '#1d9e57' : '#c7431f', 'right', '900');
      } else {
        fitText(c, current.name, x + 82, ly + 13, 19, '#17323c', 110);
        text(c, 'best in the shop', x + 82, ly + 30, 15, '#7a6a4a', 'left', '700');
        text(c, 'MAX', W - 22, ly + 20, 21, '#b8860b', 'right', '900');
      }
      ly += 43;
    });
    ly += 3;

    // depth chart
    railHeader(c, ly, 'DEPTH CHART', '');
    ly += 38;
    var zoneBest = ['Sunny Dace 14g', 'Ember Bass 110g', 'Aurora Koi 900g'];
    var zoneFish = [DC.SPECIES[1], DC.SPECIES[6], DC.SPECIES[11]];
    DC.ZONES.forEach(function (z, i) {
      rr(c, x + 14, ly, W - x - 28, 38, 9);
      c.fillStyle = '#ffffff'; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(14,90,104,0.3)'; c.stroke();
      c.fillStyle = z.color;
      rr(c, x + 22, ly + 7, 15, 24, 5); c.fill();
      drawFish(c, zoneFish[i], x + 74, ly + 19, 54, 1, {});
      text(c, z.name, x + 106, ly + 13, 18, '#17323c', 'left', '900');
      text(c, zoneBest[i], x + 106, ly + 30, 15, '#7a6a4a', 'left', '800');
      ly += 43;
    });
    ly += 3;

    // quest target
    var questSp = DC.speciesById(S.quest.spId);
    rr(c, x + 14, ly, W - x - 28, 58, 10);
    c.fillStyle = S.quest.done ? '#dff7e4' : '#ffe9f2'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = S.quest.done ? '#1d9e57' : '#e14b6d'; c.stroke();
    drawFish(c, questSp, x + 54, ly + 29, 62, 1, {});
    text(c, S.quest.done ? 'TARGET CAUGHT!' : 'TARGET FISH', x + 92, ly + 18, 18,
         S.quest.done ? '#1d9e57' : '#e14b6d', 'left', '900');
    fitText(c, questSp.name + '  +' + S.quest.bonus + 'g', x + 92, ly + 42, 20, '#17323c', 178);
  }

  // ---- bottom bar ---------------------------------------------------------
  function drawBaitIcon(c, bait, x, y) {
    c.fillStyle = bait.icon;
    if (bait.id === 'worm') {
      c.strokeStyle = bait.icon; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x - 14, y + 8);
      c.quadraticCurveTo(x - 4, y - 12, x + 4, y + 4);
      c.quadraticCurveTo(x + 10, y + 14, x + 16, y - 6);
      c.stroke();
    } else if (bait.id === 'corn') {
      c.beginPath(); c.ellipse(x, y, 11, 16, 0.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3fae5a';
      c.beginPath(); c.ellipse(x - 10, y + 12, 12, 5, -0.7, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(160,110,0,0.6)';
      [-6, 0, 6].forEach(function (dy) {
        c.beginPath(); c.arc(x + dy * 0.4, y + dy, 2.4, 0, Math.PI * 2); c.fill();
      });
    } else if (bait.id === 'shrimp') {
      c.strokeStyle = bait.icon; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.arc(x, y, 13, 0.6, Math.PI * 1.75); c.stroke();
      c.strokeStyle = '#e14b6d'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x + 12, y - 10); c.lineTo(x + 22, y - 20); c.stroke();
      c.beginPath(); c.moveTo(x + 14, y - 6); c.lineTo(x + 25, y - 12); c.stroke();
    } else {
      var g = c.createRadialGradient(x, y, 2, x, y, 24);
      g.addColorStop(0, 'rgba(125,255,206,0.95)');
      g.addColorStop(1, 'rgba(125,255,206,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2); c.fill();
      drawFish(c, DC.SPECIES[9], x, y, 40, 1, {});
    }
  }

  function barMeter(c, x, y, w, h, frac, fill, label, labelColor) {
    rr(c, x, y, w, h, h / 2);
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.fill();
    if (frac > 0.005) {
      rr(c, x + 3, y + 3, Math.max(h - 6, (w - 6) * DC.clamp(frac, 0, 1)), h - 6, (h - 6) / 2);
      c.fillStyle = fill; c.fill();
    }
    if (label) text(c, label, x + w / 2, y + h / 2 + 1, 21, labelColor || '#ffffff', 'center', '900');
  }

  function drawBottom(c, S) {
    var y = DC.BOTTOM_Y;
    var grad = c.createLinearGradient(0, y, 0, H);
    grad.addColorStop(0, '#0e5a68');
    grad.addColorStop(1, '#08303a');
    c.fillStyle = grad;
    c.fillRect(0, y, DC.RAIL_X, H - y);
    c.fillStyle = '#f2c14e';
    c.fillRect(0, y, DC.RAIL_X, 4);

    // bait slots
    text(c, 'BAIT', 16, y + 15, 17, '#a8ecff', 'left', '900');
    var baitCat = DC.SHOP[1];
    baitCat.items.forEach(function (bait, i) {
      var bx = 14 + i * 66, by = y + 28;
      var owned = S.owned.bait.indexOf(bait.id) >= 0;
      var active = S.equipped.bait === bait.id;
      rr(c, bx, by, 60, 52, 10);
      c.fillStyle = active ? '#ffd94d' : 'rgba(255,255,255,0.14)'; c.fill();
      c.lineWidth = active ? 3.5 : 2;
      c.strokeStyle = active ? '#ffffff' : 'rgba(255,255,255,0.35)'; c.stroke();
      c.globalAlpha = owned ? 1 : 0.38;
      drawBaitIcon(c, bait, bx + 30, by + 20);
      c.globalAlpha = 1;
      text(c, owned ? bait.name.split(' ')[0].toUpperCase() : bait.price + 'g',
           bx + 30, by + 43, 15, active ? '#17323c' : '#ffffff', 'center', '900');
      DC.buttons.push({ id: 'bait:' + bait.id, x: bx, y: by, w: 60, h: 52 });
    });

    // centre: state readout
    var cx0 = 292, cw = 448;
    if (S.mode === 'reeling' && S.fish) {
      var f = S.fish;
      var prog = DC.clamp(1 - f.dist / f.startDist, 0, 1);
      text(c, 'REEL', cx0, y + 16, 19, '#a8ecff', 'left', '900');
      barMeter(c, cx0 + 66, y + 4, cw - 66, 24, prog, '#57b6ff',
               Math.round(prog * 100) + '%  ' + f.sp.name);
      text(c, 'TENSION', cx0, y + 47, 16, '#a8ecff', 'left', '900');
      var tx = cx0 + 98, tw = cw - 98;
      rr(c, tx, y + 31, tw, 32, 16);
      c.fillStyle = 'rgba(0,0,0,0.5)'; c.fill();
      // colour zones only: slack blue, safe green, amber, danger red.
      // The needle and the hint line below say the rest.
      rr(c, tx + 3, y + 34, tw * 0.22, 26, 12);
      c.fillStyle = 'rgba(87,182,255,0.55)'; c.fill();
      rr(c, tx + tw * 0.25, y + 34, tw * 0.5, 26, 10);
      c.fillStyle = '#2ecc71'; c.fill();
      rr(c, tx + tw * 0.75, y + 34, tw * 0.07, 26, 8);
      c.fillStyle = '#ffb03d'; c.fill();
      rr(c, tx + tw * 0.82, y + 34, tw * 0.18 - 3, 26, 10);
      c.fillStyle = '#e74c3c'; c.fill();
      var needleX = tx + tw * DC.clamp(f.tension / 100, 0, 1);
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(needleX - 9, y + 24); c.lineTo(needleX + 9, y + 24);
      c.lineTo(needleX, y + 36); c.closePath(); c.fill();
      rr(c, needleX - 6, y + 28, 12, 40, 6); c.fill();
      c.strokeStyle = '#08303a'; c.lineWidth = 2.5; c.stroke();
      var hint = f.surge > 0.6 ? 'IT SURGES - RELEASE TO EASE OFF!' :
                 f.tension > 82 ? 'DANGER - LINE SNAPS! RELEASE!' :
                 f.tension < 14 ? 'TOO SLACK - HOLD TO REEL!' :
                 'HOLD = pull  -  RELEASE = slack';
      text(c, hint, cx0 + cw / 2, y + 76, 18,
           f.surge > 0.6 || f.tension > 82 ? '#ffb03d' : '#ffffff', 'center', '900');
    } else if (S.mode === 'charging' || S.mode === 'aim') {
      text(c, 'CAST POWER', cx0, y + 22, 17, '#a8ecff', 'left', '900');
      var pCol = S.power > 85 ? '#e74c3c' : S.power > 55 ? '#ffb03d' : '#2ecc71';
      barMeter(c, cx0 + 126, y + 7, cw - 126, 30, S.power / 100, pCol,
               S.mode === 'charging' ? Math.round(S.power) + '% POWER' : 'hold SPACE / mouse');
      var angDeg = Math.round(-S.aimAngle * 180 / Math.PI);
      text(c, 'ANGLE ' + angDeg + '°  -  farther cast, deeper fish',
           cx0 + cw / 2, y + 52, 19, '#ffffff', 'center', '800');
      text(c, S.message || '', cx0 + cw / 2, y + 74, 18, '#ffd94d', 'center', '900');
    } else if (S.mode === 'waiting' || S.mode === 'bite' || S.mode === 'flying') {
      var msg = S.mode === 'bite' ? 'BITE! SPACE / CLICK TO HOOK!' :
                S.mode === 'flying' ? 'CAST AWAY...' :
                'WATCH THE BOBBER - BITE! = press SPACE';
      outlined(c, msg, cx0 + cw / 2, y + 32, S.mode === 'bite' ? 31 : 24,
               S.mode === 'bite' ? '#ffd94d' : '#ffffff', 'center');
      text(c, S.message || '', cx0 + cw / 2, y + 66, 18, '#a8ecff', 'center', '800');
    } else {
      text(c, S.message || '', cx0 + cw / 2, y + 40, 20, '#ffffff', 'center', '900');
    }

    // right buttons
    button(c, 'shop', 756, y + 14, 104, 42, 'SHOP [S]', '#f2c14e', '#17323c', 19);
    button(c, 'log', 868, y + 14, 104, 42, 'LOG [L]', '#57b6ff', '#ffffff', 19);
    button(c, 'help', 756, y + 62, 104, 24, 'HELP [H]', 'rgba(255,255,255,0.2)', '#ffffff', 15);
    button(c, 'mute', 868, y + 62, 104, 24, S.muted ? 'SOUND OFF [M]' : 'SOUND ON [M]',
           'rgba(255,255,255,0.2)', '#ffffff', 15);
  }

  // ---- action layer over the scene ---------------------------------------
  function drawAction(c, S, rod) {
    var t = S.time;
    drawSplashRings(c, S);

    if (S.mode === 'aim' || S.mode === 'charging') {
      // predicted arc, dotted
      var sim = DC.simulateCast(S);
      sim.points.forEach(function (p, i) {
        if (i % 2 === 0) {
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(p.x, p.y, 5.5, 0, Math.PI * 2); c.fill();
          c.strokeStyle = 'rgba(8,90,104,0.75)'; c.lineWidth = 2; c.stroke();
        }
      });
      var zone = DC.ZONES[DC.zoneAtX(sim.landX)];
      c.strokeStyle = zone.color; c.lineWidth = 4;
      c.beginPath();
      c.ellipse(sim.landX, DC.WATER_Y + 4, 34 + Math.sin(t * 5) * 5, 11, 0, 0, Math.PI * 2);
      c.stroke();
      var labelX = DC.clamp(sim.landX, 430, 900);
      outlined(c, zone.name, labelX, DC.WATER_Y - 30, 19, zone.color, 'center');
      var bobAt = S.poseBobber || { x: rod.tipX + 26, y: rod.tipY + 52 };
      drawLine(c, rod.tipX, rod.tipY, bobAt.x, bobAt.y - 10, S.poseBobber ? 34 : 4, '#ffffff', 4);
      drawBobber(c, bobAt.x, bobAt.y, 0);
      if (S.overlay) {
        // shop / log panel covers the scene; no phase banner peeking out
      } else if (S.mode === 'charging') {
        phaseBanner(c, 312, 72, 484, 70, '#e4572e',
                    'CAST!  ' + Math.round(S.power) + '% POWER',
                    'RELEASE into ' + zone.name + ' water - then BITE! = SPACE');
      } else {
        phaseBanner(c, 312, 72, 484, 70, '#0e7a8c',
                    'AIM YOUR CAST',
                    'HOLD to charge - farther = deeper, rarer fish');
      }
    }

    if (S.mode === 'flying') {
      drawLine(c, rod.tipX, rod.tipY, S.bobber.x, S.bobber.y, 26, '#ffffff', 4);
      drawBobber(c, S.bobber.x, S.bobber.y, 0);
      phaseBanner(c, 312, 72, 484, 70, '#e4572e', 'CAST AWAY!',
                  'Watch the bobber - BITE! means press SPACE');
    }

    if (S.mode === 'waiting' || S.mode === 'bite') {
      var bobY = DC.WATER_Y + 2 + Math.sin(t * 2.6) * 4 + (S.mode === 'bite' ? 14 : S.nibble * 7);
      drawLine(c, rod.tipX, rod.tipY, S.bobber.x, bobY - 30, 40, '#ffffff', 4);
      drawBobber(c, S.bobber.x, bobY, S.mode === 'bite' ? 8 : 0);
      if (S.mode === 'bite') {
        var pulse = 1 + Math.sin(t * 18) * 0.14;
        c.save();
        c.translate(S.bobber.x, bobY - 96); c.scale(pulse, pulse);
        c.fillStyle = '#e74c3c';
        c.beginPath(); c.arc(0, 0, 36, 0, Math.PI * 2); c.fill();
        c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke();
        text(c, '!', 0, 2, 54, '#ffffff', 'center', '900');
        c.restore();
        var biteX = DC.clamp(S.bobber.x, 300, 800);
        phaseBanner(c, biteX, bobY - 196, 460, 66, '#e74c3c',
                    'BITE!  HOOK IT!', 'Press SPACE / CLICK right now');
      } else {
        phaseBanner(c, 312, 72, 484, 70, '#0e7a8c', 'WAIT FOR THE BITE...',
                    'Press SPACE the instant the bobber dips');
      }
    }

    if (S.mode === 'reeling' && S.fish) {
      var f = S.fish;
      var mouthX = f.x - f.len * 0.47, mouthY = f.y - f.len * f.sp.shape * 0.06;
      // splash crown where the fish breaks the surface: foam, rings of
      // droplets and spray arcs, so the fish is clearly IN the water
      var foamW = f.len * 0.62;
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.beginPath();
      c.ellipse(f.x, DC.WATER_Y + 8, foamW, 20, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(168,236,255,0.9)';
      c.beginPath();
      c.ellipse(f.x, DC.WATER_Y + 14, foamW * 1.18, 15, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.lineWidth = 6; c.lineCap = 'round';
      for (var spI = 0; spI < 9; spI++) {
        var spA = Math.PI * (0.08 + spI * 0.105);
        var spR = foamW * (0.55 + (spI % 3) * 0.22);
        var spX = f.x + Math.cos(spA) * spR;
        var spY = DC.WATER_Y + 4 - Math.sin(spA) * (46 + (spI % 4) * 17);
        c.beginPath();
        c.moveTo(f.x + Math.cos(spA) * foamW * 0.4, DC.WATER_Y + 2);
        c.quadraticCurveTo(spX, spY - 26, spX + Math.cos(spA) * 22, spY + 30);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(spX, spY - 8, 6.5, 0, Math.PI * 2); c.fill();
      }
      // thrashing fish, half out of the water at the surface
      var tilt = Math.sin(t * 9) * 0.13 - 0.1;
      drawFish(c, f.sp, f.x, f.y, f.len, -1, { tilt: tilt });
      // foam band across the belly at the surface line: water contact
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.beginPath();
      c.ellipse(f.x, DC.WATER_Y + 12, foamW * 0.94, 15, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(168,236,255,0.85)';
      c.beginPath();
      c.ellipse(f.x - foamW * 0.3, DC.WATER_Y + 20, foamW * 0.55, 10, 0, 0, Math.PI * 2); c.fill();
      c.beginPath();
      c.ellipse(f.x + foamW * 0.38, DC.WATER_Y + 21, foamW * 0.48, 9, 0, 0, Math.PI * 2); c.fill();
      // thick line, rod tip curving down to a hook in the fish's mouth,
      // with the bobber riding the line so the whole rig reads at once
      var lineCol = f.tension > 82 ? '#ff5c4d' : f.tension > 60 ? '#ffd94d' : '#ffffff';
      var sag = f.tension > 40 ? 16 : 44;
      drawLine(c, rod.tipX, rod.tipY, mouthX, mouthY, sag, lineCol, 5);
      var bobT = 0.3;
      var bobLineX = rod.tipX + (mouthX - rod.tipX) * bobT;
      var bobLineY = rod.tipY + (mouthY - rod.tipY) * bobT + sag * 0.64;
      drawBobber(c, bobLineX, bobLineY, 0);
      // the hook itself, bright steel in the corner of the mouth
      c.strokeStyle = '#08303a'; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath();
      c.arc(mouthX + 2, mouthY + 10, 13, Math.PI * 0.9, Math.PI * 2.05);
      c.stroke();
      c.strokeStyle = '#f4fbff'; c.lineWidth = 4.5;
      c.beginPath();
      c.arc(mouthX + 2, mouthY + 10, 13, Math.PI * 0.9, Math.PI * 2.05);
      c.stroke();
      c.fillStyle = '#ffd94d';
      c.beginPath(); c.arc(mouthX, mouthY, 7, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#08303a'; c.lineWidth = 2.5; c.stroke();
      // small name plate under the fish: rarity, weight, worth
      var plateW = Math.max(300, f.sp.name.length * 14 + 80);
      var plateX = DC.clamp(f.x - plateW / 2, 330, DC.RAIL_X - plateW - 10);
      var plateY = Math.min(640, f.y + f.len * f.sp.shape * 0.62 + 26);
      rr(c, plateX, plateY, plateW, 50, 12);
      c.fillStyle = 'rgba(6,42,52,0.78)'; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = DC.RARITY[f.sp.rarity].color; c.stroke();
      text(c, f.sp.name, plateX + plateW / 2, plateY + 17, 23, '#ffffff', 'center', '900');
      text(c, DC.RARITY[f.sp.rarity].label + '  -  ' + f.kg.toFixed(1) + ' kg  -  worth ' +
              DC.fmtGold(f.sp.price) + 'g',
           plateX + plateW / 2, plateY + 38, 17, DC.RARITY[f.sp.rarity].color, 'center', '900');
      if (f.surge > 0.6) {
        outlined(c, '<< SURGE - RELEASE! <<', f.x, plateY + 76, 26, '#ffb03d', 'center');
      }
      if (f.sp.rarity === 'legendary' || f.sp.rarity === 'epic') {
        phaseBanner(c, DC.RAIL_X / 2, 76, 620, 50,
                    f.sp.rarity === 'legendary' ? '#ffd94d' : '#c792ff',
                    '★ ' + DC.RARITY[f.sp.rarity].label + ' ON THE LINE ★', null);
      }
      if (f.tension > 88) {
        c.strokeStyle = 'rgba(231,76,60,' + (0.4 + Math.sin(t * 14) * 0.3) + ')';
        c.lineWidth = 10;
        c.strokeRect(5, DC.HUD_H + 5, DC.RAIL_X - 10, DC.BOTTOM_Y - DC.HUD_H - 10);
      }
    }

    drawParticles(c, S);
  }

  // ---- overlays -------------------------------------------------------------
  function dimScene(c) {
    c.fillStyle = 'rgba(6,36,44,0.55)';
    c.fillRect(0, DC.HUD_H, W, H - DC.HUD_H);
  }

  function drawShop(c, S) {
    dimScene(c);
    panel(c, 24, 84, 1232, 616, '#fff6dd', '#0e5a68');
    rr(c, 24, 84, 1232, 62, 14);
    c.fillStyle = '#0e5a68'; c.fill();
    text(c, 'LAKESIDE SHOP', 64, 116, 36, '#ffffff', 'left', '900');
    text(c, 'DAY WORTH  ' + DC.fmtGold(S.dayEarned) + ' gold', 640, 116, 26, '#a8ecff', 'center', '900');
    text(c, 'GOLD  ' + DC.fmtGold(S.gold), 1216, 116, 32, '#ffd94d', 'right', '900');
    var y = 156;
    DC.SHOP.forEach(function (cat) {
      text(c, cat.cat, 64, y + 13, 21, '#0e5a68', 'left', '900');
      cat.items.forEach(function (it, i) {
        var x = 64 + i * 290, w = 274, h = 84, yy = y + 28;
        var owned = S.owned[cat.key].indexOf(it.id) >= 0;
        var active = S.equipped[cat.key] === it.id;
        rr(c, x, yy, w, h, 12);
        c.fillStyle = active ? '#dff7e4' : '#ffffff'; c.fill();
        c.lineWidth = active ? 4 : 2.5;
        c.strokeStyle = active ? '#1d9e57' : 'rgba(14,90,104,0.35)'; c.stroke();
        if (cat.key === 'bait') drawBaitIcon(c, it, x + 34, yy + 30);
        else if (cat.key === 'rod') {
          c.strokeStyle = '#6e4f30'; c.lineWidth = 5; c.lineCap = 'round';
          c.beginPath(); c.moveTo(x + 14, yy + 46);
          c.quadraticCurveTo(x + 34, yy + 8, x + 56, yy + 14); c.stroke();
        } else if (cat.key === 'line') {
          c.strokeStyle = '#57b6ff'; c.lineWidth = 4;
          c.beginPath(); c.arc(x + 34, yy + 30, 17, 0, Math.PI * 2); c.stroke();
          c.beginPath(); c.arc(x + 34, yy + 30, 9, 0, Math.PI * 2); c.stroke();
        } else {
          c.fillStyle = it.id === 'dock' ? '#a06a35' : '#c75b39';
          c.beginPath();
          c.moveTo(x + 10, yy + 36); c.lineTo(x + 60, yy + 36);
          c.lineTo(x + 50, yy + 52); c.lineTo(x + 20, yy + 52);
          c.closePath(); c.fill();
        }
        text(c, it.name, x + 68, yy + 18, 22, '#17323c', 'left', '900');
        text(c, it.note, x + 68, yy + 41, 16, '#7a6a4a', 'left', '700');
        var label, fill, col;
        if (active) { label = 'EQUIPPED'; fill = '#1d9e57'; col = '#ffffff'; }
        else if (owned) { label = 'EQUIP - free'; fill = '#57b6ff'; col = '#ffffff'; }
        else if (S.gold >= it.price) { label = 'BUY  ' + DC.fmtGold(it.price) + 'g'; fill = '#f2c14e'; col = '#17323c'; }
        else { label = DC.fmtGold(it.price) + 'g - need more'; fill = '#d8cfb8'; col = '#7a6a4a'; }
        button(c, 'buy:' + cat.key + ':' + it.id, x + 14, yy + h - 34, w - 28, 29, label, fill, col, 20);
      });
      y += 124;
    });
    var kit = ['rod', 'bait', 'line', 'boat'].map(function (key) {
      return DC.shopItem(key, S.equipped[key]).name;
    }).join('   -   ');
    text(c, 'Equipped:  ' + kit, 640, 654, 20, '#7a6a4a', 'center', '800');
    text(c, 'DAY WORTH ' + DC.fmtGold(S.dayEarned) + ' gold   -   CAUGHT ' + S.caught +
            ' fish   -   best combo x' + Math.max(1, S.bestCombo) +
            '   -   click a card to buy or equip   -   [S] / [Esc] close',
         640, 684, 22, '#0e5a68', 'center', '900');
  }

  function drawLog(c, S) {
    dimScene(c);
    panel(c, 24, 84, 1232, 616, '#fff6dd', '#0e5a68');
    rr(c, 24, 84, 1232, 62, 14);
    c.fillStyle = '#0e5a68'; c.fill();
    text(c, 'CATCH LOG BOOK', 64, 116, 36, '#ffffff', 'left', '900');
    var speciesFound = 0;
    DC.SPECIES.forEach(function (sp) { if (S.log[sp.id] && S.log[sp.id].count > 0) speciesFound++; });
    text(c, speciesFound + ' / ' + DC.SPECIES.length + ' species', 1216, 116, 28, '#ffd94d', 'right', '900');
    DC.SPECIES.forEach(function (sp, i) {
      var col = i % 4, row = Math.floor(i / 4);
      var x = 56 + col * 296, y = 162 + row * 142, w = 280, h = 130;
      var entry = S.log[sp.id];
      var found = entry && entry.count > 0;
      rr(c, x, y, w, h, 12);
      c.fillStyle = found ? '#ffffff' : 'rgba(20,60,80,0.12)'; c.fill();
      c.lineWidth = 3;
      c.strokeStyle = found ? DC.RARITY[sp.rarity].color : 'rgba(20,60,80,0.25)'; c.stroke();
      if (found) {
        drawFish(c, sp, x + w / 2, y + 34, sp.shape > 0.45 ? 116 : 146, 1, {});
        text(c, sp.name, x + w / 2, y + 74, 22, '#17323c', 'center', '900');
        text(c, DC.RARITY[sp.rarity].label + '  -  caught x' + entry.count +
                '  -  best ' + entry.best.toFixed(1) + ' kg',
             x + w / 2, y + 97, 16, DC.RARITY[sp.rarity].dark, 'center', '900');
        text(c, DC.ZONES[sp.zone].name + ' water  -  worth ~' + DC.fmtGold(sp.price) + ' gold',
             x + w / 2, y + 117, 16, '#7a6a4a', 'center', '800');
      } else {
        drawFish(c, sp, x + w / 2, y + 36, 146, 1, { silhouette: true });
        text(c, '???', x + w / 2, y + 74, 23, '#7a8a92', 'center', '900');
        text(c, DC.RARITY[sp.rarity].label + '  -  ' + DC.ZONES[sp.zone].name + ' water',
             x + w / 2, y + 97, 16, '#7a8a92', 'center', '800');
        text(c, 'not caught yet - worth ~' + DC.fmtGold(sp.price) + ' gold',
             x + w / 2, y + 117, 16, '#7a8a92', 'center', '800');
      }
    });
    var recentStr = S.recent.slice(0, 4).map(function (r) {
      return DC.speciesById(r.spId).name + ' ' + r.kg.toFixed(1) + 'kg +' + r.gold + 'g';
    }).join('    ');
    text(c, 'DAY WORTH  ' + DC.fmtGold(S.dayEarned) + ' gold      CAUGHT ' + S.caught +
            ' today      best combo x' + Math.max(1, S.bestCombo) +
            '      goal ' + DC.fmtGold(S.goal) + 'g',
         640, 604, 28, '#0e5a68', 'center', '900');
    text(c, recentStr ? 'Recent catches:  ' + recentStr : 'Recent: nothing yet - the lake is waiting.',
         640, 638, 19, '#7a6a4a', 'center', '800');
    text(c, '[L] or [Esc] to close', 640, 670, 18, '#7a6a4a', 'center', '700');
  }

  function drawHelp(c, S) {
    dimScene(c);
    panel(c, 240, 110, 800, 560, '#fff6dd', '#0e5a68');
    text(c, 'HOW TO FISH', 640, 152, 40, '#0e5a68', 'center', '900');
    var rows = [
      ['AIM', 'mouse, or LEFT / RIGHT arrow keys'],
      ['CAST', 'hold SPACE or mouse to charge, release to cast'],
      ['HOOK', 'press SPACE / click the instant the bobber dips'],
      ['REEL', 'hold to reel in, release when the fish surges'],
      ['TENSION', 'keep the needle in the green - red snaps the line'],
      ['SHOP', '[S] rods, bait, line and boats for your gold'],
      ['LOG', '[L] every species you have caught, and the day worth'],
      ['PAUSE / SOUND', '[P] pause      [M] mute      [R] restart the day']
    ];
    rows.forEach(function (r, i) {
      var y = 206 + i * 52;
      rr(c, 280, y - 22, 190, 44, 10);
      c.fillStyle = '#0e5a68'; c.fill();
      text(c, r[0], 375, y, 20, '#ffd94d', 'center', '900');
      text(c, r[1], 492, y, 21, '#17323c', 'left', '800');
    });
    text(c, 'Deeper water holds rarer fish. Dawn, dusk and rain stir them up.',
         640, 640, 19, '#7a6a4a', 'center', '800');
  }

  function drawCatchCard(c, S) {
    var f = S.lastCatch;
    if (!f) return;
    dimScene(c);
    var rar = DC.RARITY[f.sp.rarity];
    panel(c, 266, 128, 748, 520, '#fff6dd', rar.color);
    rr(c, 266, 128, 748, 66, 14);
    c.fillStyle = rar.dark; c.fill();
    var stars = '';
    for (var i = 0; i < rar.stars; i++) stars += '★';
    text(c, stars + '  ' + rar.label + ' CATCH  ' + stars, 640, 162, 34, '#ffffff', 'center', '900');
    // the catch, counted out loud: +1 and the running total for the day
    rr(c, 430, 206, 420, 42, 21);
    c.fillStyle = '#1d9e57'; c.fill();
    c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.stroke();
    text(c, '+1 CAUGHT!   CAUGHT ' + S.caught + ' TODAY', 640, 228, 24, '#ffffff', 'center', '900');
    // sparkles behind the fish
    for (var si = 0; si < 14; si++) {
      var sx = 330 + ((si * 173) % 620), sy = 226 + ((si * 97) % 180);
      c.fillStyle = 'rgba(242,193,78,0.8)';
      c.beginPath(); c.arc(sx, sy, 3 + (si % 3) * 1.6, 0, Math.PI * 2); c.fill();
    }
    drawFish(c, f.sp, 640, 344, Math.min(520, 200 + f.kg * 34), 1, {});
    text(c, f.sp.name, 640, 448, 46, '#17323c', 'center', '900');
    var stats = [
      ['WEIGHT', f.kg.toFixed(1) + ' kg'],
      ['LENGTH', f.lenCm + ' cm'],
      ['COMBO', 'x' + f.combo],
      ['SOLD FOR', DC.fmtGold(f.gold) + ' gold']
    ];
    stats.forEach(function (st, i) {
      var x = 306 + i * 176;
      rr(c, x, 482, 164, 74, 12);
      c.fillStyle = '#ffffff'; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = 'rgba(14,90,104,0.35)'; c.stroke();
      text(c, st[0], x + 82, 504, 16, '#7a6a4a', 'center', '900');
      text(c, st[1], x + 82, 532, 25, i === 3 ? '#b8860b' : '#17323c', 'center', '900');
    });
    if (f.questBonus) {
      text(c, 'TARGET FISH BONUS  +' + f.questBonus + ' gold!', 640, 584, 24, '#e14b6d', 'center', '900');
    }
    text(c, 'SPACE / click to keep fishing', 640, 618, 21, '#0e5a68', 'center', '900');
  }

  // The title screen is a game poster: the whole canvas is the lake at
  // sunset, the legendary koi leaping on the line, the angler leaning
  // back on the dock. Small title, one start prompt, nothing else.
  function drawTitle(c, S) {
    var t = S.time;
    var WY = 512;                       // poster waterline
    // sunset sky
    var sky = c.createLinearGradient(0, 0, 0, WY + 30);
    sky.addColorStop(0, '#6a55b8');
    sky.addColorStop(0.45, '#e86a8a');
    sky.addColorStop(0.78, '#ff9a5c');
    sky.addColorStop(1, '#ffd9a0');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, WY + 30);
    // low sun with a wide glow, behind the leaping fish
    var sunX = 1128, sunY = 392;
    var glow = c.createRadialGradient(sunX, sunY, 20, sunX, sunY, 300);
    glow.addColorStop(0, 'rgba(255,236,170,0.95)');
    glow.addColorStop(0.4, 'rgba(255,190,110,0.55)');
    glow.addColorStop(1, 'rgba(255,160,90,0)');
    c.fillStyle = glow;
    c.beginPath(); c.arc(sunX, sunY, 300, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff3c4';
    c.beginPath(); c.arc(sunX, sunY, 78, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,170,80,0.85)'; c.lineWidth = 5; c.stroke();
    // clouds and birds
    drawCloud(c, 660 + Math.sin(t * 0.2) * 14, 92, 0.9, 0.75);
    drawCloud(c, 1080, 150, 0.7, 0.7);
    drawCloud(c, 420, 196, 0.55, 0.55);
    c.strokeStyle = 'rgba(50,35,80,0.8)'; c.lineWidth = 3.5; c.lineCap = 'round';
    for (var bi = 0; bi < 4; bi++) {
      var bx = 560 + bi * 120 + Math.sin(t * 0.7 + bi * 2) * 16;
      var by = 150 + bi * 30 + Math.sin(t * 2 + bi) * 5;
      var flap = Math.sin(t * 7 + bi * 1.7) * 6;
      c.beginPath();
      c.moveTo(bx - 14, by + flap);
      c.quadraticCurveTo(bx - 5, by - 7, bx, by);
      c.quadraticCurveTo(bx + 5, by - 7, bx + 14, by + flap);
      c.stroke();
    }
    // pine shore silhouette across the full width
    c.fillStyle = '#2e6b4f';
    c.beginPath();
    c.moveTo(0, WY);
    c.quadraticCurveTo(320, 424, 680, 478);
    c.quadraticCurveTo(980, 436, W, 484);
    c.lineTo(W, WY);
    c.closePath(); c.fill();
    drawPines(c, WY + 4, '#1d4a38', 4.2, 52, 112);
    // the lake
    var wat = c.createLinearGradient(0, WY, 0, H);
    wat.addColorStop(0, '#35c2b2');
    wat.addColorStop(0.35, '#1d93a8');
    wat.addColorStop(1, '#0d5a74');
    c.fillStyle = wat;
    c.fillRect(0, WY, W, H - WY);
    // sun glitter path, broken up so it sparkles instead of striping
    c.fillStyle = 'rgba(255,240,170,0.4)';
    for (var gi = 0; gi < 30; gi++) {
      var gy = WY + 12 + gi * 9.5;
      var gw = 34 + ((gi * 53) % 90) + Math.sin(t * 3 + gi * 1.8) * 16;
      var gx = sunX - 120 + ((gi * 97) % 240) + Math.sin(gi * 4.7 + t * 2) * 14;
      rr(c, gx - gw / 2, gy, gw, 4, 2);
      c.fill();
    }
    // quiet life under the surface
    drawFish(c, DC.SPECIES[6], 760, 706 + Math.sin(t * 2) * 5, 128, 1, { silhouette: true });
    drawFish(c, DC.SPECIES[4], 1046, 744 + Math.sin(t * 2.4 + 2) * 5, 104, -1, { silhouette: true });
    drawFish(c, DC.SPECIES[1], 566, 752 + Math.sin(t * 2.8 + 4) * 4, 84, 1, { silhouette: true });
    drawLily(c, 520, WY + 34, 1.0, true);
    drawLily(c, 1186, WY + 52, 0.9, true);
    drawReeds(c, 1216, WY + 66, 5, t, 118);

    // dock, boat and angler, scaled up for the poster
    var SC = 1.18, OY = 86;
    c.save();
    c.translate(0, OY); c.scale(SC, SC);
    var rod = drawDockAndAngler(c, S);
    c.restore();
    var tipX = rod.tipX * SC, tipY = rod.tipY * SC + OY;

    // the Aurora Koi, mid-leap, head up toward the rod
    var koi = DC.speciesById('koi');
    var fx = 856, fy = 336 + Math.sin(t * 1.6) * 8, flen = 505;
    var tilt = -0.38 + Math.sin(t * 2.2) * 0.035;
    var mouthX = fx - Math.cos(tilt) * flen * 0.5;
    var mouthY = fy + Math.sin(tilt) * flen * 0.5;
    var tailX = fx + Math.cos(tilt) * flen * 0.52;
    // splash crown where the tail leaves the water
    c.fillStyle = 'rgba(255,255,255,0.92)';
    c.beginPath(); c.ellipse(tailX - 30, WY + 10, 150, 22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(168,236,255,0.9)';
    c.beginPath(); c.ellipse(tailX - 30, WY + 20, 182, 16, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 7;
    for (var spI = 0; spI < 9; spI++) {
      var spA = Math.PI * (0.1 + spI * 0.1);
      var spR = 96 + (spI % 3) * 42;
      var spX = tailX - 30 + Math.cos(spA) * spR;
      var spY = WY - Math.sin(spA) * (70 + (spI % 4) * 26);
      c.beginPath();
      c.moveTo(tailX - 30 + Math.cos(spA) * 70, WY + 2);
      c.quadraticCurveTo(spX, spY - 30, spX + Math.cos(spA) * 26, spY + 38);
      c.stroke();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(spX, spY - 10, 7.5, 0, Math.PI * 2); c.fill();
    }
    // spray droplets trailing the leap arc
    for (var dr = 0; dr < 46; dr++) {
      var da = dr / 46;
      var dx = mouthX + 60 + da * (tailX - mouthX - 40) + Math.sin(dr * 12.9) * 26;
      var dy = mouthY + 90 + da * da * (WY - mouthY - 60) + Math.cos(dr * 7.7) * 22;
      c.globalAlpha = 0.35 + 0.6 * da;
      c.fillStyle = dr % 3 ? '#ffffff' : '#a8ecff';
      c.beginPath(); c.arc(dx, dy, 3 + (dr % 4) * 1.7, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    drawFish(c, koi, fx, fy, flen, -1, { tilt: tilt });
    // foam where the belly grazes the surface
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath(); c.ellipse(fx + 80, WY + 12, 118, 15, 0, 0, Math.PI * 2); c.fill();
    // thick taut line, rod tip to the hook in the koi's mouth,
    // bobber riding the line
    drawLine(c, tipX, tipY, mouthX, mouthY, 10, '#ffffff', 5);
    drawBobber(c, tipX + (mouthX - tipX) * 0.42, tipY + (mouthY - tipY) * 0.42 + 8, 0);
    c.strokeStyle = '#08303a'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.arc(mouthX + 4, mouthY + 14, 16, Math.PI * 0.9, Math.PI * 2.05); c.stroke();
    c.strokeStyle = '#f4fbff'; c.lineWidth = 5;
    c.beginPath(); c.arc(mouthX + 4, mouthY + 14, 16, Math.PI * 0.9, Math.PI * 2.05); c.stroke();
    c.fillStyle = '#ffd94d';
    c.beginPath(); c.arc(mouthX, mouthY, 8, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#08303a'; c.lineWidth = 2.5; c.stroke();

    // small title, top left
    outlined(c, 'DAWNCATCH', 50, 66, 58, '#ffffff', 'left');
    outlined(c, 'L A K E', 53, 118, 36, '#ffd94d', 'left');
    outlined(c, 'Cast far. Hook fast. Reel gentle.', 52, 158, 20, '#fff6dd', 'left');
    // one quiet start prompt
    var pulse = 1 + Math.sin(t * 4) * 0.03;
    c.save(); c.translate(640, 744); c.scale(pulse, pulse);
    rr(c, -216, -25, 432, 50, 25);
    c.fillStyle = 'rgba(6,42,52,0.72)'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,0.65)'; c.stroke();
    text(c, 'CLICK OR PRESS SPACE TO FISH', 0, 1, 21, '#ffffff', 'center', '900');
    c.restore();
  }

  function drawDayEnd(c, S) {
    dimScene(c);
    panel(c, 316, 140, 648, 500, '#fff6dd', '#0e5a68');
    text(c, 'DAY ' + S.day + ' DONE', 640, 196, 48, '#0e5a68', 'center', '900');
    text(c, S.goalDone ? 'Goal smashed - the lake provided!' : 'The sun sets on the lake.',
         640, 242, 23, '#7a6a4a', 'center', '800');
    var rows = [
      ['Fish caught', String(S.caught)],
      ['Day worth', DC.fmtGold(S.dayEarned) + ' gold'],
      ['Goal', DC.fmtGold(S.goal) + ' gold' + (S.goalDone ? '  -  DONE' : '')],
      ['Best combo', 'x' + Math.max(1, S.bestCombo)],
      ['Gold in purse', DC.fmtGold(S.gold) + ' gold']
    ];
    rows.forEach(function (r, i) {
      var y = 300 + i * 54;
      rr(c, 366, y - 23, 548, 46, 10);
      c.fillStyle = '#ffffff'; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(14,90,104,0.3)'; c.stroke();
      text(c, r[0], 392, y, 22, '#17323c', 'left', '800');
      text(c, r[1], 888, y, 24, '#b8860b', 'right', '900');
    });
    button(c, 'nextday', 440, 578, 400, 52, 'START DAY ' + (S.day + 1) + '  [SPACE]', '#e4572e', '#ffffff', 24);
  }

  DC.render = function (c, S) {
    DC.buttons = [];
    c.clearRect(0, 0, W, H);
    if (S.mode === 'title' && !S.overlay) {
      drawTitle(c, S);
      return;
    }
    drawScene(c, S);
    var rod = drawDockAndAngler(c, S);
    if (S.mode !== 'title') drawAction(c, S, rod);
    drawRail(c, S);
    drawHud(c, S);
    drawBottom(c, S);
    if (S.mode === 'caught') drawCatchCard(c, S);
    if (S.mode === 'dayend') drawDayEnd(c, S);
    if (S.overlay === 'shop') drawShop(c, S);
    if (S.overlay === 'log') drawLog(c, S);
    if (S.overlay === 'help') drawHelp(c, S);
    if (S.paused && S.mode !== 'title') {
      dimScene(c);
      outlined(c, 'PAUSED', 640, 380, 72, '#ffffff', 'center');
      text(c, 'press [P] to keep fishing', 640, 440, 24, '#ffffff', 'center', '900');
    }
  };
})();
