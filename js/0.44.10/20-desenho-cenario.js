function drawRegionLabels(s) {
  if (W === 128) {
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const fs = Math.max(10, Math.min(16, s * 0.38));
    g.font = 'bold ' + fs + 'px sans-serif';
    for (let j = 0; j < regions.length; j++) {
      const r = regions[j];
      if (r.owned) continue;
      const l = Math.max(0, ((j % 4) * 32 - vx - panFractionX) * s),
        t = Math.max(0, (Math.floor(j / 4) * 32 - vy - panFractionY) * s),
        rr = Math.min(cv.width, ((j % 4) * 32 + 32 - vx - panFractionX) * s),
        bb = Math.min(cv.height, (Math.floor(j / 4) * 32 + 32 - vy - panFractionY) * s);
      if (rr <= l || bb <= t) continue;
      const cx = ((j % 4) * 32 + 16 - vx - panFractionX) * s,
        cy = (Math.floor(j / 4) * 32 + 16 - vy - panFractionY) * s,
        name = regionName(r),
        w = Math.max(g.measureText(name).width, g.measureText('$' + regionPrice(r)).width) + 16;
      g.fillStyle = '#17272ed9';
      g.fillRect(cx - w / 2, cy - fs - 5, w, fs * 2 + 10);
      g.fillStyle = '#e4c88a';
      g.fillText(name, cx, cy - fs * 0.55, w - 8);
      g.fillStyle = '#e2eadd';
      g.fillText('$' + regionPrice(r), cx, cy + fs * 0.65, w - 8);
    }
    g.restore();
  }
}
function drawAmbientLighting(s) {
  const t = ((clock % SOLAR_CYCLE_TICKS) + SOLAR_CYCLE_TICKS) % SOLAR_CYCLE_TICKS;
  const fade = 75,
    smooth = (x) => {
      x = Math.max(0, Math.min(1, x));
      return x * x * (3 - 2 * x);
    };
  const night = smooth((t - SOLAR_DAY_TICKS + fade) / fade) * smooth((SOLAR_CYCLE_TICKS - t) / fade);
  const dusk = Math.max(0, 1 - Math.abs(t - SOLAR_DAY_TICKS) / fade);
  const dawn = Math.max(0, 1 - Math.min(t, SOLAR_CYCLE_TICKS - t) / fade);
  g.save();
  if (night > 0) {
    g.fillStyle = 'rgba(12,26,65,' + night * 0.65 + ')';
    g.fillRect(0, 0, cv.width, cv.height);
  }
  const warm = Math.max(dusk, dawn);
  if (t < SOLAR_DAY_TICKS) {
    g.fillStyle = 'rgba(255,224,145,' + 0.075 * (1 - warm) + ')';
    g.fillRect(0, 0, cv.width, cv.height);
  }
  if (warm > 0) {
    g.fillStyle = 'rgba(235,145,65,' + warm * 0.23 + ')';
    g.fillRect(0, 0, cv.width, cv.height);
  }
  if (night > 0.05) {
    g.globalAlpha = night;
    for (let yy = Math.max(0, vy - 1); yy < Math.min(H, vy + rows + 1); yy++)
      for (let xx = Math.max(0, vx - 2); xx < Math.min(W, vx + cols + 1); xx++) {
        const m = grid[idx(xx, yy)];
        if (!m || m.type === 'part') continue;
        if (!(
          (isElectricConsumer(m) && m.electricOn) ||
          m.status === 'Gerando energia' ||
          (m.type === 'pole' && m.status === 'Conectado')
        ))
          continue;
        const large = m.type === 'electricmine',
          x = (xx - vx - panFractionX + (large ? 1 : 0.5)) * s,
          y = (yy - vy - panFractionY + (large ? 1 : 0.5)) * s;
        const r = s * (large ? 1.25 : 0.72);
        const glow = g.createRadialGradient(x, y, 0, x, y, r);
        glow.addColorStop(0, 'rgba(155,245,255,.30)');
        glow.addColorStop(0.35, 'rgba(95,220,255,.15)');
        glow.addColorStop(1, 'rgba(75,220,255,0)');
        g.globalCompositeOperation = 'screen';
        g.fillStyle = glow;
        g.fillRect(x - r, y - r, 2 * r, 2 * r);
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = 'rgba(175,235,245,.55)';
        g.beginPath();
        g.arc(x, y, Math.max(0.7, s * 0.035), 0, Math.PI * 2);
        g.fill();
      }
  }
  g.restore();
}
function drawRefinery(m) {
  g.save();
  g.scale(0.25, 0.25);
  const rect = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    pipe = (p, c, w = 5) => {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      for (const [color, width] of [
        ['#17272e', w + 3],
        [c, w]
      ]) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      }
    },
    tank = (x, y, r) => {
      for (const [a, b, c] of [
        [x + 2, y + 3, '#17272e'],
        [x, y, '#85999e']
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.arc(a, b, r, 0, 7);
        g.fill();
      }
      g.strokeStyle = '#c4d0d1';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, r - 3, 3.4, 5.7);
      g.stroke();
      rect(x - 3, y - 3, 6, 6, '#465b63');
    };
  rect(-77, -77, 154, 154, '#263438');
  rect(-74, -74, 148, 148, '#687477');
  rect(-70, -70, 140, 140, '#3b494b');
  for (let x = -65; x < 70; x += 16) {
    rect(x, -68, 8, 3, '#bca05e');
    rect(x, 65, 8, 3, '#bca05e');
  }
  pipe(
    [
      [-78, 20],
      [-49, 20],
      [-49, -35],
      [-25, -35]
    ],
    '#ad9676'
  );
  pipe(
    [
      [12, -35],
      [20, -35],
      [20, -20],
      [78, -20]
    ],
    '#c69a45'
  );
  pipe(
    [
      [12, 20],
      [20, 20],
      [20, 78]
    ],
    '#79c4cf'
  );
  pipe(
    [
      [-20, -78],
      [-20, -55],
      [-5, -55]
    ],
    '#79553d'
  );
  for (const [x, y, w, h] of [
    [-38, -49, 24, 74],
    [-7, -60, 24, 92],
    [25, -42, 20, 62]
  ]) {
    rect(x + 3, y + 4, w, h, '#202e32');
    const grad = g.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#52676e');
    grad.addColorStop(0.4, '#c1cdd0');
    grad.addColorStop(1, '#63777d');
    rect(x, y, w, h, grad);
    for (let a = y + 8; a < y + h; a += 15) {
      rect(x - 2, a, w + 4, 3, '#35484e');
      rect(x - 2, a, w + 4, 1, '#b4c1c3');
    }
    rect(x + 4, y - 4, w - 8, 5, '#aab9bc');
  }
  tank(-45, 46, 15);
  tank(47, 43, 17);
  pipe(
    [
      [-45, 31],
      [-45, 28],
      [-25, 28]
    ],
    '#9aaeb3'
  );
  pipe(
    [
      [47, 26],
      [47, 10],
      [35, 10]
    ],
    '#9aaeb3'
  );
  rect(-9, 43, 22, 15, '#26363c');
  for (let x = -6; x < 12; x += 5) rect(x, 46, 2, 8, '#82979b');
  if (m.status === 'Operando') {
    const t = clock + phase;
    for (const [x, y] of [
      [-26, -45],
      [5, -56],
      [35, -38]
    ]) {
      for (let j = 0; j < 3; j++) {
        const p = (t * 0.17 + j / 3) % 1;
        g.fillStyle = 'rgba(215,229,225,' + 0.25 * (1 - p) + ')';
        g.beginPath();
        g.arc(x + Math.sin(p * 5 + j) * 3, y - p * 12, 2 + p * 4, 0, Math.PI * 2);
        g.fill();
      }
    }
    for (let j = 0; j < 4; j++) {
      const p = (t * 0.22 + j / 4) % 1;
      rect(20 + p * 55, -21, 3, 2, '#f5d38a');
      rect(19, 22 + p * 52, 2, 3, '#c6f4f5');
    }
    g.save();
    g.translate(2, 50);
    g.rotate(t * 0.8);
    rect(-6, -1, 12, 2, '#d0d9d9');
    rect(-1, -6, 2, 12, '#d0d9d9');
    g.restore();
  }
  g.restore();
}
function drawFluidEquipment(m) {
  g.save();
  const rect = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    circle = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    },
    pipe = (points, c, w = 4) => {
      g.strokeStyle = '#17262b';
      g.lineWidth = w + 2;
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.beginPath();
      points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    };
  rect(-19, -19, 38, 38, '#20292d');
  rect(-18, -18, 36, 36, '#58656b');
  rect(-17, -17, 34, 1, '#a7b3b8');
  rect(-14, -14, 28, 28, '#30434a');
  for (const y of [-17, 15]) {
    rect(-16, y, 32, 2, '#55a8b1');
    for (let x = -15; x < 15; x += 5) rect(x, y, 2, 2, '#30383f');
  }
  for (const x of [-14, 12]) for (const y of [-14, 12]) rect(x, y, 2, 2, '#c4d0d0');
  const steel = '#a7b9bc',
    dark = '#25363d',
    blue = '#54bde9',
    hyd = '#a8f1e8',
    oxy = '#f0b36a';
  if (m.type === 'reactor') {
    pipe(
      [
        [-19, 0],
        [-10, 0]
      ],
      '#79c4cf',
      5
    );
    circle(-2, 0, 12, '#17272e');
    circle(-2, 0, 10, steel);
    circle(-2, 0, 7, '#46646b');
    g.save();
    g.translate(-2, 0);
    g.rotate(m.status === 'Operando' ? (clock + phase) * 0.7 : 0);
    rect(-6, -1, 12, 2, '#d2dedf');
    rect(-1, -6, 2, 12, '#d2dedf');
    g.restore();
    rect(9, -5, 7, 10, '#8b9da1');
    rect(12, -3, 7, 6, '#343e42');
    rect(-8, -14, 12, 3, '#b9c6c9');
  } else if (m.type === 'pump' || m.type === 'well') {
    pipe(
      [
        [0, 0],
        [15, 0]
      ],
      blue,
      5
    );
    if (m.type === 'well') {
      circle(-3, 0, 11, '#172b33');
      circle(-3, 0, 9, steel);
      circle(-3, 0, 6, '#32647b');
      circle(-3, 0, 3, '#192e39');
      rect(-12, -12, 18, 3, steel);
      rect(-12, 9, 18, 3, steel);
      rect(-5, -9, 4, 18, '#9bb0b6');
    } else {
      rect(-12, -7, 10, 14, '#83969d');
      for (let x = -11; x < -3; x += 3) rect(x, -6, 1, 12, dark);
      circle(3, 0, 9, dark);
      circle(3, 0, 7, steel);
      circle(3, 0, 5, '#427b91');
      for (let j = 0; j < 4; j++) {
        g.save();
        g.translate(3, 0);
        g.rotate((j * Math.PI) / 2 + (clock + phase) * 0.3);
        rect(-1, -5, 2, 4, '#b6d9e2');
        g.restore();
      }
      circle(3, 0, 2, dark);
    }
  } else if (m.type === 'electrolyzer') {
    const [w, h, o] = fluidPortSides(m);
    for (const [d, c] of [
      [w, blue],
      [h, hyd],
      [o, oxy]
    ]) {
      g.save();
      g.rotate((d * Math.PI) / 2);
      pipe(
        [
          [8, 0],
          [15, 0]
        ],
        c,
        4
      );
      g.restore();
    }
    rect(-10, -11, 20, 22, steel);
    rect(-8, -9, 16, 18, dark);
    for (let j = 0; j < 4; j++) {
      rect(-7 + j * 4, -8, 2, 16, j % 2 ? oxy : hyd);
      rect(-7 + j * 4, -8, 1, 16, '#d6e3df');
    }
    rect(-10, -11, 20, 3, '#84979d');
    rect(-10, 8, 20, 3, '#84979d');
    circle(-5, -5, 1.5, '#d9f5ed');
    circle(4, 4, 1.5, '#e7bd82');
  } else if (m.type === 'tank') {
    const b = m.fluids || {},
      k = Object.keys(b).find((k) => b[k] > 0),
      v = Math.min(100, sum(b));
    for (let d = 0; d < 4; d++) {
      g.save();
      g.rotate((d * Math.PI) / 2);
      pipe(
        [
          [10, 0],
          [15, 0]
        ],
        steel,
        4
      );
      g.restore();
    }
    circle(0, 0, 12, '#1b2b31');
    circle(0, 0, 11, steel);
    circle(0, 0, 9, '#203740');
    g.save();
    g.beginPath();
    g.arc(0, 0, 8, 0, Math.PI * 2);
    g.clip();
    rect(-8, 8 - (16 * v) / 100, 16, (16 * v) / 100, FC[k] || '#718895');
    g.restore();
    circle(-5, -5, 1.4, '#dce8e5');
    g.fillStyle = '#f0f6f5';
    g.font = 'bold 7px sans-serif';
    g.textAlign = 'center';
  } else if (m.type === 'vent') {
    pipe(
      [
        [-15, 0],
        [-5, 0]
      ],
      oxy,
      5
    );
    rect(-7, -8, 14, 16, steel);
    circle(0, 0, 7, dark);
    circle(0, 0, 5, '#bd945e');
    g.strokeStyle = '#e4c18c';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-4, 4);
    g.lineTo(4, -4);
    g.stroke();
    rect(6, -10, 5, 20, '#aab9bc');
    for (let y = -8; y <= 8; y += 4) rect(7, y, 5, 2, dark);
    if (m.status === 'Descartando oxigênio') {
      for (let j = 0; j < 3; j++) circle(12 + phase * 3, (j - 1) * 5, 1.5, '#efad6388');
    }
  } else if (m.type === 'hydrogenfurnace') {
    const p = fluidPortSides(m)[0];
    g.save();
    g.rotate((p * Math.PI) / 2);
    pipe(
      [
        [7, 0],
        [15, 0]
      ],
      hyd,
      5
    );
    g.restore();
    rect(-11, -12, 22, 24, '#87999d');
    rect(-9, -10, 18, 20, '#39464a');
    rect(-6, -8, 12, 16, '#182b32');
    for (let y = -7; y < 8; y += 4) rect(-5, y, 10, 2, m.status === 'Operando' ? '#e6a55e' : '#7e7770');
    rect(-11, -12, 22, 3, steel);
    rect(-11, 9, 22, 3, steel);
    pipe(
      [
        [8, 0],
        [15, 0]
      ],
      '#aab8ba',
      4
    );
    circle(-8, -7, 2, hyd);
  }
  g.restore();
}
function drawMachinePorts(m) {
  if (m.type === 'road') return;
  const mark = (d, mode, color, label) => {
    g.save();
    g.rotate((d * Math.PI) / 2);
    g.translate(16, 0);
    g.fillStyle = '#17272e';
    g.fillRect(-6, -7, 10, 14);
    g.fillStyle = color;
    g.beginPath();
    const a = mode === 'in' ? -1 : 1;
    g.moveTo(a * 3, 0);
    g.lineTo(-a * 3, -4);
    g.lineTo(-a * 3, 4);
    g.fill();
    if (mode === 'both') {
      g.fillRect(-3, -2, 6, 4);
    }
    if (label) {
      g.translate(-9, 0);
      g.rotate((-(d + m.dir) * Math.PI) / 2);
      g.font = 'bold 6px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.strokeStyle = '#17272e';
      g.lineWidth = 2;
      g.strokeText(label, 0, 0);
      g.fillText(label, 0, 0);
    }
    g.restore();
  };
  const solid = '#ffe0a0',
    water = '#54bde9',
    h = '#a8f1e8',
    o = '#f0b36a',
    t = m.type;
  if (t === 'refinery') {
    return;
  } else if (t === 'oilrig') mark(0, 'out', '#ad9676');
  else if (t === 'pump' || t === 'well') mark(0, 'out', water);
  else if (t === 'electrolyzer') {
    const [w, hh, oo] = fluidPortSides(m);
    mark(w, 'in', water);
    mark(hh, 'out', h);
    mark(oo, 'out', o);
  } else if (t === 'reactor') {
    mark(2, 'in', solid);
    mark(0, 'out', solid);
  } else if (t === 'hydrogenfurnace') {
    const p = fluidPortSides(m)[0];
    mark(p, 'in', h);
    for (let d = 1; d < 4; d++) if (d !== p) mark(d, 'in', solid);
    mark(0, 'out', solid);
  } else if (t === 'vent') mark(2, 'in', o);
  else if (t === 'assembler') {
    mark(2, 'in', solid);
    mark(0, 'out', solid);
    mark(m.flip ? 3 : 1, 'in', '#f2ae50');
    mark(m.flip ? 1 : 3, 'in', solid);
  } else if (t === 'electricassembler') {
    mark(2, 'in', solid);
    mark(1, 'in', solid);
    mark(3, 'in', solid);
    mark(0, 'out', solid);
  } else if (t === 'blast') {
    mark(2, 'in', solid);
    mark(0, 'out', solid);
    mark(1, 'in', '#f2ae50');
    mark(3, 'in', '#f2ae50');
  } else if (
    [
      'assembler',
      'crusher',
      'electriccrusher',
      'rolling',
      'electricrolling',
      'drawing',
      'electricdrawing',
      'forming',
      'electricforming',
      'saw',
      'electricsaw'
    ].includes(t)
  ) {
    mark(2, 'in', solid);
    mark(0, 'out', solid);
    if (powered(m)) mark(m.flip ? 3 : 1, 'in', '#f2ae50');
  } else if (t === 'tank') {
    for (let d = 0; d < 4; d++) mark(d, 'both', '#9ac9db');
  } else if (['forest', 'electricforest'].includes(t)) {
  } else if (t === 'generator' || t === 'ship' || t === 'storage' || recipes[t]?.length || t === 'forest') {
    if (t !== 'forest') for (let d = 1; d < 4; d++) mark(d, 'in', solid);
    if (!['generator', 'ship'].includes(t)) mark(0, 'out', solid);
  }
}
function drawWeather() {
  const f = weatherFactor(),
    w = cv.width,
    h = cv.height;
  g.save();
  g.fillStyle = 'rgba(39,53,69,' + (1 - f) * 0.2 + ')';
  g.fillRect(0, 0, w, h);
  const rain = Math.max(0, (0.5 - f) / 0.4);
  if (rain > 0) {
    g.strokeStyle = 'rgba(181,215,234,' + (0.18 + rain * 0.16) + ')';
    g.lineWidth = 1;
    g.beginPath();
    const n = Math.min(130, Math.ceil(((w * h) / 9000) * rain));
    for (let i = 0; i < n; i++) {
      const x = ((i * 137.51 + clock * 7 + phase * 7) % (w + 40)) - 20,
        y = ((i * 91.73 + clock * 29 + phase * 29) % (h + 24)) - 12;
      g.moveTo(x, y);
      g.lineTo(x - 5, y + 13);
    }
    g.stroke();
  }
  g.restore();
}
function drawProjectSite(i, s) {
  const x = ((i % W) - vx - panFractionX) * s,
    y = (Math.floor(i / W) - vy - panFractionY) * s;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  rect(0, 0, 12, 12, '#796c50');
  rect(0.18, 0.18, 11.64, 11.64, '#343e3c');
  rect(0.45, 0.45, 11.1, 11.1, '#9b896a');
  const ratio = (j) =>
    j < project.stage
      ? 1
      : j > project.stage
        ? 0
        : Object.entries(PROJECT_STAGES[j].items).reduce((a, [k, n]) => a + Math.min(n, project.delivered[k] || 0), 0) /
          Object.values(PROJECT_STAGES[j].items).reduce((a, n) => a + n, 0);
  const f = ratio(0),
    b = ratio(1),
    c = ratio(2);
  for (let j = 0; j < 100; j++)
    if (j < Math.ceil(f * 100)) rect(1 + (j % 10), 1 + Math.floor(j / 10), 0.97, 0.97, '#b9b7a9');
  for (let j = 0; j < 24; j++)
    if (j < Math.ceil(b * 24)) {
      const hall = Math.floor(j / 12),
        q = j % 12;
      rect(1.3 + hall * 5 + (q % 3) * 1.45, 1.5 + Math.floor(q / 3) * 2.5, 0.18, 0.22, '#344d55');
      rect(1.4 + hall * 5 + (q % 3) * 1.45, 1.5 + Math.floor(q / 3) * 2.5, 1.35, 0.12, '#647e87');
    }
  for (let j = 0; j < 16; j++)
    if (j < Math.ceil(c * 16)) {
      const hall = Math.floor(j / 8),
        q = j % 8;
      rect(1.2 + hall * 5, 1.2 + q * 1.15, 4.5, 1.1, '#537780');
      rect(1.3 + hall * 5, 1.2 + q * 1.15, 4.3, 0.08, '#9ab4b7');
    }
  if (project.state === 'completed') {
    rect(0.45, 0.45, 11.1, 11.1, '#444b49');
    for (const x of [1, 6.5]) {
      rect(x, 1, 4.5, 6.7, '#26363b');
      rect(x + 0.15, 1.15, 4.2, 6.35, '#72858a');
      for (let j = 0; j < 5; j++) {
        rect(x + 0.25, 1.4 + j * 1.18, 4, 0.13, '#b4c3c2');
        rect(x + 0.4, 1.7 + j * 1.18, 1.2, 0.45, '#405b68');
      }
      for (let j = 0; j < 3; j++) {
        rect(x + 0.35 + j * 1.35, 7.7, 1.1, 0.7, '#b5a47b');
        rect(x + 0.45 + j * 1.35, 7.85, 0.9, 0.35, '#283b40');
      }
    }
    rect(5.65, 1, 0.65, 7.5, '#b59b69');
    for (let j = 0; j < 3; j++) {
      const x = 2 + j * 3.5;
      rect(x, 8.8, 1.2, 1.2, '#28363a');
      g.fillStyle = '#a2a9a5';
      g.beginPath();
      g.arc(x + 0.6, 9.4, 0.48, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#39474a';
      g.beginPath();
      g.arc(x + 0.6, 9.4, 0.29, 0, Math.PI * 2);
      g.fill();
    }
    for (let j = 0; j < 10; j++) rect(1 + j, 10.25, 0.22, 0.13, solarDay() ? '#a88e5e' : '#ffe3a0');
  }
  for (let j = 0; j < 12; j++) {
    for (const [px, py, d] of [
      [j + 0.5, 0.22, 1],
      [j + 0.5, 11.78, 3],
      [0.22, j + 0.5, 0],
      [11.78, j + 0.5, 2]
    ]) {
      g.save();
      g.translate(px, py);
      g.rotate((d * Math.PI) / 2);
      g.fillStyle = '#ffe0a0';
      g.beginPath();
      g.moveTo(0.16, 0);
      g.lineTo(-0.12, -0.12);
      g.lineTo(-0.12, 0.12);
      g.fill();
      g.restore();
    }
  }
  g.fillStyle = '#202c30';
  g.fillRect(1, 10.6, 10, 0.65);
  g.fillStyle = '#e9f2e9';
  g.font = 'bold .42px sans-serif';
  g.textAlign = 'center';
  g.fillText(
    project.state === 'completed' ? 'COMPLEXO INDUSTRIAL' : 'CANTEIRO · ' + Math.floor(((f + b + c) / 3) * 100) + '%',
    6,
    11.08
  );
  g.restore();
}
