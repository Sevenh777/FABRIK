function dot(k, x, y, r = 5, gctx = g) {
  const g = gctx;
  g.save();
  g.translate(x, y);
  g.scale(r / 5, r / 5);
  const c = I[k]?.[1] || '#fff';
  g.lineWidth = 0.65;
  g.lineJoin = 'round';
  function poly(p, col = c) {
    g.fillStyle = col;
    g.strokeStyle = '#182225';
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
    g.stroke();
  }
  function rect(x, y, w, h, col = c) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#182225';
    g.strokeRect(x, y, w, h);
  }
  function line(x, y, X, Y, col = '#e0e4df', w = 0.8) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
    g.lineWidth = 0.65;
  }
  switch (k) {
    case 'motor':
      rect(-5, -4, 9, 8, '#84979f');
      for (let x = -4; x < 4; x += 2) line(x, -4, x, 4, '#43555e', 1);
      rect(4, -1, 3, 2, '#d3dce0');
      rect(-3, -5, 5, 2, '#b38b53');
      break;
    case 'housing':
      rect(-6, -5, 12, 10, '#91a6af');
      rect(-4, -3, 8, 6, '#29383c');
      for (const x of [-5, 4]) for (const y of [-4, 3]) rect(x, y, 1, 1, '#dce3e4');
      break;
    case 'wood':
      rect(-6, -3, 12, 6);
      rect(3, -3, 3, 6, '#d5ad76');
      line(-5, -1, 2, -1, '#67462e');
      break;
    case 'plank':
      rect(-6, -3, 12, 6);
      line(-5, -1, 5, -1, '#795532');
      line(-5, 1, 5, 1, '#795532');
      break;
    case 'crate':
      rect(-5, -5, 10, 10);
      line(-4, -4, 4, 4, '#795532', 1.6);
      line(4, -4, -4, 4, '#795532', 1.6);
      break;
    case 'brick':
      rect(-6, -3, 12, 6);
      line(-5, -1, 5, -1, '#e3a28a');
      break;
    case 'plate':
    case 'cuplate':
    case 'pig':
    case 'steel':
      poly([
        [-6, 3],
        [-4, -4],
        [4, -4],
        [6, 3],
        [4, 5],
        [-4, 5]
      ]);
      line(-4, -3, 4, -3, '#e5e5df');
      break;
    case 'sheet':
    case 'cusheet':
    case 'steelsheet':
      rect(-6, -4, 12, 8);
      line(-5, -3, 5, -3, '#fff');
      break;
    case 'bar':
      rect(-7, -2, 14, 4);
      line(-6, -1, 6, -1, '#fff');
      break;
    case 'wire':
    case 'steelwire':
      for (let a of [4.5, 2.8, 1.1]) {
        g.strokeStyle = c;
        g.lineWidth = 1.35;
        g.beginPath();
        g.arc(-0.5, 0, a, 0, Math.PI * 2);
        g.stroke();
      }
      line(4, 0, 6, 4, c, 1.4);
      break;
    case 'bolt':
      rect(-2, -1.7, 8, 3.4);
      poly([
        [-6, -2],
        [-4, -4],
        [-1, -3],
        [-1, 3],
        [-4, 4],
        [-6, 2]
      ]);
      for (let j = 0; j < 6; j += 2) line(j, -2, j - 1, 2, '#52636b');
      break;
    case 'gear': {
      let p = [];
      for (let j = 0; j < 32; j++) {
        let a = (j * Math.PI) / 16,
          d = j % 4 < 2 ? 6 : 4.4;
        p.push([Math.cos(a) * d, Math.sin(a) * d]);
      }
      poly(p);
      g.fillStyle = '#263033';
      g.beginPath();
      g.arc(0, 0, 2, 0, Math.PI * 2);
      g.fill();
      break;
    }
    case 'limepowder':
      for (let j = 0; j < 7; j++) rect((j % 3) * 3 - 4, Math.floor(j / 3) * 3 - 4, 2, 2);
      break;
    case 'quicklime':
      poly([
        [-5, 4],
        [-4, -3],
        [0, -5],
        [5, -2],
        [5, 4]
      ]);
      line(-3, 1, 3, 1, '#fff');
      break;
    case 'beam':
      rect(-6, -5, 12, 2);
      rect(-1, -3, 2, 6);
      rect(-6, 3, 12, 2);
      break;
    case 'nail':
      line(-4, -4, 4, 4, c, 2);
      line(-6, -2, -2, -6, c, 2);
      break;
    case 'staple':
      line(-4, 4, -4, -4, c, 2);
      line(-4, -4, 4, -4, c, 2);
      line(4, -4, 4, 4, c, 2);
      break;
    case 'rivet':
      rect(-2, -2, 4, 7);
      poly([
        [-5, -2],
        [-3, -5],
        [3, -5],
        [5, -2]
      ]);
      break;
    case 'nut':
    case 'washer':
    case 'bearing': {
      let p = [];
      for (let j = 0; j < (k === 'nut' ? 6 : 20); j++) {
        let a = (j * 2 * Math.PI) / (k === 'nut' ? 6 : 20);
        p.push([5 * Math.cos(a), 5 * Math.sin(a)]);
      }
      poly(p);
      g.fillStyle = '#263033';
      g.beginPath();
      g.arc(0, 0, k === 'washer' ? 2.7 : 2, 0, 7);
      g.fill();
      if (k === 'bearing')
        for (let j = 0; j < 6; j++) {
          g.fillStyle = '#e0e4df';
          g.beginPath();
          g.arc(3.6 * Math.cos((j * Math.PI) / 3), 3.6 * Math.sin((j * Math.PI) / 3), 0.7, 0, 7);
          g.fill();
        }
      break;
    }
    case 'spring':
      for (let j = -4; j < 5; j += 2) line(-4, j, 4, j + 2, c, 1.6);
      break;
    case 'steelpipe':
    case 'copperpipe':
      rect(-6, -3, 10, 6);
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(4, 0, 2, 3, 0, 0, 7);
      g.fill();
      g.fillStyle = '#263033';
      g.beginPath();
      g.ellipse(4, 0, 1, 2, 0, 0, 7);
      g.fill();
      break;
    case 'terminal':
      rect(-5, -3, 7, 6);
      rect(2, -1, 4, 2);
      g.fillStyle = '#263033';
      g.fillRect(-3, -1, 2, 2);
      break;
    case 'coil':
      rect(-5, -4, 10, 8);
      for (let j = -4; j < 5; j += 2) line(j, -4, j, 4, '#f1b96d', 1);
      break;
    case 'rubber':
      rect(-6, -5, 12, 10, '#343b3e');
      for (let y = -3; y <= 3; y += 3) line(-5, y, 5, y, '#687478');
      break;
    case 'shaft':
      rect(-7, -1.5, 14, 3);
      rect(-4, -3, 3, 6);
      rect(2, -3, 3, 6);
      line(-6, -1, 6, -1, '#e0e7eb');
      break;
    case 'piston':
      rect(-4, -6, 8, 5);
      line(-4, -4, 4, -4, '#40545e');
      rect(-1, -1, 2, 5);
      rect(-3, 3, 6, 3);
      rect(-1, 4, 2, 1, '#263033');
      break;
    case 'gearbox':
      rect(-5, -5, 10, 10);
      rect(-7, -1, 2, 3);
      rect(5, -1, 2, 3);
      rect(-3, -3, 6, 6, '#435963');
      line(-2, -2, 2, 2, '#dce5e8', 1.5);
      line(-2, 2, 2, -2, '#dce5e8', 1.5);
      break;
    case 'industrialvalve':
      rect(-7, -2, 14, 4);
      rect(-6, -4, 2, 8);
      rect(4, -4, 2, 8);
      poly([
        [-4, -3],
        [4, -3],
        [2, 3],
        [-2, 3]
      ]);
      rect(-1, -6, 2, 3);
      rect(-4, -7, 8, 2, '#b96b49');
      break;
    case 'truckcab': {
      poly(
        [
          [-6, 6],
          [-6, -5],
          [-3, -7],
          [5, -7],
          [7, -2],
          [7, 6]
        ],
        '#7796a4'
      );
      poly(
        [
          [-4, -5],
          [4, -5],
          [5, -1],
          [-4, -1]
        ],
        '#263e4c'
      );
      rect(-5, 1, 10, 3, '#91a8b1');
      rect(-6, 5, 13, 2, '#37464c');
      rect(-5, 3, 2, 1, '#ffe0a0');
      rect(4, 3, 2, 1, '#ffe0a0');
      break;
    }
    case 'dieselengine': {
      rect(-6, -4, 12, 9, '#687b85');
      rect(-5, -7, 9, 4, '#a5b4ba');
      for (let x = -4; x <= 4; x += 3) rect(x, -3, 1, 6, '#34454d');
      rect(5, -2, 3, 5, '#a6b2b6');
      rect(-4, 5, 8, 2, '#43545c');
      break;
    }
    case 'tire': {
      g.fillStyle = '#20272b';
      g.beginPath();
      g.arc(0, 0, 7, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#667176';
      g.lineWidth = 1;
      g.stroke();
      g.beginPath();
      g.arc(0, 0, 3, 0, Math.PI * 2);
      g.fillStyle = '#a3aeb1';
      g.fill();
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        line(Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a + 0.15) * 7, Math.sin(a + 0.15) * 7, '#717b80', 0.7);
      }
      break;
    }
    case 'chassis':
      rect(-6, -5, 12, 2);
      rect(-6, 3, 12, 2);
      for (const x of [-5, -1, 3]) rect(x, -3, 2, 6);
      break;
    case 'woodbeam':
      rect(-6, -3, 12, 6);
      rect(3, -3, 3, 6, '#d5ad76');
      line(-5, 0, 2, 0, '#795532');
      break;
    case 'plywood':
      for (let j = 0; j < 3; j++) rect(-6, -4 + j * 3, 12, 3, j % 2 ? '#a67b49' : '#d4b17c');
      break;
    case 'woodpanel':
      rect(-6, -5, 12, 10);
      for (let j = -3; j < 5; j += 3) line(j, -5, j, 5, '#795532');
      break;
    case 'woodspool':
      rect(-4, -3, 8, 6);
      rect(-6, -5, 3, 10);
      rect(3, -5, 3, 10);
      line(-2, -2, 2, -2, '#795532');
      break;
    case 'industrialcrate':
      rect(-6, -5, 12, 10);
      rect(-5, -4, 10, 8, '#c6a16e');
      line(-5, -4, 5, 4, '#795532', 1.5);
      line(5, -4, -5, 4, '#795532', 1.5);
      break;
    case 'pallet':
      for (let j = -5; j < 6; j += 4) rect(-6, j, 12, 3);
      line(-4, -5, -4, 6, '#795532');
      line(4, -5, 4, 6, '#795532');
      break;
    case 'reinforcedcrate':
      rect(-5, -5, 10, 10);
      line(-4, -4, 4, 4, '#c4c9cc', 2);
      line(4, -4, -4, 4, '#c4c9cc', 2);
      break;
    case 'structure':
      rect(-6, -5, 12, 2);
      rect(-6, 3, 12, 2);
      line(-5, 3, 0, -3, c, 2);
      line(0, -3, 5, 3, c, 2);
      break;
    case 'stone':
    case 'limestone':
    case 'iron':
    case 'copper':
    case 'coal':
    case 'charcoal':
    case 'slag':
    case 'gravel':
    case 'crushed':
      for (let [a, b] of [
        [-3, -2],
        [3, -1],
        [0, 3]
      ]) {
        poly([
          [a - 2.5, b],
          [a - 1, b - 2.5],
          [a + 2, b - 1],
          [a + 2, b + 2],
          [a - 1, b + 2]
        ]);
        line(a - 1, b - 1, a + 1, b - 1, k === 'coal' ? '#62696d' : '#d4d2bd', 0.6);
      }
      break;
    default:
      poly([
        [-6, 1],
        [-3, -5],
        [2, -5],
        [6, -1],
        [4, 5],
        [-3, 5]
      ]);
      poly(
        [
          [-6, 1],
          [-3, -5],
          [2, -5],
          [0, 0]
        ],
        k === 'coal'
          ? '#62696d'
          : k === 'charcoal'
            ? '#939398'
            : k === 'iron'
              ? '#c3e1ed'
              : k === 'copper'
                ? '#ffc18a'
                : k === 'slag'
                  ? '#b5a18a'
                  : '#d4d2bd'
      );
  }
  g.restore();
}

