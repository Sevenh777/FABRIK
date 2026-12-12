function beltIncomingSides(i, m) {
  const inputs = [];
  if (i < 0) return inputs;
  for (let d = 0; d < 4; d++) {
    if (d === m.dir) continue;
    const j = near(i, d);
    if (j < 0) continue;
    const ai = anchor(j),
      n = grid[ai];
    if (!n || n.dir !== (d + 2) % 4) continue;
    let outputs = [];
    if (n.type === 'belt' || (n.type === 'tunnel' && n.role === 'out')) outputs = [near(ai, n.dir)];
    else if (n.type === 'split') outputs = [near(ai, n.dir), near(side(ai, n.dir, n.flip), n.dir)];
    else if (['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(n.type))
      outputs = activeMinePorts(ai, n);
    else if (n.type === 'warehouse') outputs = minePorts(ai, n.dir);
    else if (
      n.type === 'merge' ||
      (n.type === 'storage' && n.export) ||
      [
        'furnace',
        'assembler',
        'crusher',
        'rolling',
        'drawing',
        'forming',
        'saw',
        'forest',
        'blast',
        'steelworks',
        'reactor',
        'hydrogenfurnace'
      ].includes(ELECTRIC_BASE[n.type] || n.type)
    )
      outputs = [near(ai, n.dir)];
    if (outputs.includes(i)) inputs.push(d);
  }
  return inputs;
}
function beltCurveSide(i, m) {
  if (m?.type !== 'belt') return 0;
  const inputs = beltIncomingSides(i, m);
  if (inputs.length !== 1) return 0;
  const relative = (inputs[0] - m.dir + 4) % 4;
  return relative === 1 ? 1 : relative === 3 ? -1 : 0;
}
function beltCurvePoint(side, t) {
  const a = Math.PI + (((side > 0 ? 1 : -1) * Math.PI) / 2) * t;
  return [20 + 20 * Math.cos(a), side * 20 + 20 * Math.sin(a)];
}
function beltCurveLocal(side, t) {
  const a = Math.PI + ((side * Math.PI) / 2) * t;
  return [20 + 20 * Math.cos(a), side * 20 + 20 * Math.sin(a)];
}
function beltVisualCenter(i, m) {
  const side = beltCurveSide(i, m);
  if (!side) return [0, 0];
  const [x, y] = beltCurveLocal(side, 0.5),
    a = (m.dir * Math.PI) / 2;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
}
function drawLogisticsArt(m, i) {
  const r = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    junction = ['merge', 'split'].includes(m.type);
  g.save();
  if (junction && m.flip) g.scale(1, -1);
  const track = (pts) => {
    g.lineJoin = 'round';
    g.lineCap = 'butt';
    for (const [w, col] of [
      [27, '#20292d'],
      [23, '#89989e'],
      [19, '#303c42']
    ]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      pts.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    for (let j = 1; j < pts.length; j++) {
      const [x, y] = pts[j - 1],
        [X, Y] = pts[j],
        len = Math.hypot(X - x, Y - y);
      g.save();
      g.translate(x, y);
      g.rotate(Math.atan2(Y - y, X - x));
      for (let d = 4; d < len; d += 7) r(d, -8, 2, 16, '#64747a');
      g.restore();
    }
  };
  if (junction) {
    const merge = m.type === 'merge',
      accent = merge ? '#659da9' : '#d5a43c';
    r(-19, -19, 38, 78, '#20292d');
    r(-18, -18, 36, 76, '#58656b');
    r(-17, -17, 34, 1, '#a7b3b8');
    for (const x of [-17, 14]) {
      r(x, -14, 3, 68, accent);
      for (let y = -13; y < 54; y += 7) r(x, y, 3, 2, '#30383f');
    }
    r(-13, -12, 26, 64, '#263239');
    for (const y of [0, 40]) {
      r(-13, y - 8, 26, 16, '#39474d');
      r(-12, y - 7, 24, 2, '#78888e');
      r(-12, y + 5, 24, 2, '#78888e');
    }
    r(-20, -7, 10, 14, '#303c42');
    r(10, -7, 10, 14, '#303c42');
    r(merge ? -20 : 10, 33, 10, 14, '#303c42');
    g.strokeStyle = '#82949b';
    g.lineWidth = 8;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(merge ? -12 : 12, 40);
    g.lineTo(0, 40);
    g.lineTo(0, 0);
    g.lineTo(merge ? 12 : -12, 0);
    g.stroke();
    g.fillStyle = '#aebcc0';
    g.beginPath();
    g.arc(0, 0, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#34454a';
    g.beginPath();
    g.arc(0, 0, 7, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(merge ? -5 : 5, 0);
    g.lineTo(0, 0);
    g.lineTo(0, merge ? -5 : 5);
    g.stroke();
    r(-7, 15, 14, 10, '#20292d');
    r(-5, 17, 10, 6, accent);
    r(-3, 18, 6, 1, '#cbd5d6');
    if (merge) arrow(-12, 40);
    else arrow(18, 40);
    arrow(18, 0);
    if (m.item) dot(m.item, 0, 0);
  } else {
    const side = beltCurveSide(i, m);
    if (side) {
      g.lineCap = 'butt';
      for (const [w, col] of [
        [27, '#20292d'],
        [23, '#89989e'],
        [19, '#303c42']
      ]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.arc(20, side * 20, 20, Math.PI, Math.PI + (side * Math.PI) / 2, side < 0);
        g.stroke();
      }
      for (let j = 0; j < 5; j++) {
        const t = (j + 0.5) / 5,
          [x, y] = beltCurveLocal(side, t);
        g.save();
        g.translate(x, y);
        g.rotate(((side * Math.PI) / 2) * t);
        r(-1, -8, 2, 16, '#64747a');
        g.restore();
      }
    } else
      track([
        [-20, 0],
        [20, 0]
      ]);
    if (m.type === 'tunnel') {
      const x = m.role === 'in' ? 0 : -19;
      r(x, -17, 19, 34, '#58656b');
      r(x, -17, 19, 3, '#d5a43c');
      r(x, 14, 19, 3, '#d5a43c');
      for (let j = 2; j < 18; j += 5) {
        r(x + j, -17, 2, 3, '#30383f');
        r(x + j, 14, 2, 3, '#30383f');
      }
    }
    if (m.type === 'belt' && !side) {
      for (const d of beltIncomingSides(i, m)) {
        const rel = (d - m.dir + 4) % 4;
        if (rel !== 1 && rel !== 3) continue;
        const source = grid[anchor(near(i, d))];
        if (!source || ['belt', 'tunnel', 'split', 'merge'].includes(source.type)) continue;
        g.save();
        g.rotate((rel * Math.PI) / 2);
        r(0, -9, 20, 18, '#20292d');
        r(1, -7, 19, 14, '#89989e');
        r(2, -5, 18, 10, '#303c42');
        for (let x = 5; x < 20; x += 5) r(x, -5, 1.5, 10, '#64747a');
        g.restore();
      }
    }
    if (m.item && !beltVisualMoves.has(i) && !activeInserterDelivery(i)) {
      const p = side ? beltCurveLocal(side, 0.5) : [0, 0];
      dot(m.item, p[0], p[1]);
    }
    arrow(19, 0);
  }
  g.restore();
}
function drawRemainingIndustrial(m) {
  const t = ELECTRIC_BASE[m.type] || m.type,
    active = ['Operando', 'Gerando energia', 'Descartando oxigênio'].includes(m.status),
    a = active ? (clock + phase) * 0.7 : 0,
    accent = ELECTRIC_BASE[m.type] || ['battery', 'solar', 'pole'].includes(t) ? '#55a8b1' : '#d5a43c';
  const r = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    disk = (x, y, d, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, d, 0, Math.PI * 2);
      g.fill();
    },
    rotor = (x, y, d) => {
      disk(x, y, d, '#263239');
      disk(x, y, d - 1, '#82949b');
      g.save();
      g.translate(x, y);
      g.rotate(a);
      for (let j = 0; j < 6; j++) {
        g.rotate(Math.PI / 3);
        r(-1, 2, 2, d - 3, '#35434a');
      }
      g.restore();
      disk(x, y, 2, '#c4cfd2');
    };
  g.save();
  if (t !== 'pole') {
    r(-19, -19, 38, 38, '#20292d');
    r(-18, -18, 36, 36, '#58656b');
    r(-17, -17, 34, 1, '#a7b3b8');
    for (const y of [-16, 14]) {
      r(-16, y, 32, 2, accent);
      for (let x = -15; x < 15; x += 5) r(x, y, 2, 2, '#30383f');
    }
  }
  switch (t) {
    case 'blast':
    case 'steelworks': {
      r(-16, -5, 32, 10, '#29363b');
      disk(-2, 0, 13, '#263239');
      disk(-2, 0, 11, '#a3afb3');
      disk(-2, 0, 8, '#59483d');
      disk(-2, 0, 6, active ? '#e99545' : '#423b37');
      if (active) disk(-3, 1, 3 + Math.sin(a) * 0.8, '#ffd18a');
      for (const y of [-10, 8]) {
        r(-13, y, 5, 3, '#a7b4b9');
        r(7, y, 5, 3, '#a7b4b9');
      }
      r(9, -4, 8, 8, '#798b91');
      if (t === 'steelworks') {
        r(-4, -14, 4, 11, '#c4cdd0');
        r(-7, -5, 10, 3, '#65777e');
      } else {
        r(-16, -12, 5, 24, '#74858b');
        for (let y = -10; y < 12; y += 5) r(-16, y, 5, 1, '#bdc7ca');
      }
      break;
    }
    case 'forest':
      r(-16, -9, 32, 18, '#263239');
      r(-15, -4, 19, 8, '#8d653d');
      rotor(0, -7, 8);
      rotor(0, 7, 8);
      r(9, -5, 8, 10, '#b88a55');
      break;
    case 'generator':
      r(-15, -10, 11, 20, '#263239');
      for (let y = -8; y < 10; y += 4) r(-13, y, 7, 2, '#7d898d');
      r(-4, -5, 5, 10, '#a9b6ba');
      rotor(7, 0, 10);
      r(11, -13, 4, 5, active ? '#75d8cf' : '#45565d');
      break;
    case 'battery':
      for (let x = -13; x < 12; x += 9) {
        r(x, -11, 7, 22, '#263239');
        r(x + 1, -9, 5, 18, '#70838c');
        r(x + 1, 9 - 18 * Math.min(1, (m.charge || 0) / 100), 5, 18 * Math.min(1, (m.charge || 0) / 100), '#63c9a5');
      }
      r(-10, -13, 20, 2, '#b6c2c5');
      break;
    case 'solar':
      r(-16, -12, 32, 24, '#202e3b');
      for (let x = -14; x < 14; x += 7)
        for (let y = -10; y < 10; y += 5) {
          r(x, y, 6, 4, solarDay() ? '#397c9a' : '#28475f');
          r(x, y, 6, 0.6, '#86aab7');
        }
      r(-4, 12, 8, 3, '#a9b6ba');
      break;
    case 'pole':
      r(-2, -15, 4, 30, '#263239');
      r(-1, -14, 2, 28, '#aab8ba');
      r(-12, -9, 24, 3, '#87999f');
      for (const x of [-10, 8]) r(x, -11, 3, 7, '#d3c6a0');
      break;
    case 'ship':
      r(-15, -12, 30, 24, '#29383c');
      r(-13, -10, 26, 9, '#759780');
      for (let x = -13; x < 13; x += 6) r(x, -10, 3, 9, '#d8d9b9');
      r(-10, 1, 20, 10, '#9b815c');
      r(-8, 3, 16, 5, '#c5b18c');
      g.fillStyle = '#e5d5a2';
      g.font = 'bold 11px sans-serif';
      g.textAlign = 'center';
      g.fillText(m.salesPaused ? 'Ⅱ' : '$', 0, 10);
      break;
    case 'storage':
      r(-13, -12, 26, 24, '#263239');
      for (let y = -10; y < 10; y += 7)
        for (let x = -11; x < 11; x += 8) {
          r(x, y, 6, 5, '#aa895e');
          r(x, y, 6, 1, '#c4b49a');
        }
      r(-12, 12, 24, 2, '#77868e');
      break;
  }
  g.restore();
}
function drawElectricMachine(m) {
  const base = ELECTRIC_BASE[m.type] || 'furnace',
    running = m.electricOn && m.status === 'Operando';
  const pulse = running ? 0.65 + 0.35 * Math.sin(clock * 0.8 + phase * 2) : 0;
  g.fillStyle = '#173b46';
  g.fillRect(-15, -15, 30, 30);
  g.strokeStyle = '#5cabb4';
  g.lineWidth = 2;
  g.strokeRect(-14, -14, 28, 28);
  // Silhuetas específicas por processo industrial.
  g.fillStyle = '#427b86';
  g.strokeStyle = '#a0c4c8';
  g.lineWidth = 2;
  if (base === 'forest') {
    g.fillStyle = '#285f64';
    g.beginPath();
    g.moveTo(0, -13);
    g.lineTo(-12, 8);
    g.lineTo(12, 8);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#86d8d1';
    g.fillRect(-3, 7, 6, 7);
    g.strokeStyle = '#7cf4e5';
    g.beginPath();
    g.moveTo(-10, 12);
    g.lineTo(10, 12);
    g.stroke();
  } else if (base === 'crusher') {
    g.beginPath();
    g.moveTo(-11, -10);
    g.lineTo(11, -10);
    g.lineTo(7, 10);
    g.lineTo(-7, 10);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = '#142e38';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-8, -5);
    g.lineTo(7, 5);
    g.moveTo(8, -5);
    g.lineTo(-7, 5);
    g.stroke();
  } else if (base === 'blast') {
    g.fillRect(-9, -13, 18, 26);
    g.fillStyle = '#16333e';
    g.fillRect(-6, -7, 12, 15);
    g.strokeRect(-6, -7, 12, 15);
  } else if (base === 'steelworks') {
    g.beginPath();
    g.arc(0, 0, 12, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#17313b';
    g.beginPath();
    g.arc(0, 0, 7, 0, Math.PI * 2);
    g.fill();
  } else if (base === 'rolling') {
    g.fillRect(-13, -11, 26, 22);
    for (const y of [-6, 6]) {
      g.fillStyle = '#193943';
      g.beginPath();
      g.arc(0, y, 5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  } else if (base === 'drawing') {
    g.fillRect(-13, -10, 26, 20);
    g.strokeStyle = '#b1d5d7';
    g.lineWidth = 3;
    for (const y of [-6, 0, 6]) {
      g.beginPath();
      g.moveTo(-10, y);
      g.lineTo(10, y);
      g.stroke();
    }
  } else if (base === 'forming') {
    g.fillRect(-13, -12, 26, 24);
    g.fillStyle = '#16343f';
    g.fillRect(-8, -9, 16, 6);
    g.fillRect(-8, 4, 16, 6);
    g.fillStyle = '#91c8cf';
    g.fillRect(-3, -3, 6, 7);
  } else if (base === 'assembler') {
    g.beginPath();
    g.arc(0, 0, 11, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    for (let a = 0; a < 4; a++) {
      g.save();
      g.rotate((a * Math.PI) / 2);
      g.fillRect(-3, -15, 6, 6);
      g.restore();
    }
    g.fillStyle = '#15343d';
    g.beginPath();
    g.arc(0, 0, 5, 0, Math.PI * 2);
    g.fill();
  } else if (base === 'saw') {
    g.beginPath();
    for (let a = 0; a < 16; a++) {
      const r = a % 2 ? 9 : 13,
        ang = (a * Math.PI) / 8;
      const x = Math.cos(ang) * r,
        y = Math.sin(ang) * r;
      if (!a) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#183943';
    g.beginPath();
    g.arc(0, 0, 4, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillRect(-12, -12, 24, 24);
    g.fillStyle = '#183a44';
    g.fillRect(-8, -8, 16, 16);
    g.fillStyle = '#599eab';
    g.fillRect(-5, -5, 10, 10);
  }
  // Faixas de condução e indicador animado.
  g.strokeStyle = running ? '#75f9e6' : '#39727c';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-15, 13);
  g.lineTo(-7, 13);
  g.moveTo(7, 13);
  g.lineTo(15, 13);
  g.stroke();
  g.fillStyle = running ? 'rgba(113,255,227,' + (0.55 + 0.45 * pulse) + ')' : m.electricOn ? '#4dafa9' : '#4d5f66';
  g.fillRect(9, -15, 6, 6);
  g.fillStyle = '#142d36';
  g.fillRect(11, -13, 2, 2);
}
// Visual-only lighting, synchronized with the existing solar cycle.
