const minerBody = new Image(),
  minerDrum = new Image();
function trimSprite(im) {
  const c = document.createElement('canvas');
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const ctx = c.getContext('2d');
  ctx.drawImage(im, 0, 0);
  const a = ctx.getImageData(0, 0, c.width, c.height).data;
  let l = c.width,
    r = 0,
    t = c.height,
    b = 0;
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (a[(y * c.width + x) * 4 + 3] > 32) {
        l = Math.min(l, x);
        r = Math.max(r, x);
        t = Math.min(t, y);
        b = Math.max(b, y);
      }
  return r >= l && b >= t ? [l, t, r - l + 1, b - t + 1] : [0, 0, c.width, c.height];
}
let bodyCrop, drumCrop;
minerBody.onload = () => {
  bodyCrop = trimSprite(minerBody);
  draw();
};
minerDrum.onload = () => {
  drumCrop = trimSprite(minerDrum);
  draw();
};
minerBody.onerror = minerDrum.onerror = () =>
  console.warn('Sprite do minerador não carregou; usando desenho genérico.');
minerBody.src = 'file_00000000ad48820eb2d47653d4afbba5.png';
minerDrum.src = 'file_00000000b418820e927ae7e18a14e828.png';
let minerVisualTime = 0;
function minerArt(m) {
  const active = m.status === 'Operando' || m.status === 'Saída bloqueada',
    t = minerVisualTime;
  g.drawImage(minerBody, ...bodyCrop, -13, -19, 32, 38);
  g.drawImage(minerDrum, ...drumCrop, -20, -13, 12, 26);
  if (active) {
    g.save();
    g.beginPath();
    g.rect(-19, -12, 10, 24);
    g.clip();
    for (let j = -1; j < 6; j++) {
      let x = -20 + ((t / 35 + j * 4) % 24);
      g.strokeStyle = 'rgba(25,35,39,.65)';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(x, -13);
      g.lineTo(x + 4, 13);
      g.stroke();
      g.strokeStyle = 'rgba(230,235,235,.65)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x + 1.5, -13);
      g.lineTo(x + 5.5, 13);
      g.stroke();
    }
    g.restore();
    for (let j = 0; j < 6; j++) {
      let p = (t / 1700 + j / 6) % 1,
        x = 8 + p * 9 + Math.sin(p * 5 + j) * 1.5,
        y = -12 - p * 16,
        r = 1.8 + p * 4.5;
      let fog = g.createRadialGradient(x, y, 0, x, y, r);
      fog.addColorStop(0, 'rgba(225,230,228,' + 0.65 * (1 - p) + ')');
      fog.addColorStop(1, 'rgba(170,180,180,0)');
      g.fillStyle = fog;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }
}
function visibleMiner() {
  for (let y = Math.max(0, vy - 1); y < Math.min(H, vy + rows + 1); y++)
    for (let x = Math.max(0, vx - 1); x < Math.min(W, vx + cols + 1); x++) {
      let m = grid[idx(x, y)];
      if (['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m?.type) && m.status === 'Operando')
        return true;
    }
  return false;
}
function drawMinerProcedural(m) {
  const electric = m.type === 'electricmine',
    active = m.status === 'Operando';
  const accent = electric ? '#55a8b1' : '#d5a43c',
    light = electric ? '#a1d7d9' : '#f1cf78';
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const disc = (x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const panel = (x, y, w, h, c) => {
    rect(x, y, w, h, '#20292d');
    rect(x + 0.7, y + 0.7, w - 1.4, h - 1.4, c);
    rect(x + 1, y + 1, w - 2, 0.8, '#a7b3b8');
    rect(x + w - 1.5, y + 1, 0.8, h - 2, '#30383f');
  };
  g.save();
  // Heavy chassis, recessed drill bay and reinforced side rails.
  rect(-18, -18, 38, 38, '#17212588');
  panel(-19, -19, 38, 38, '#58656b');
  panel(-17, -17, 34, 5, accent);
  panel(-17, 12, 34, 5, accent);
  for (const y of [-16, 13])
    for (let x = -15; x < 15; x += 5) {
      g.fillStyle = '#30383f';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 2, y);
      g.lineTo(x + 4, y + 3);
      g.lineTo(x + 2, y + 3);
      g.closePath();
      g.fill();
    }
  rect(-18, -11, 13, 22, '#182225');
  rect(-17, -10, 11, 20, '#39464c');
  // Transverse cutting drum: moving helical teeth only during extraction.
  rect(-16, -9, 9, 18, '#78858e');
  rect(-16, -9, 2, 18, '#aeb9bf');
  rect(-8, -9, 1, 18, '#30383f');
  g.save();
  g.beginPath();
  g.rect(-16, -9, 9, 18);
  g.clip();
  const shift = active ? (minerVisualTime / 90) % 5 : 0;
  for (let y = -14; y < 13; y += 5) {
    g.fillStyle = '#263239';
    g.beginPath();
    g.moveTo(-16, y + shift);
    g.lineTo(-7, y + shift + 3);
    g.lineTo(-7, y + shift + 5);
    g.lineTo(-16, y + shift + 2);
    g.closePath();
    g.fill();
    g.strokeStyle = '#c5cdd0';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(-16, y + shift);
    g.lineTo(-7, y + shift + 3);
    g.stroke();
  }
  g.restore();
  panel(-18, -12, 13, 3, '#66747b');
  panel(-18, 9, 13, 3, '#66747b');
  // Drive motor, cooling fins and transmission.
  panel(-4, -11, 13, 13, '#78858e');
  rect(-2, -9, 9, 9, '#30383f');
  for (let x = -1; x <= 6; x += 2) {
    rect(x, -8, 1, 7, '#9ba9ae');
  }
  panel(-4, 3, 13, 8, '#536169');
  disc(2.5, 7, 3.3, '#263239');
  disc(2.5, 7, 2.3, '#aab6bb');
  disc(2.5, 7, 1, '#30383f');
  rect(-7, -1, 4, 3, '#b97848');
  rect(-7, -1, 4, 0.7, '#e1a675');
  // Twin discharge channels, aligned with existing output direction.
  for (const y of [-10, 3]) {
    panel(10, y, 8, 7, '#78858e');
    rect(11, y + 1, 7, 5, '#20292d');
    for (let x = 12; x < 18; x += 2) rect(x, y + 1, 1, 5, '#536169');
    rect(17, y, 1, 7, light);
  }
  // Fasteners and access cover; existing status overlay remains authoritative.
  for (const x of [-17, 16])
    for (const y of [-17, 16]) {
      disc(x, y, 1.1, '#263239');
      disc(x - 0.2, y - 0.2, 0.55, '#c4cdd0');
    }
  g.restore();
}
function drawFurnaceProcedural(m) {
  const electric = m.type === 'electricfurnace',
    running = m.status === 'Operando' && (!electric || m.electricOn);
  const accent = electric ? '#55a8b1' : '#d5a43c';
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const disc = (x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const panel = (x, y, w, h, c) => {
    rect(x, y, w, h, '#20292d');
    rect(x + 0.7, y + 0.7, w - 1.4, h - 1.4, c);
    rect(x + 1, y + 1, w - 2, 0.8, '#a7b3b8');
    rect(x + w - 1.5, y + 1, 0.8, h - 2, '#30383f');
  };
  g.save();
  rect(-18, -18, 37, 37, '#17212588');
  panel(-19, -19, 38, 38, '#58656b');
  panel(-17, -17, 34, 5, accent);
  panel(-17, 12, 34, 5, accent);
  for (const y of [-16, 13])
    for (let x = -15; x < 15; x += 5) {
      g.fillStyle = '#30383f';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 2, y);
      g.lineTo(x + 4, y + 3);
      g.lineTo(x + 2, y + 3);
      g.closePath();
      g.fill();
    }
  // Refractory-lined chamber with a recessed inspection window.
  panel(-11, -11, 22, 22, '#78858e');
  rect(-9, -9, 18, 18, '#342d29');
  for (const y of [-8, 5]) for (let x = -8; x < 8; x += 4) rect(x, y, 3, 3, '#9b8067');
  rect(-6, -5, 12, 10, '#211d1c');
  if (running) {
    rect(-5, -4, 10, 8, '#a74720');
    rect(-4, -3, 8, 6, '#f18b32');
    rect(-2, -2, 4, 4, '#ffd27a');
  } else rect(-5, -4, 10, 8, '#514239');
  // Feed chute and discharge throat.
  panel(-18, -6, 7, 12, '#78858e');
  rect(-17, -4, 5, 8, '#263239');
  panel(11, -6, 7, 12, '#78858e');
  rect(12, -4, 5, 8, running ? '#a16a3d' : '#263239');
  // Exhaust stack or electrical terminal enclosure.
  if (electric) {
    panel(9, -11, 8, 5, '#347782');
    rect(11, -10, 4, 2, '#a1d7d9');
  } else {
    disc(-12, -10, 4, '#263239');
    disc(-12, -10, 3, '#aab6bb');
    disc(-12, -10, 1.8, '#30383f');
  }
  for (const x of [-17, 16])
    for (const y of [-17, 16]) {
      disc(x, y, 1.1, '#263239');
      disc(x - 0.2, y - 0.2, 0.55, '#c4cdd0');
    }
  // Dedicated status lamp housing, clear of the chamber and ports.
  if (electric) {
    disc(-12, -10, 3, '#263239');
    disc(-12, -10, 2.3, '#aab6bb');
  }
  g.restore();
}
function drawAssemblerProcedural(m) {
  const electric = m.type === 'electricassembler',
    active = m.status === 'Operando' && (!electric || m.electricOn),
    accent = electric ? '#55a8b1' : '#d5a43c';
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const disc = (x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const panel = (x, y, w, h, c) => {
    rect(x, y, w, h, '#20292d');
    rect(x + 0.7, y + 0.7, w - 1.4, h - 1.4, c);
    rect(x + 1, y + 1, w - 2, 0.8, '#a7b3b8');
  };
  const p = active ? Math.min(1, Math.max(0, (m.t + phase) / Math.max(1, machineDef(m.type).craftTicks))) : 0;
  g.save();
  rect(-18, -18, 37, 37, '#17212588');
  panel(-19, -19, 38, 38, '#58656b');
  for (const y of [-17, 14]) {
    rect(-17, y, 34, 3, accent);
    for (let x = -16; x < 15; x += 5) rect(x, y, 2, 3, '#30383f');
  }
  panel(-10, -10, 20, 20, '#263239');
  disc(0, 0, 8, '#536169');
  disc(0, 0, 6.8, '#78858e');
  if (I[m.recipe]) {
    g.save();
    g.rotate(active ? p * Math.PI * 2 : 0);
    dot(m.recipe, 0, 0, 5);
    g.restore();
  }
  function arm(sign, offset) {
    const q = active ? 0.5 - 0.5 * Math.cos((p * 2 + offset) * Math.PI * 2) : 0;
    const bx = -12 * sign,
      by = -10 * sign,
      ex = (-10 + 4 * q) * sign,
      ey = (-15 + 3 * q) * sign,
      hx = (-7 + 4 * q) * sign,
      hy = (-7 + 4 * q) * sign;
    disc(bx, by, 4, '#263239');
    disc(bx, by, 3, '#aab6bb');
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(ex, ey);
    g.lineTo(hx, hy);
    g.strokeStyle = '#20292d';
    g.lineWidth = 4;
    g.stroke();
    g.strokeStyle = accent;
    g.lineWidth = 2.6;
    g.stroke();
    disc(ex, ey, 1.5, '#b8c3c8');
    g.strokeStyle = '#c6d0d5';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(hx - 1.5, hy);
    g.lineTo(hx - 1.5, hy + 2 * sign);
    g.moveTo(hx + 1.5, hy);
    g.lineTo(hx + 1.5, hy + 2 * sign);
    g.stroke();
    if (active && q > 0.85) {
      g.strokeStyle = '#ffd581';
      g.lineWidth = 0.65;
      g.beginPath();
      g.moveTo(hx, hy);
      g.lineTo(hx + 2 * sign, hy - 3 * sign);
      g.moveTo(hx, hy);
      g.lineTo(hx - 3 * sign, hy + sign);
      g.stroke();
    }
  }
  arm(1, 0);
  arm(-1, 0.35);
  panel(9, -14, 7, 7, '#536169');
  disc(12.5, -10.5, 2.6, '#263239');
  disc(12.5, -10.5, 1.8, '#78858e');
  g.restore();
}
function drawCrusherProcedural(m) {
  const electric = m.type === 'electriccrusher',
    active = m.status === 'Operando' && (!electric || m.electricOn),
    accent = electric ? '#55a8b1' : '#d5a43c';
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const disc = (x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const p = active ? (clock + phase) * 0.65 : 0;
  g.save();
  rect(-19, -19, 38, 38, '#20292d');
  rect(-18, -18, 36, 36, '#58656b');
  rect(-17, -17, 34, 1, '#a7b3b8');
  for (const y of [-17, 14]) {
    rect(-17, y, 34, 3, accent);
    for (let x = -16; x < 15; x += 5) rect(x, y, 2, 3, '#30383f');
  }
  rect(-12, -11, 24, 22, '#20292d');
  rect(-11, -10, 22, 20, '#30383f');
  for (const sign of [-1, 1]) {
    const y = sign * 5.4;
    g.save();
    g.translate(0, y);
    g.rotate(sign * p);
    disc(0, 0, 5, '#78858e');
    for (let j = 0; j < 8; j++) {
      g.save();
      g.rotate((j * Math.PI) / 4);
      rect(-1.3, -6, 2.6, 3, '#aab6bb');
      g.restore();
    }
    disc(0, 0, 2.1, '#263239');
    disc(0, 0, 1, '#b8c3c8');
    g.restore();
  }
  rect(-18, -5, 5, 10, '#263239');
  rect(13, -5, 5, 10, '#263239');
  if (active) {
    const input = Object.keys(R[m.recipe]?.[0] || {})[0];
    if (input && I[input]) dot(input, -14 + 5 * phase, 0, 2.2);
    for (let j = 0; j < 3; j++) {
      const q = (phase + j / 3) % 1;
      disc(12 + q * 4, (j - 1) * 2, 0.7, I[m.recipe]?.[1] || '#aab6bb');
    }
  }
  rect(10, -13, 6, 5, '#263239');
  disc(13, -10.5, 3, '#263239');
  disc(13, -10.5, 2.2, '#78858e');
  g.restore();
}
function drawRollingProcedural(m) {
  const electric = m.type === 'electricrolling',
    active = m.status === 'Operando' && (!electric || m.electricOn),
    accent = electric ? '#55a8b1' : '#d5a43c';
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const p = active ? ((clock + phase) * 2) % 4 : 0;
  g.save();
  rect(-19, -19, 38, 38, '#20292d');
  rect(-18, -18, 36, 36, '#58656b');
  rect(-17, -17, 34, 1, '#a7b3b8');
  rect(-18, -9, 36, 18, '#253239');
  rect(-17, -6, 34, 12, '#3c494f');
  for (const x of [-15, -11, 9, 13]) rect(x, -7, 2, 14, '#87959c');
  if (active) {
    rect(-17 + phase * 4, -3, 13, 6, '#a7b3b8');
    rect(3, -5, 10 + phase * 4, 10, '#b9c5cb');
    rect(4, -4, 9 + phase * 4, 1, '#e1e8eb');
  }
  for (const x of [-7, 3]) {
    const grad = g.createLinearGradient(x, 0, x + 6, 0);
    grad.addColorStop(0, '#39474e');
    grad.addColorStop(0.35, '#d0d9dd');
    grad.addColorStop(0.65, '#9aa9b0');
    grad.addColorStop(1, '#48565d');
    rect(x, -12, 6, 24, grad);
    g.save();
    g.beginPath();
    g.rect(x, -12, 6, 24);
    g.clip();
    for (let j = -1; j < 3; j++) rect(x + j * 4 + p, -11, 0.7, 22, '#677780');
    g.restore();
    rect(x + 2.5, -14, 1, 28, '#aab6bb');
    rect(x - 1, -14, 8, 4, '#29353b');
    rect(x - 1, 10, 8, 4, '#29353b');
  }
  for (const y of [-17, 14]) {
    rect(-17, y, 34, 3, accent);
    for (let x = -16; x < 15; x += 5) rect(x, y, 2, 3, '#30383f');
  }
  rect(10, -13, 6, 5, '#263239');
  g.restore();
}
function drawDrawingProcedural(m) {
  const electric = m.type === 'electricdrawing',
    active = m.status === 'Operando' && (!electric || m.electricOn),
    accent = electric ? '#55a8b1' : '#d5a43c';
  const rect = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  g.save();
  rect(-19, -19, 38, 38, '#20292d');
  rect(-18, -18, 36, 36, '#58656b');
  rect(-17, -17, 34, 1, '#a7b3b8');
  rect(-18, -8, 36, 16, '#263239');
  for (const y of [-17, 14]) {
    rect(-17, y, 34, 3, accent);
    for (let x = -16; x < 15; x += 5) rect(x, y, 2, 3, '#30383f');
  }
  for (let j = 0; j < 3; j++) {
    const x = -11 + j * 7,
      h = 8 - j * 2;
    rect(x, -11, 5, 22, '#35434a');
    rect(x + 1, -10, 3, 20, '#aab6bb');
    rect(x, -h / 2, 5, h, '#182225');
  }
  if (active) {
    rect(-18, -2, 8, 4, '#b9c5cb');
    rect(-6, -1.5, 7, 3, '#b9c5cb');
    rect(1, -0.8, 17, 1.6, '#d5dfe3');
  }
  g.save();
  g.translate(11, 0);
  g.rotate(active ? (clock + phase) * 0.8 : 0);
  g.fillStyle = '#82939b';
  g.beginPath();
  g.arc(0, 0, 5, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#d0d9dd';
  g.lineWidth = 1;
  for (let j = 0; j < 3; j++) {
    g.beginPath();
    g.arc(0, 0, 2 + j, 0, Math.PI * 2);
    g.stroke();
  }
  rect(-0.7, -4, 1.4, 8, '#35434a');
  g.restore();
  rect(10, -13, 6, 5, '#263239');
  g.restore();
}
function drawFormingProcedural(m) {
  const electric = m.type === 'electricforming',
    active = m.status === 'Operando' && (!electric || m.electricOn),
    accent = electric ? '#55a8b1' : '#d5a43c';
  const rect = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const p = active ? (1 - Math.cos(((clock + phase) * Math.PI) / 2)) / 2 : 0,
    stroke = p * 5;
  g.save();
  rect(-19, -19, 38, 38, '#20292d');
  rect(-18, -18, 36, 36, '#58656b');
  rect(-17, -17, 34, 1, '#a7b3b8');
  rect(-18, -7, 36, 14, '#263239');
  rect(-17, -5, 34, 10, '#3b484f');
  for (const y of [-17, 14]) {
    rect(-17, y, 34, 3, accent);
    for (let x = -16; x < 15; x += 5) rect(x, y, 2, 3, '#30383f');
  }
  if (active) {
    const input = Object.keys(R[m.recipe]?.[0] || {})[0];
    if (input && I[input]) dot(input, -13 + phase * 3, 0, 3);
    if (I[m.recipe]) dot(m.recipe, 13, 0, 3);
  }
  rect(-10, -12, 20, 5, '#29353b');
  rect(-10, 7, 20, 5, '#29353b');
  for (const sign of [-1, 1]) {
    const y = sign < 0 ? -12 + stroke : 7 - stroke;
    rect(-7, y, 14, 5, '#a6b3b9');
    rect(-5, y + 1, 10, 1, '#d7e0e3');
    rect(-3, sign < 0 ? -7 + stroke : 5 - stroke, 6, 2, '#77868e');
    rect(-2, sign < 0 ? -14 : 12, 4, 2, '#35434a');
  }
  rect(-12, -12, 2, 24, '#77868e');
  rect(10, -7, 2, 19, '#77868e');
  rect(10, -13, 6, 5, '#263239');
  g.restore();
}
function drawSawProcedural(m) {
  const electric = m.type === 'electricsaw',
    active = m.status === 'Operando' && (!electric || m.electricOn),
    accent = electric ? '#55a8b1' : '#d5a43c';
  const rect = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  g.save();
  rect(-19, -19, 38, 38, '#20292d');
  rect(-18, -18, 36, 36, '#58656b');
  rect(-17, -17, 34, 1, '#a7b3b8');
  for (const y of [-17, 14]) {
    rect(-17, y, 34, 3, accent);
    for (let x = -16; x < 15; x += 5) rect(x, y, 2, 3, '#30383f');
  }
  rect(-18, -9, 36, 18, '#263239');
  rect(-17, -6, 34, 12, '#48565d');
  if (active) {
    rect(-18 + phase * 4, -4, 15, 8, '#98683e');
    rect(4, -5, 13, 4, '#c89c62');
    rect(4, 1, 13, 4, '#c89c62');
  }
  g.save();
  g.rotate(active ? (clock + phase) * 1.4 : 0);
  g.beginPath();
  for (let j = 0; j < 40; j++) {
    const a = (j * Math.PI) / 20,
      r = j % 2 ? 8 : 10;
    const x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    j ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
  g.fillStyle = '#b8c4ca';
  g.fill();
  g.beginPath();
  g.arc(0, 0, 3, 0, Math.PI * 2);
  g.fillStyle = '#35434a';
  g.fill();
  g.restore();
  g.beginPath();
  g.arc(0, 0, 11, Math.PI, Math.PI * 2);
  g.lineWidth = 3;
  g.strokeStyle = '#65747c';
  g.stroke();
  if (active)
    for (let j = 0; j < 4; j++) {
      const q = (phase + j / 4) % 1;
      rect(3 + q * 9, 5 + q * 5 + (j % 2), 0.8, 0.8, '#d5aa70');
    }
  rect(10, -13, 6, 5, '#263239');
  g.restore();
}