function fabConfirm(message) {
  const existing = document.getElementById('fabConfirmDialog');
  if (existing?.open) return Promise.resolve(false);
  const d = existing || document.createElement('dialog');
  if (!existing) {
    d.id = 'fabConfirmDialog';
    d.setAttribute('aria-labelledby', 'fabConfirmTitle');
    d.innerHTML =
      '<h3 id="fabConfirmTitle">Confirmar ação</h3><p id="fabConfirmText"></p><div class="fabActions"><button type="button" id="fabConfirmNo">Cancelar</button><button type="button" id="fabConfirmYes">Confirmar</button></div>';
    document.body.append(d);
  }
  d.querySelector('p').textContent = message;
  return new Promise((resolve) => {
    let accepted = false;
    const no = d.querySelector('#fabConfirmNo'),
      yes = d.querySelector('#fabConfirmYes');
    no.onclick = () => d.close();
    yes.onclick = () => {
      accepted = true;
      d.close();
    };
    d.addEventListener('close', () => resolve(accepted), { once: true });
    d.showModal();
    no.focus();
  });
}

('use strict');
const $ = (id) => document.getElementById(id),
  cv = $('map'),
  D = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1]
  ],
  A = ['→', '↓', '←', '↑'];
let g = cv.getContext('2d');
/* Balanceamento siderúrgico (referência 0.9.3). Valores de venda (custo de oportunidade), por operação; combustível conservador: carvão vegetal 4/3, mineral 3/4, madeira 2/2. Alto-forno consome carvão na receita, sem combustível adicional. Escória avaliada a 2; meta >=50% mesmo sem vendê-la. Não inclui compra com markup, amortização ou logística.
Produto | preço unitário antes -> depois | custo antes -> depois | receita antes -> depois (inclui escória) | ganho % antes -> depois
plate | 9 -> 7 | 4.33 -> 4.33 | 9 -> 7 | 107.7 -> 61.5
sheet | 12 -> 13 | 10.33 -> 8.33 | 12 -> 13 | 16.1 -> 56.0
crushed | 5 -> 7 | 4.33 -> 4.33 | 5 -> 7 | 15.4 -> 61.5
pig | 16 -> 29 | 15.00 -> 19.00 | 18 -> 31 | 20.0 -> 63.2
steel | 24 -> 46 | 17.33 -> 30.33 | 26 -> 48 | 50.0 -> 58.2
bar | 15 -> 36 | 25.33 -> 47.33 | 30 -> 72 | 18.4 -> 52.1
steelwire | 9 -> 29 | 16.33 -> 37.33 | 18 -> 58 | 10.2 -> 55.4
bolt | 5 -> 12 | 10.33 -> 30.33 | 20 -> 48 | 93.5 -> 58.2
steelsheet | 15 -> 36 | 25.33 -> 47.33 | 30 -> 72 | 18.4 -> 52.1
*/
const I = {
  wood: ['Madeira', '#a67a48', 2],
  stone: ['Pedra', '#b2b4ac', 2],
  coal: ['Carvão mineral', '#242a30', 3],
  charcoal: ['Carvão vegetal', '#626269', 4],
  copper: ['Min. cobre', '#bd7950', 4],
  iron: ['Min. ferro', '#83a8c0', 3],
  plate: ['Ferro', '#d0e0e4', 7],
  cuplate: ['Cobre', '#dc9a68', 11],
  brick: ['Tijolo', '#b96e54', 6],
  gear: ['Engrenagem', '#c4c9cc', 22],
  wire: ['Fio', '#e9ad60', 7],
  plank: ['Tábua', '#c49a62', 3],
  crate: ['Caixa', '#b38b53', 14],
  gravel: ['Brita', '#96998e', 3],
  sheet: ['Chapa', '#aabfc9', 13]
};
const N = {
  mine: 'Mineradora',
  forest: 'Extratora',
  belt: 'Esteira',
  furnace: 'Fornalha',
  assembler: 'Montadora',
  storage: 'Depósito',
  warehouse: 'Armazém Industrial',
  split: 'Divisor',
  merge: 'Combinador',
  saw: 'Serraria',
  tunnel: 'Subterrânea',
  crusher: 'Britador',
  inserter: 'Braço mecânico',
  longinserter: 'Braço mecânico longo'
};
const C = {
  furnace: { stone: 5 },
  belt: { wood: 1, plate: 1 },
  mine: { stone: 4, plate: 4, gear: 1 },
  forest: { stone: 4, plate: 4, gear: 1 },
  assembler: { plate: 5, gear: 2 },
  storage: { wood: 4 },
  warehouse: { structure: 8, steelsheet: 12, reinforcedcrate: 4, pallet: 4 },
  split: { plate: 3, gear: 1 },
  merge: { plate: 3, gear: 1 },
  saw: { stone: 3, plate: 3, gear: 1 },
  tunnel: { plate: 2, stone: 2 },
  crusher: { stone: 5, plate: 3, gear: 1 },
  inserter: { plate: 2, gear: 1 },
  longinserter: { plate: 4, gear: 2 }
};
const R = {
  plate: [{ iron: 1 }, 1],
  cuplate: [{ copper: 1 }, 1],
  brick: [{ stone: 2 }, 1],
  gear: [{ plate: 2 }, 1],
  wire: [{ cuplate: 1 }, 2],
  plank: [{ wood: 1 }, 2],
  crate: [{ plank: 4 }, 1],
  charcoal: [{ wood: 1 }, 1],
  gravel: [{ stone: 1 }, 1],
  sheet: [{ plate: 1 }, 1]
};
const manual = ['gear', 'wire', 'plank', 'crate'],
  recipes = {
    furnace: ['plate', 'cuplate', 'brick', 'charcoal'],
    assembler: ['gear', 'wire', 'crate', 'sheet'],
    saw: ['plank'],
    crusher: ['gravel']
  },
  P = {
    mine: 45,
    forest: 45,
    belt: 10,
    furnace: 15,
    assembler: 95,
    storage: 10,
    warehouse: 900,
    split: 35,
    merge: 35,
    saw: 45,
    tunnel: 20,
    crusher: 50,
    inserter: 30,
    longinserter: 55
  },
  fuel = { coal: 4, charcoal: 3, wood: 2 };
