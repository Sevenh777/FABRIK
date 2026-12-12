function regionPrice(r, ownedCount = regions.filter((q) => q.owned).length) {
  return Math.round((r.price * Math.pow(1.5, Math.max(0, ownedCount - 1))) / 100) * 100;
}
let regions = [],
  group = [],
  preview = -1,
  boxStart = -1,
  boxEnd = -1,
  indicatorHistory = [];
const region = (i) => (W === 128 && i >= 0 ? regions[Math.floor(i / W / 32) * 4 + Math.floor((i % W) / 32)] : null),
  unlocked = (i) => i >= 0 && (!region(i) || region(i).owned);
const T = { hand: 'Coletar', inspect: 'Inspecionar', move: 'Mover', ...N, remove: 'Remover' };
let beltVisualMoves = new Map();
let canvasDirty = true;
const W = 128,
  H = 128;
let water = Array(W * H).fill(0);
const waterAt = (i) => water[i] || 0;
function generateHydrology(existing = false) {
  const next = Array(W * H).fill(0),
    blocked = (i) => i < 0 || i >= W * H || !!grid[i] || land[i] !== null;
  const set = (x, y, v) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (!blocked(i)) next[i] = Math.max(next[i], v);
  };
  // Traçado global com desvio: busca caminho livre ao redor de construções e jazidas.
  function river(vertical) {
    const points = [];
    for (let n = 0; n < W; n++) {
      const a = vertical ? Math.round(86 + 10 * Math.sin(n / 22) + 3 * Math.sin(n / 8)) : n,
        b = vertical ? n : Math.round(24 + 8 * Math.sin(n / 19) + 4 * Math.sin(n / 7));
      points.push([a, b]);
    }
    let prev = null;
    for (const [tx, ty] of points) {
      if (!prev) {
        prev = [tx, ty];
        continue;
      }
      const [sx, sy] = prev;
      let target = [tx, ty];
      const pass = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !blocked(y * W + x);
      if (!pass(...target)) {
        let best = null;
        for (let radius = 1; radius <= 18 && !best; radius++)
          for (let dx = -radius; dx <= radius; dx++)
            for (let dy = -radius; dy <= radius; dy++) {
              const x = tx + dx,
                y = ty + dy;
              if (pass(x, y) && (!best || Math.abs(dx) + Math.abs(dy) < best.score))
                best = { x, y, score: Math.abs(dx) + Math.abs(dy) };
            }
        if (best) target = [best.x, best.y];
      }
      const queue = [[sx, sy]],
        seen = new Set([sy * W + sx]),
        parent = new Map();
      let found = -1,
        head = 0;
      while (head < queue.length && head < 12000) {
        const [x, y] = queue[head++],
          id = y * W + x;
        if (x === target[0] && y === target[1]) {
          found = id;
          break;
        }
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ]) {
          const nx = x + dx,
            ny = y + dy,
            ni = ny * W + nx;
          if (!pass(nx, ny) || seen.has(ni)) continue;
          seen.add(ni);
          parent.set(ni, id);
          queue.push([nx, ny]);
        }
      }
      if (found >= 0) {
        let k = found;
        while (k !== sy * W + sx) {
          set(k % W, Math.floor(k / W), 1);
          k = parent.get(k);
        }
        set(sx, sy, 1);
        prev = target;
      }
    }
  }
  river(false);
  river(true);
  for (const [cx, cy, rx, ry] of [
    [41, 27, 8, 5],
    [86, 89, 7, 6],
    [105, 60, 6, 4]
  ])
    for (let y = cy - ry; y <= cy + ry; y++)
      for (let x = cx - rx; x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, 2);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) if (!next[y * W + x] && (x * 47 + y * 101 + x * y * 7) % 997 < 5) set(x, y, 3);
  water = next;
}
