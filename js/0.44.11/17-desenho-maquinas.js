
function arrow(x, y) {
  g.fillStyle = '#ffe0a0';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x - 8, y - 5);
  g.lineTo(x - 8, y + 5);
  g.fill();
}
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen();
    try {
      await screen.orientation.lock('landscape');
    } catch (e) {
      msg('Gire o celular para jogar em paisagem.');
    }
  } catch (e) {
    msg('Tela cheia indisponível; gire o celular manualmente.');
  }
};
function resource(k, x, y, r) {
  g.save();
  g.translate(x, y);
  g.scale(r / 8, r / 8);
  g.fillStyle = '#26352888';
  g.beginPath();
  g.ellipse(1, 5, 8, 4, 0, 0, 7);
  g.fill();
  if (k === 'wood') {
    g.fillStyle = '#98613a';
    g.fillRect(-2, -1, 4, 9);
    g.fillStyle = '#285b36';
    g.beginPath();
    g.moveTo(0, -12);
    g.lineTo(-9, 4);
    g.lineTo(9, 4);
    g.closePath();
    g.fill();
    g.fillStyle = '#72a85b';
    g.beginPath();
    g.moveTo(0, -12);
    g.lineTo(-8, 2);
    g.lineTo(0, 0);
    g.closePath();
    g.fill();
  } else {
    g.fillStyle = I[k][1];
    g.strokeStyle = '#25302b';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-8, 2);
    g.lineTo(-4, -6);
    g.lineTo(4, -8);
    g.lineTo(8, -1);
    g.lineTo(5, 6);
    g.lineTo(-5, 6);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = { stone: '#d3d6ca', coal: '#62696d', iron: '#c3e1ed', copper: '#ffc18a' }[k] || '#ddd';
    g.beginPath();
    g.moveTo(-8, 2);
    g.lineTo(-4, -6);
    g.lineTo(4, -8);
    g.lineTo(1, 0);
    g.closePath();
    g.fill();
  }
  g.restore();
}
function activeInserterDelivery(i) {
  for (let d = 0; d < 4; d++)
    for (let reach = 1; reach <= 2; reach++) {
      const j = armCell(i, (d + 2) % 4, reach),
        m = j >= 0 ? grid[j] : null;
      if (
        (m?.type === (reach === 2 ? 'longinserter' : 'inserter') ||
          m?.type === (reach === 2 ? 'longsteaminserter' : 'steaminserter')) &&
        m.dir === d &&
        m.item &&
        m.t === clock &&
        phase < 0.82
      )
        return true;
    }
  return false;
}
function drawInserter(m) {
  const reach = ['longinserter', 'longsteaminserter'].includes(m.type) ? 2 : 1;
  const active = m.item && clock === m.t;
  const p = active ? Math.min(1, Math.max(0, phase)) : 1;
  const travel = active ? (p < 0.18 ? -1 : p < 0.82 ? -1 + (2 * (p - 0.18)) / 0.64 : 1) : 0;
  const clawX = travel * (reach === 2 ? 74 : 34);
  const elbowX = clawX * 0.47,
    elbowY = -12;
  g.save();
  g.fillStyle = ['steaminserter', 'longsteaminserter'].includes(m.type) ? '#604733' : '#26343b';
  g.fillRect(-17, -17, 34, 34);
  g.strokeStyle = '#82949b';
  g.lineWidth = 2;
  g.strokeRect(-16, -16, 32, 32);
  g.fillStyle = '#52646b';
  g.beginPath();
  g.arc(0, 0, 12, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#17252b';
  g.stroke();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = '#4a3425';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(elbowX, elbowY);
  g.lineTo(clawX, 0);
  g.stroke();
  g.strokeStyle = ['steaminserter', 'longsteaminserter'].includes(m.type) ? '#bd7849' : '#e5a84f';
  g.lineWidth = 6;
  g.stroke();
  g.fillStyle = '#f8d58a';
  g.beginPath();
  g.arc(elbowX, elbowY, 4, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#d3e1e4';
  g.beginPath();
  g.arc(0, 0, 5, 0, Math.PI * 2);
  g.fill();
  const gripping = active && p >= 0.18 && p < 0.82;
  g.strokeStyle = '#e7c37a';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(clawX, 0);
  g.lineTo(clawX + (gripping ? 3 : 6), -5);
  g.moveTo(clawX, 0);
  g.lineTo(clawX + (gripping ? 3 : 6), 5);
  g.stroke();
  if (gripping) dot(m.item, clawX, 0, 4);
  g.restore();
}
function machine(m) {
  let active = m.status === 'Operando',
    a = active ? (clock + phase) * 0.9 : 0;
  function rect(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function wheel(x, y, r) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#aab8ba';
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fill();
    g.strokeStyle = '#34454a';
    g.lineWidth = 2;
    for (let j = 0; j < 6; j++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(r, 0);
      g.stroke();
    }
    g.restore();
  }
  rect(-15, -15, 30, 30, '#344249');
  rect(-14, -14, 28, 5, '#c9a052');
  switch (m.type) {
    case 'refinery':
      rect(-19, -19, 38, 38, '#28383e');
      for (const x of [-12, 0, 12]) {
        rect(x - 4, -12, 8, 24, '#84979e');
        rect(x - 5, -9, 10, 3, '#c0cbd0');
        rect(x - 5, 6, 10, 3, '#53666e');
      }
      rect(-14, -15, 28, 3, '#c69a45');
      rect(-14, 13, 28, 3, '#667e89');
      break;
    case 'oilrig':
      rect(-15, -15, 30, 30, '#27353b');
      rect(-11, -10, 22, 20, '#52636a');
      rect(-3, -12, 6, 24, '#a5b0b4');
      rect(-12, -5, 24, 5, '#d3a64c');
      wheel(-7, 6, 5);
      rect(10, -8, 6, 5, '#25211e');
      break;
    case 'mine':
      rect(-12, -8, 17, 16, '#d3a64c');
      rect(-10, -6, 10, 12, '#53636a');
      for (let j = 0; j < 4; j++)
        rect(3 + j * 3, -8 + j, 2, 16 - j * 2, active && (clock + j) % 2 ? '#e0e5e3' : '#87999e');
      break;
    case 'projectsite':
      rect(-15, -12, 30, 26, '#826c4d');
      rect(-12, 8, 24, 5, '#b8b3a2');
      if (project.stage >= 1) for (const x of [-11, 7]) rect(x, -10, 4, 18, '#aab8ba');
      if (project.stage >= 2) rect(-12, -10, 24, 5, '#879b9b');
      if (project.state === 'completed') rect(-12, -5, 24, 12, '#669b87');
      break;
    case 'solar':
      rect(-15, -12, 30, 24, '#173d63');
      for (let x = -12; x < 13; x += 8)
        for (let y = -9; y < 10; y += 8) {
          rect(x, y, 6, 6, solarDay() ? '#3c9bb5' : '#244c6b');
        }
      rect(-2, 12, 4, 3, '#d4d7cb');
      rect(-15, 12, 4, 4, solarOutput() > 0 ? '#42534b' : '#ff514b');
      rect(10, 12, 4, 4, solarOutput() > 0 ? '#58ff8b' : '#493d3d');
      break;
    case 'forest':
      rect(-12, -8, 12, 17, '#679654');
      wheel(5, 0, 10);
      break;
    case 'saw':
      rect(-12, -7, 24, 14, '#9d7445');
      wheel(0, 0, 10);
      break;
    case 'assembler':
      wheel(-6, -2, 8);
      wheel(7, 5, 7);
      rect(-13, 10, 26, 3, '#d1a54c');
      break;
    case 'crusher':
      rect(-12, -9, 24, 18, '#242c30');
      wheel(-6, 0, 7);
      wheel(6, 0, 7);
      break;
    case 'rolling':
      rect(-14, -11, 28, 22, '#25343a');
      rect(-15, -3, 30, 6, '#c9d5dc');
      for (let y of [-9, 5]) {
        rect(-11, y, 22, 5, '#91b9c9');
        rect(-11, y, 22, 1, '#e2f2f7');
      }
      break;
    case 'drawing':
      rect(-14, -11, 28, 22, '#394c42');
      rect(-15, -1, 30, 2, '#f0bd68');
      for (let j = 0; j < 3; j++) {
        let h = 18 - j * 5;
        rect(-10 + j * 9, -h / 2, 4, h, '#a5c9a0');
        rect(-10 + j * 9, -1, 4, 2, '#25343a');
      }
      break;
    case 'forming':
      rect(-14, -11, 28, 22, '#493b35');
      rect(-8, -10, 16, 7, '#d49b65');
      rect(-3, -3, 6, 6, '#dce0df');
      rect(-8, 5, 16, 5, '#d49b65');
      rect(8, -2, 6, 4, '#bfcbd0');
      break;
    default:
      wheel(0, 0, 10);
  }
  rect(-14, 11, 4, 4, active ? '#8ce39a' : '#d77b62');
}
function draw() {
  canvasDirty = true;
}
function visibleAnimation() {
  if (fleet().some((t) => truckMotion.get(t)?.clock === clock && phase < 1)) return true;
  if (weatherFactor() < 0.5) return true;
  const animated = [
    'refinery',
    'assembler',
    'electricassembler',
    'crusher',
    'electriccrusher',
    'rolling',
    'electricrolling',
    'drawing',
    'electricdrawing',
    'forming',
    'electricforming',
    'saw',
    'electricsaw',
    'forest',
    'electricforest',
    'blast',
    'electricblast',
    'steelworks',
    'electricsteelworks',
    'pump',
    'well',
    'electrolyzer',
    'hydrogenfurnace',
    'reactor',
    'generator',
    'vent'
  ];
  for (let y = vy; y < Math.min(H, vy + rows); y++)
    for (let x = vx; x < Math.min(W, vx + cols); x++) {
      const m = grid[idx(x, y)];
      if (!m) continue;
      if (['belt', 'tunnel'].includes(m.type)) return true;
      if (animated.includes(m.type) && ['Operando', 'Gerando energia', 'Descartando oxigênio'].includes(m.status))
        return true;
    }
  return false;
}