Object.assign(I, {
  limestone: ['Calcário', '#ded4ad', 2],
  crushed: ['Min. ferro britado', '#8598a3', 7],
  pig: ['Ferro-gusa', '#7d8389', 29],
  steel: ['Aço', '#aebdc8', 46],
  bar: ['Barra de aço', '#b7c6ce', 36],
  steelwire: ['Fio de aço', '#9baab4', 29],
  bolt: ['Parafuso', '#c3cbd0', 12],
  slag: ['Escória', '#8a7864', 2],
  cusheet: ['Chapa de cobre', '#e49a69', 15],
  steelsheet: ['Chapa de aço', '#b3c6d0', 36]
});
I.sheet[0] = 'Chapa de ferro';
I.cuplate[0] = 'Cobre refinado';
I.wire[0] = 'Fio de cobre';
Object.assign(N, {
  blast: 'Alto-forno',
  steelworks: 'Aciaria',
  rolling: 'Laminadora',
  drawing: 'Trefiladora',
  forming: 'Conformadora'
});
Object.assign(C, {
  blast: { stone: 20, plate: 12, gear: 4 },
  steelworks: { stone: 15, plate: 15, gear: 5 },
  rolling: { plate: 12, gear: 4 },
  drawing: { plate: 10, gear: 3 },
  forming: { plate: 10, gear: 3 }
});
Object.assign(P, { blast: 240, steelworks: 260, rolling: 180, drawing: 150, forming: 150 });
Object.assign(R, {
  crushed: [{ iron: 1 }, 1],
  pig: [{ crushed: 2, limestone: 1, coal: 1 }, 1],
  steel: [{ pig: 1 }, 1],
  bar: [{ steel: 1 }, 2],
  steelwire: [{ bar: 1 }, 2],
  bolt: [{ steelwire: 1 }, 4],
  cusheet: [{ cuplate: 1 }, 1],
  steelsheet: [{ steel: 1 }, 2]
});
Object.assign(recipes, {
  blast: ['pig'],
  steelworks: ['steel'],
  rolling: ['bar', 'steelsheet', 'cusheet', 'sheet'],
  drawing: ['steelwire', 'wire'],
  forming: ['bolt'],
  crusher: ['gravel', 'crushed'],
  assembler: ['gear', 'crate']
});
Object.assign(I, { housing: ['Carcaça metálica', '#91a6af', 28], motor: ['Motor elétrico', '#d6b879', 125] });
Object.assign(R, { housing: [{ sheet: 2 }, 1], motor: [{ wire: 4, housing: 2, bolt: 4 }, 1] });
recipes.forming.push('housing');
recipes.assembler.push('motor');
const waste = { pig: 1, steel: 1 };
Object.assign(N, {
  generator: 'Gerador a carvão',
  pole: 'Poste elétrico',
  electricfurnace: 'Fornalha elétrica',
  battery: 'Bateria industrial'
});
Object.assign(C, {
  generator: { plate: 12, gear: 4, motor: 1 },
  pole: { plate: 2, wire: 2 },
  electricfurnace: { plate: 8, gear: 3, motor: 1 },
  battery: { steelsheet: 4, wire: 8, motor: 1 }
});
Object.assign(P, { generator: 350, pole: 35, electricfurnace: 260, battery: 300 });
recipes.electricfurnace = [...recipes.furnace];
const ELECTRIC_UPGRADES = {
  furnace: 'electricfurnace',
  blast: 'electricblast',
  steelworks: 'electricsteelworks',
  rolling: 'electricrolling',
  drawing: 'electricdrawing',
  forming: 'electricforming',
  assembler: 'electricassembler',
  saw: 'electricsaw',
  crusher: 'electriccrusher',
  mine: 'electricmine',
  forest: 'electricforest'
};
const ELECTRIC_BASE = Object.fromEntries(Object.entries(ELECTRIC_UPGRADES).map(([base, electric]) => [electric, base]));
// Velocidade produtiva das máquinas elétricas com equivalente convencional: 1/0,75 = +33,3% (ciclo reduzido em 25%).
const ELECTRIC_SPEED = 4 / 3;
const electricSpeed = (t) => (ELECTRIC_BASE[t] ? ELECTRIC_SPEED : 1);
const ELECTRIC_POWER = {
  electricfurnace: 1,
  electricblast: 5,
  electricsteelworks: 4,
  electricrolling: 3,
  electricdrawing: 2,
  electricforming: 2,
  electricassembler: 2,
  electricsaw: 1,
  electriccrusher: 2,
  electricmine: 3,
  electricforest: 2
};
for (const [base, type] of Object.entries(ELECTRIC_UPGRADES)) {
  if (base === 'furnace') continue;
  N[type] = N[base] + ' elétrica';
  C[type] = { ...C[base], motor: 1, wire: 4 };
  P[type] = (P[base] || 100) + 140;
  if (recipes[base]) recipes[type] = [...recipes[base]];
}

// Catálogo central de máquinas: base para variantes elétricas e conversões futuras.
