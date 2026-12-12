let overviewLastFrame = 0,
  overviewLastView = '';
function renderCanvas() {
  syncCanvasSize();
  let s = cv.width / cols;
  const tutorialKind = achievementHidden ? null : tutorialResource();
  if (cols > 42) {
    const now = performance.now(),
      view = [cols, rows, vx, vy, cv.width, cv.height].join(':');
    if (view === overviewLastView && now - overviewLastFrame < 180) return;
    overviewLastFrame = now;
    overviewLastView = view;
  }
  g.clearRect(0, 0, cv.width, cv.height);
  if (cols > 42) {
    // Visão estratégica: desenho agregado, sem sprites, efeitos ou milhares de ícones.
    g.fillStyle = '#506343';
    g.fillRect(0, 0, cv.width, cv.height);
    const step = cols > 90 ? 3 : 2;
    for (let yy = 0; yy < rows; yy += step)
      for (let xx = 0; xx < cols; xx += step) {
        const i = idx(xx + vx, yy + vy);
        if (i < 0) continue;
        const water = waterAt(i);
        if (water) {
          g.fillStyle = water === 1 ? '#256b8a' : water === 2 ? '#205978' : '#5f918b';
          g.fillRect(xx * s, yy * s, step * s + 0.5, step * s + 0.5);
        }
      }
    for (let yy = 0; yy < Math.min(rows, H - vy); yy++)
      for (let xx = 0; xx < Math.min(cols, W - vx); xx++) {
        const i = (yy + vy) * W + xx + vx;
        const m = grid[i];
        if (!m) continue;
        const px = xx * s,
          py = yy * s,
          sz = Math.max(1, s);
        const t = m.type || '';
        // Miniaturas top-down por função, sem sprites ou efeitos caros.
        const belt = t === 'belt' || t === 'tunnel' || t === 'splitter' || t === 'merger' || t === 'combiner';
        const mine = t.includes('mine') || t.includes('extract') || t === 'well';
        const furnace = t.includes('furnace') || t.includes('smelt') || t === 'kiln';
        const storage = t.includes('storage') || t.includes('depot') || t === 'tank' || t === 'warehouse';
        const power = t.includes('generator') || t.includes('battery') || t.includes('pole');
        g.fillStyle = belt
          ? '#b9a46e'
          : mine
            ? '#d2b77e'
            : furnace
              ? '#c7805c'
              : storage
                ? '#83b9c9'
                : power
                  ? '#e0d06b'
                  : '#a5b6bb';
        if (belt) {
          g.fillRect(px + sz * 0.08, py + sz * 0.35, sz * 0.84, Math.max(1, sz * 0.3));
        } else if (mine) {
          g.fillRect(px + sz * 0.1, py + sz * 0.1, sz * 0.8, sz * 0.8);
          g.fillStyle = '#344b50';
          g.fillRect(px + sz * 0.32, py + sz * 0.32, sz * 0.36, sz * 0.36);
        } else if (furnace) {
          g.fillRect(px + sz * 0.08, py + sz * 0.08, sz * 0.84, sz * 0.84);
          g.fillStyle = '#eec18b';
          g.fillRect(px + sz * 0.3, py + sz * 0.3, sz * 0.4, sz * 0.4);
        } else if (storage) {
          g.fillRect(px + sz * 0.1, py + sz * 0.1, sz * 0.8, sz * 0.8);
          g.fillStyle = '#304950';
          g.fillRect(px + sz * 0.25, py + sz * 0.25, sz * 0.5, sz * 0.12);
        } else if (power) {
          g.fillRect(px + sz * 0.18, py + sz * 0.18, sz * 0.64, sz * 0.64);
          g.fillStyle = '#4c553b';
          g.fillRect(px + sz * 0.42, py + sz * 0.05, sz * 0.16, sz * 0.9);
        } else {
          g.fillRect(px + sz * 0.13, py + sz * 0.13, sz * 0.74, sz * 0.74);
        }
        if (sz >= 5 && m.status && m.status !== 'Operando') {
          g.fillStyle =
            m.status === 'Saída bloqueada'
              ? '#f2ae50'
              : m.status.startsWith('Sem ') || m.status === 'Jazida esgotada'
                ? '#ff6262'
                : '#9ca8ad';
          g.fillRect(px + sz * 0.67, py + sz * 0.05, Math.max(2, sz * 0.25), Math.max(2, sz * 0.25));
        }
      }
    return;
  }
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      let i = idx(x + vx, y + vy);
      if (i < 0) continue;
      let p = dep(i),
        X = (x - panFractionX) * s,
        Y = (y - panFractionY) * s;
      g.fillStyle =
        waterAt(i) === 1
          ? '#256b8a'
          : waterAt(i) === 2
            ? '#205978'
            : ['#526446', '#4c6043', '#506343', '#4b5d40'][((i * 17) ^ (i >> 3)) & 3];
      g.fillRect(X, Y, s, s);
      if (waterAt(i) === 1 || waterAt(i) === 2) {
        g.fillStyle = '#ffffff16';
        g.fillRect(X, Y + (((i + clock) % 5) * s) / 6, s, s / 8);
      } else if (waterAt(i) === 3) {
        g.fillStyle = '#5f918b';
        g.fillRect(X + s * 0.3, Y + s * 0.3, s * 0.4, s * 0.4);
      }
      g.strokeStyle = '#39473a';
      g.strokeRect(X, Y, s, s);
      if (p?.n) {
        if (tutorialKind === p.k && unlocked(i) && !grid[i]) {
          g.strokeStyle = '#ffe29a';
          g.lineWidth = 2;
          g.strokeRect(X + 2, Y + 2, s - 4, s - 4);
          g.lineWidth = 1;
        }
        for (let j = 0; j < Math.max(1, Math.ceil((7 * p.n) / p.max)); j++)
          resource(
            p.k,
            X + (s * (((i * 7 + j * 13) % 29) + 5)) / 40,
            Y + (s * (((i * 11 + j * 17) % 29) + 5)) / 40,
            s * 0.1
          );
      }
      if (!unlocked(i)) {
        g.fillStyle = '#10182035';
        g.fillRect(X, Y, s, s);
      }
      if ((x + vx) % 32 === 0 && x + vx > 0 && (!unlocked(i) || !unlocked(near(i, 2)))) {
        g.strokeStyle = '#d9b96a';
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(X, Y + s);
        g.stroke();
      }
      if ((y + vy) % 32 === 0 && y + vy > 0 && (!unlocked(i) || !unlocked(near(i, 3)))) {
        g.strokeStyle = '#d9b96a';
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(X + s, Y);
        g.stroke();
      }
      if (['oilrig', 'mine', 'forest', 'electricmine', 'electricforest'].includes(tool) && !grid[i] && isPlaceable(i)) {
        g.fillStyle = '#65e58b33';
        g.fillRect(X, Y, s, s);
      }
    }
  for (let yy = Math.max(0, vy - 11); yy < Math.min(H, vy + rows + 1); yy++)
    for (let xx = Math.max(0, vx - 11); xx < Math.min(W, vx + cols + 1); xx++) {
      let i = idx(xx, yy),
        m = grid[i];
      if (m?.type === 'projectsite') drawProjectSite(i, s);
    }
  for (let yy = Math.max(0, vy - 1); yy < Math.min(H, vy + rows + 1); yy++)
    for (let xx = Math.max(0, vx - 1); xx < Math.min(W, vx + cols + 1); xx++) {
      let i = idx(xx, yy),
        m = grid[i];
      if (!m || m.type === 'part' || m.type === 'projectsite') continue;
      let x = (i % W) - vx - panFractionX,
        y = Math.floor(i / W) - vy - panFractionY;
      g.save();
      g.translate(
        (x +
          (m.type === 'refinery'
            ? 2
            : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)
              ? 1
              : 0.5)) *
          s,
        (y +
          (m.type === 'refinery'
            ? 2
            : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)
              ? 1
              : 0.5)) *
          s
      );
      g.scale(
        (s / 40) *
          (m.type === 'refinery'
            ? 4
            : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)
              ? 2
              : 1),
        (s / 40) *
          (m.type === 'refinery'
            ? 4
            : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)
              ? 2
              : 1)
      );
      if (m.type === 'dock') {
        drawDock(m, i);
        g.restore();
        continue;
      }
      if (m.type === 'warehouse') {
        g.fillStyle = '#344d55';
        g.fillRect(-18, -18, 76, 76);
        g.strokeStyle = '#83b9c9';
        g.strokeRect(-18, -18, 76, 76);
        g.fillStyle = '#182b32';
        g.fillRect(-12, -10, 64, 42);
        g.fillStyle = '#d6e8e9';
        g.font = 'bold 10px sans-serif';
        g.textAlign = 'center';
        for (let y = -6; y < 30; y += 12)
          for (let x = -8; x < 48; x += 14) {
            g.fillStyle = '#9b815c';
            g.fillRect(x, y, 11, 9);
            g.fillStyle = '#c5b18c';
            g.fillRect(x, y, 11, 2);
          }
        g.fillStyle = '#182b32';
        g.fillRect(-10, 40, 60, 8);
        g.fillStyle = sum(m.stock) >= 1000 ? '#e5a24e' : '#70c69b';
        g.fillRect(-10, 40, 60 * Math.min(1, sum(m.stock) / 1000), 8);
        for (let d = 0; d < 4; d++) {
          const pts =
            d === 0
              ? [
                  [56, 0],
                  [56, 40]
                ]
              : d === 1
                ? [
                    [0, 56],
                    [40, 56]
                  ]
                : d === 2
                  ? [
                      [-16, 0],
                      [-16, 40]
                    ]
                  : [
                      [0, -16],
                      [40, -16]
                    ];
          for (const [x, y] of pts) {
            g.save();
            g.translate(x, y);
            g.rotate((d * Math.PI) / 2);
            g.fillStyle = '#ffe0a0';
            g.beginPath();
            const a = d === m.dir ? 1 : -1;
            g.moveTo(a * 4, 0);
            g.lineTo(-a * 4, -4);
            g.lineTo(-a * 4, 4);
            g.fill();
            g.restore();
          }
        }
        g.restore();
        continue;
      }
      if (m.type === 'shiplarge') {
        g.fillStyle = '#253b35';
        g.fillRect(-19, -19, 118, 78);
        g.strokeStyle = '#8ba99b';
        g.strokeRect(-18, -18, 116, 76);
        g.fillStyle = m.salesPaused ? '#a85d42' : '#769b75';
        g.fillRect(-12, -12, 104, 64);
        g.fillStyle = '#e2eadd';
        g.textAlign = 'center';
        g.font = 'bold 24px sans-serif';
        for (let x = 0; x < 85; x += 28) {
          g.fillStyle = '#29383c';
          g.fillRect(x, -7, 20, 54);
          g.fillStyle = '#8c9c9e';
          g.fillRect(x + 2, -4, 16, 25);
          g.fillStyle = '#c1a16d';
          g.fillRect(x + 3, 24, 14, 17);
        }
        g.fillStyle = '#345b4c';
        g.fillRect(25, 7, 30, 25);
        g.fillStyle = '#e5d5a2';
        g.font = 'bold 22px sans-serif';
        g.textAlign = 'center';
        g.fillText(m.salesPaused ? 'Ⅱ' : '$', 40, 27);
        for (const [x, y, d] of [
          [0, -16, 3],
          [80, -16, 3],
          [0, 56, 1],
          [80, 56, 1],
          [-16, 0, 2],
          [-16, 40, 2],
          [96, 0, 0],
          [96, 40, 0]
        ]) {
          g.save();
          g.translate(x, y);
          g.rotate((d * Math.PI) / 2);
          g.fillStyle = '#17272e';
          g.fillRect(-6, -7, 10, 14);
          g.fillStyle = '#ffe0a0';
          g.beginPath();
          g.moveTo(-3, 0);
          g.lineTo(3, -4);
          g.lineTo(3, 4);
          g.fill();
          g.restore();
        }
        g.restore();
        continue;
      }
      if (m.type === 'shop') {
        g.fillStyle = '#c6a35e';
        g.fillRect(-19, -17, 38, 34);
        g.fillStyle = '#202c2b';
        g.font = 'bold 9px sans-serif';
        g.textAlign = 'center';
        g.fillText('LOJA', 0, 3);
      } else {
        g.rotate((m.dir * Math.PI) / 2);
        if (m.type === 'underpipe') {
          g.fillStyle = '#263b46';
          g.fillRect(-18, -12, 36, 24);
          g.strokeStyle = '#9ac9db';
          g.strokeRect(-18, -12, 36, 24);
          g.fillStyle = FC[Object.keys(FLUID).find((k) => FLUID[k] === m.status)] || '#718895';
          g.fillRect(-20, -5, 20, 10);
          g.beginPath();
          g.arc(4, 0, 8, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = '#17272e';
          g.lineWidth = 2;
          g.stroke();
        } else if (m.type === 'pipe') {
          g.rotate((-m.dir * Math.PI) / 2);
          g.strokeStyle = '#263b46';
          g.lineWidth = 12;
          g.lineCap = 'round';
          const pipeColor = FC[Object.keys(FLUID).find((k) => FLUID[k] === m.status)];
          for (let d = 0; d < 4; d++) {
            if (
              ![
                'pipe',
                'underpipe',
                'tank',
                'pump',
                'well',
                'electrolyzer',
                'hydrogenfurnace',
                'reactor',
                'vent'
              ].includes(grid[near(i, d)]?.type)
            )
              continue;
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(D[d][0] * 20, D[d][1] * 20);
            g.stroke();
            if (pipeColor) {
              g.save();
              g.strokeStyle = pipeColor;
              g.lineWidth = 6;
              g.stroke();
              g.restore();
            }
          }
          g.fillStyle = FC[Object.keys(FLUID).find((k) => FLUID[k] === m.status)] || '#718895';
          g.beginPath();
          g.arc(0, 0, 7, 0, 7);
          g.fill();
        } else if (m.type === 'road') {
          g.rotate((-m.dir * Math.PI) / 2);
          drawRoad(i);
        } else if (m.type === 'refinery') {
          drawRefinery(m);
        } else if (['reactor', 'vent', 'tank', 'pump', 'well', 'electrolyzer', 'hydrogenfurnace'].includes(m.type)) {
          drawFluidEquipment(m);
        } else if (['merge', 'split', 'belt', 'tunnel'].includes(m.type)) {
          drawLogisticsArt(m, i);
        } else if (['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)) {
          if (['forest', 'electricforest'].includes(m.type)) drawRemainingIndustrial(m);
          else drawMinerProcedural(m);
        } else {
          if (m.type !== 'pole') {
            g.fillStyle = '#253033';
            g.fillRect(-19, -19, 38, 38);
            g.fillStyle = {
              mine: '#879b9b',
              forest: '#719354',
              furnace: '#99704c',
              assembler: '#698b83',
              storage: '#a68a58',
              saw: '#b29b68',
              crusher: '#777e83'
            }[m.type];
            g.fillRect(-16, -16, 32, 32);
            g.strokeStyle = '#b9c0ae';
            g.strokeRect(-16, -16, 32, 32);
          }
          if (
            [
              'battery',
              'generator',
              'pole',
              'solar',
              'forest',
              'electricforest',
              'blast',
              'electricblast',
              'steelworks',
              'electricsteelworks',
              'storage',
              'ship'
            ].includes(m.type)
          ) {
            drawRemainingIndustrial(m);
          } else if (
            m.type === 'inserter' ||
            m.type === 'longinserter' ||
            ['steaminserter', 'longsteaminserter'].includes(m.type)
          ) {
            drawInserter(m);
          } else if (['saw', 'electricsaw'].includes(m.type)) {
            drawSawProcedural(m);
          } else if (['forming', 'electricforming'].includes(m.type)) {
            drawFormingProcedural(m);
          } else if (['drawing', 'electricdrawing'].includes(m.type)) {
            drawDrawingProcedural(m);
          } else if (['rolling', 'electricrolling'].includes(m.type)) {
            drawRollingProcedural(m);
          } else if (['crusher', 'electriccrusher'].includes(m.type)) {
            drawCrusherProcedural(m);
          } else if (['assembler', 'electricassembler'].includes(m.type)) {
            drawAssemblerProcedural(m);
          } else if (m.type === 'electricfurnace') {
            drawFurnaceProcedural(m);
          } else if (isElectricConsumer(m)) {
            drawElectricMachine(m);
          } else if (m.type === 'blast') {
            g.fillStyle = '#6b4939';
            g.fillRect(-12, -14, 24, 28);
            g.fillStyle = '#b79b83';
            g.fillRect(-9, -11, 18, 22);
            g.fillStyle = m.status === 'Operando' ? '#ff9a42' : '#523a2d';
            g.fillRect(-6, -8, 12, 16);
            g.fillStyle = '#353b40';
            g.fillRect(-13, -3, 5, 6);
            g.fillRect(8, -3, 5, 6);
          } else if (m.type === 'steelworks') {
            g.fillStyle = '#536b78';
            g.fillRect(-14, -13, 28, 26);
            g.fillStyle = '#20292d';
            g.beginPath();
            g.arc(0, 0, 11, 0, 7);
            g.fill();
            g.fillStyle = m.status === 'Operando' ? '#ffd477' : '#87664a';
            g.beginPath();
            g.arc(0, 0, 7, 0, 7);
            g.fill();
            g.fillStyle = '#b9c7cd';
            g.fillRect(-15, -2, 5, 4);
            g.fillRect(10, -2, 5, 4);
          } else if (m.type === 'furnace') {
            drawFurnaceProcedural(m);
          } else if (['storage', 'ship'].includes(m.type)) {
            g.fillStyle = m.type === 'ship' && m.salesPaused ? '#a85d42' : '#263c30';
            g.font = 'bold 20px sans-serif';
            g.textAlign = 'center';
            g.fillText(m.type === 'ship' ? (m.salesPaused ? 'Ⅱ' : '$') : '▣', 0, 7);
          } else {
            machine(m);
          }
          let k = Object.keys(m.out || {}).find((k) => m.out[k]);
          if (
            k &&
            ![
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
              'electricsaw'
            ].includes(m.type)
          )
            dot(k, 10, 10, 4);
          if (
            m.type !== 'ship' &&
            !recipes[m.type]?.length &&
            !['generator', 'pole', 'battery', 'solar', 'storage', 'forest'].includes(m.type)
          )
            arrow(19, 0);
        }
      }
      drawMachinePorts(m);
      g.restore();
      if (m.type === 'refinery') {
        for (const [offset, k, mode] of [
          [2, 'oil', 'in'],
          [0, 'diesel', 'out'],
          [1, 'naphtha', 'out'],
          [3, 'residue', 'out']
        ]) {
          const d = (m.dir + offset) % 4,
            xy = [
              [3, 1],
              [2, 3],
              [0, 2],
              [1, 0]
            ][d];
          g.save();
          g.translate((x + xy[0] + 0.5 + D[d][0] * 0.4) * s, (y + xy[1] + 0.5 + D[d][1] * 0.4) * s);
          g.scale(s / 40, s / 40);
          g.rotate((d * Math.PI) / 2);
          g.fillStyle = '#17272e';
          g.fillRect(-6, -7, 10, 14);
          g.fillStyle = '#ffe0a0';
          const a = mode === 'in' ? -1 : 1;
          g.beginPath();
          g.moveTo(a * 3, 0);
          g.lineTo(-a * 3, -4);
          g.lineTo(-a * 3, 4);
          g.fill();
          g.restore();
        }
      }
      if (['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)) {
        for (const port of activeMinePorts(i, m)) {
          let px = (port % W) - vx - panFractionX,
            py = Math.floor(port / W) - vy - panFractionY;
          g.save();
          g.translate((px + 0.5 - D[m.dir][0] * 0.6) * s, (py + 0.5 - D[m.dir][1] * 0.6) * s);
          g.scale(s / 40, s / 40);
          g.rotate((m.dir * Math.PI) / 2);
          g.fillStyle = '#17272e';
          g.fillRect(-6, -7, 10, 14);
          g.fillStyle = '#ffe0a0';
          g.beginPath();
          g.moveTo(3, 0);
          g.lineTo(-3, -4);
          g.lineTo(-3, 4);
          g.fill();
          g.restore();
        }
        if (['mine', 'forest'].includes(m.type)) {
          for (let d = 0; d < 4; d++) {
            if (d === m.dir) continue;
            for (const port of minePorts(i, d)) {
              const px = (port % W) - vx - panFractionX,
                py = Math.floor(port / W) - vy - panFractionY;
              g.save();
              g.translate((px + 0.5 - D[d][0] * 0.6) * s, (py + 0.5 - D[d][1] * 0.6) * s);
              g.scale(s / 40, s / 40);
              g.rotate((d * Math.PI) / 2);
              g.fillStyle = '#17272e';
              g.fillRect(-6, -7, 10, 14);
              g.fillStyle = '#f2ae50';
              g.beginPath();
              g.moveTo(-3, 0);
              g.lineTo(3, -4);
              g.lineTo(3, 4);
              g.fill();
              g.restore();
            }
          }
        }
      }
      const machineLed = (status) => {
        switch (status) {
          case 'Operando':
          case 'Gerando energia':
          case 'Descartando oxigênio':
          case 'Conectado':
            return ['#64e58b', ''];
          case 'Saída bloqueada':
            return ['#f2ae50', '📦'];
          case 'Sem energia':
            return ['#ff6262', '⚡'];
          case 'Sem combustível':
            return ['#ff6262', '🔥'];
          case 'Sem matéria-prima':
            return ['#ff6262', '📦'];
          case 'Jazida esgotada':
            return ['#ff6262', '⛏'];
          case 'Conflito de fluidos':
            return ['#ff6262', '💧'];
          case 'Em espera':
          case 'Aguardando':
            return ['#9ca8ad', ''];
          default:
            return null;
        }
      };
      const led = ['road', 'storage', 'warehouse', 'belt', 'tunnel', 'split', 'merge', 'ship', 'shiplarge'].includes(
        m.type
      )
        ? null
        : machineLed(m.status);
      if (led) {
        const miner = ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type),
          angle = (m.dir * Math.PI) / 2,
          dx = 2.5 * Math.cos(angle) - 7 * Math.sin(angle),
          dy = 2.5 * Math.sin(angle) + 7 * Math.cos(angle);
        const furnace = ['furnace', 'electricfurnace'].includes(m.type),
          fx = -12 * Math.cos(angle) + 10 * Math.sin(angle),
          fy = -12 * Math.sin(angle) - 10 * Math.cos(angle);
        const assembler = ['assembler', 'electricassembler'].includes(m.type),
          ax = 12.5 * Math.cos(angle) + 10.5 * Math.sin(angle),
          ay = 12.5 * Math.sin(angle) - 10.5 * Math.cos(angle);
        const crusher = [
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
          ].includes(m.type),
          cx = 13 * Math.cos(angle) + 10.5 * Math.sin(angle),
          cy = 13 * Math.sin(angle) - 10.5 * Math.cos(angle);
        const lx =
            m.type === 'refinery'
              ? (x + 3.65) * s
              : crusher
                ? (x + 0.5 + cx / 40) * s
                : assembler
                  ? (x + 0.5 + ax / 40) * s
                  : miner
                    ? (x + 1 + dx / 20) * s
                    : furnace
                      ? (x + 0.5 + fx / 40) * s
                      : (x + 0.82) * s,
          ly =
            m.type === 'refinery'
              ? (y + 3.65) * s
              : crusher
                ? (y + 0.5 + cy / 40) * s
                : assembler
                  ? (y + 0.5 + ay / 40) * s
                  : miner
                    ? (y + 1 + dy / 20) * s
                    : furnace
                      ? (y + 0.5 + fy / 40) * s
                      : (y + 0.18) * s;
        const ledScale = m.type === 'refinery' ? 1 : Math.sqrt(footprint(i, m.type, m.dir, m.flip).length),
          ledRadius = s * 0.055 * ledScale;
        g.save();
        g.beginPath();
        g.fillStyle = '#182225';
        g.arc(lx, ly, ledRadius * 1.35, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.fillStyle = led[0];
        g.arc(lx, ly, ledRadius, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
  drawAmbientLighting(s);
  drawWeather();
  drawCompanies(s, cols > 42);
  drawFleet(s);
  drawRegionLabels(s);
  electricOverlay();
  for (let i of new Set([...group, sel, moving, pending].map((i) => (i >= 0 ? anchor(i) : i))))
    if (i >= 0) {
      g.strokeStyle = '#ffe0a0';
      g.lineWidth = 2;
      const cells = footprint(i, grid[i]?.type, grid[i]?.dir, grid[i]?.flip);
      if (cells.length) {
        const minX = Math.min(...cells.map((j) => j % W)),
          maxX = Math.max(...cells.map((j) => j % W)),
          minY = Math.min(...cells.map((j) => Math.floor(j / W))),
          maxY = Math.max(...cells.map((j) => Math.floor(j / W)));
        g.strokeRect(
          (minX - vx - panFractionX) * s + 1,
          (minY - vy - panFractionY) * s + 1,
          (maxX - minX + 1) * s - 2,
          (maxY - minY + 1) * s - 2
        );
      }
    }
  for (const [destination, motion] of beltVisualMoves) {
    const m = grid[destination];
    if (!m || m.type !== 'belt' || m.item !== motion.item) continue;
    const from = motion.from;
    if (from < 0) continue;
    const fx = (from % W) - vx - panFractionX + 0.5,
      fy = Math.floor(from / W) - vy - panFractionY + 0.5,
      tx = (destination % W) - vx - panFractionX + 0.5,
      ty = Math.floor(destination / W) - vy - panFractionY + 0.5;
    if (Math.abs(tx - fx) > 3 || Math.abs(ty - fy) > 3) continue;
    const p = Math.min(1, Math.max(0, phase));
    let px = (fx + (tx - fx) * p) * s,
      py = (fy + (ty - fy) * p) * s;
    const source = grid[from],
      ss = beltCurveSide(from, source),
      ds = beltCurveSide(destination, m);
    if (Math.abs(tx - fx) + Math.abs(ty - fy) === 1 && (ss || ds)) {
      const first = p < 0.5,
        cell = first ? source : m,
        side = first ? ss : ds,
        q = first ? p * 2 : 2 * p - 1;
      if (side && cell) {
        const [lx, ly] = beltCurveLocal(side, first ? 0.5 + q * 0.5 : q * 0.5),
          a = (cell.dir * Math.PI) / 2;
        px = ((first ? fx : tx) + (lx * Math.cos(a) - ly * Math.sin(a)) / 40) * s;
        py = ((first ? fy : ty) + (lx * Math.sin(a) + ly * Math.cos(a)) / 40) * s;
      }
    }
    if (px < -s || py < -s || px > cv.width + s || py > cv.height + s) continue;
    g.save();
    g.translate(px, py);
    g.scale(s / 40, s / 40);
    dot(motion.item, 0, 0);
    g.restore();
  }
  drawGroup(s);
  if ((['road', 'belt'].includes(tool) && drag?.mode === 'belt') || pendingBelt) {
    const path = pendingBelt || drag.path;
    for (let j = 0; j < path.length; j++) {
      const i = path[j],
        d = beltPathDirection(path, j),
        x = ((i % W) - vx - panFractionX) * s,
        y = (Math.floor(i / W) - vy - panFractionY) * s;
      g.fillStyle =
        (grid[i] && !(grid[i].type === tool && (tool === 'road' || grid[i].dir === d))) ||
        (!grid[i] && valid(tool, i, d, false))
          ? '#ff626288'
          : '#64e58b88';
      g.fillRect(x + 2, y + 2, s - 4, s - 4);
      g.save();
      g.translate(x + s / 2, y + s / 2);
      g.rotate((d * Math.PI) / 2);
      g.fillStyle = '#e8f6df';
      g.beginPath();
      g.moveTo(s * 0.28, 0);
      g.lineTo(-s * 0.18, -s * 0.18);
      g.lineTo(-s * 0.18, s * 0.18);
      g.fill();
      g.restore();
    }
  }
}
function extendBeltPath(path, end) {
  if (end < 0 || !path.length) return;
  let at = path[path.length - 1];
  while (at !== end) {
    const dx = (end % W) - (at % W),
      dy = Math.floor(end / W) - Math.floor(at / W);
    const d = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3;
    const next = near(at, d);
    if (next < 0) break;
    const old = path.indexOf(next);
    if (old >= 0) path.splice(old + 1);
    else path.push(next);
    at = next;
  }
}
function beltPathDirection(path, j) {
  const a = path[j],
    b = path[j + 1];
  if (b !== undefined) return [0, 1, 2, 3].find((d) => near(a, d) === b) ?? dir;
  if (j > 0) return beltPathDirection(path, j - 1);
  return dir;
}
function buildBeltPath(path) {
  const kind = tool === 'road' ? 'road' : 'belt';
  let count = 0;
  for (let j = 0; j < path.length; j++) {
    const i = path[j],
      d = beltPathDirection(path, j);
    if (grid[i]?.type === kind && (kind === 'road' || grid[i].dir === d)) continue;
    if (grid[i] || valid(kind, i, d, false)) continue;
    if (!acquire(kind)) {
      msg('Materiais insuficientes para concluir a construção', true);
      break;
    }
    install(i, make(kind, d, false));
    count++;
  }
  sel = path[0];
  refresh();
  inspect();
  draw();
  autosave();
}
function cell(e) {
  let b = cv.getBoundingClientRect();
  return idx(
    Math.max(0, Math.min(W - 1, vx + Math.floor(((e.clientX - b.left) / b.width) * cols + panFractionX))),
    Math.max(0, Math.min(H - 1, vy + Math.floor(((e.clientY - b.top) / b.height) * rows + panFractionY)))
  );
}
function area(a, b) {
  if (a < 0 || b < 0) return [];
  let out = new Set();
  for (let y = Math.min(Math.floor(a / W), Math.floor(b / W)); y <= Math.max(Math.floor(a / W), Math.floor(b / W)); y++)
    for (let x = Math.min(a % W, b % W); x <= Math.max(a % W, b % W); x++) {
      let i = anchor(idx(x, y)),
        m = grid[i];
      if (m && m.type !== 'shop') {
        out.add(i);
        if (['tunnel', 'underpipe'].includes(m.type)) out.add(m.link);
      }
    }
  return [...out];
}
async function rotateGroup() {
  if (!group.length) return;
  const old = new Set(group),
    occupied = new Set(),
    map = new Map(),
    dirs = new Map(),
    cells = group.flatMap((i) => footprint(i, grid[i].type, grid[i].dir, grid[i].flip));
  const x0 = Math.min(...cells.map((i) => i % W)),
    y0 = Math.min(...cells.map((i) => Math.floor(i / W))),
    h = Math.max(...cells.map((i) => Math.floor(i / W))) - y0 + 1;
  const rot = (i) => idx(x0 + h - 1 - (Math.floor(i / W) - y0), y0 + (i % W) - x0);
  for (const i of group) {
    const m = grid[i];
    if (
      !m ||
      isShip(m.type) ||
      ['projectsite', 'shiplarge'].includes(m.type) ||
      (['tunnel', 'underpipe'].includes(m.type) && !old.has(m.link))
    )
      return msg('Não é possível girar: há uma estrutura fixa ou uma conexão incompleta', true);
    const d = (m.dir + 1) % 4,
      rc = footprint(i, m.type, m.dir, m.flip).map(rot);
    if (rc.some((q) => q < 0)) return msg('Não há espaço no mapa para girar', true);
    const j = ['refinery', 'oilrig', 'mine', 'electricmine', 'forest', 'electricforest', 'dock', 'warehouse'].includes(
      m.type
    )
      ? idx(Math.min(...rc.map((q) => q % W)), Math.min(...rc.map((q) => Math.floor(q / W))))
      : rot(i);
    const fp = footprint(j, m.type, d, m.flip);
    if (
      fp.length !== rc.length ||
      fp.some(
        (q) =>
          !rc.includes(q) ||
          !unlocked(q) ||
          occupied.has(q) ||
          (grid[q] && !old.has(anchor(q))) ||
          (m.type === 'pump'
            ? ![1, 2].includes(waterAt(q))
            : m.type === 'well'
              ? waterAt(q) !== 3
              : [1, 2].includes(waterAt(q)))
      )
    )
      return msg('Não há espaço livre para girar o grupo', true);
    fp.forEach((q) => occupied.add(q));
    if (extract(m)) {
      const ids = availableDeposits(j, m.type, d, m.flip, old);
      if (!ids.includes(m.depositId)) return msg('Ao girar, a extratora sairia da jazida', true);
      map.extraction ??= new Map();
      map.extraction.set(i, m.depositId);
    }
    map.set(i, j);
    dirs.set(i, d);
  }
  if (!(await fabConfirm('Girar ' + group.length + ' estruturas em 90°?'))) return;
  const ms = group.map((i) => [i, grid[i]]);
  ms.forEach(([i, m]) => detach(i, m));
  ms.forEach(([i, m]) => {
    m.dir = dirs.get(i);
    installGroupMember(i, m, map);
  });
  group = [...map.values()];
  finishGroupChange();
  autosave();
  msg('Grupo girado 90°');
}
$('groupRotateAction').onclick = rotateGroup;
function groupPlan(target, copy = false) {
  if (!group.length) return null;
  let base = group[0],
    dx = (target % W) - (base % W),
    dy = Math.floor(target / W) - Math.floor(base / W),
    occupied = new Set(),
    old = new Set(copy ? [] : group),
    deps = new Set(),
    map = new Map();
  for (let i of group) {
    let m = grid[i];
    if (
      !m ||
      isShip(m.type) ||
      !C[m.type] ||
      (copy && m.type === 'projectsite') ||
      (['tunnel', 'underpipe'].includes(m.type) && !group.includes(m.link))
    )
      return null;
    let j = idx((i % W) + dx, Math.floor(i / W) + dy);
    map.set(i, j);
    for (let q of footprint(j, m.type, m.dir, m.flip)) {
      if (
        !unlocked(q) ||
        occupied.has(q) ||
        (grid[q] && !old.has(anchor(q))) ||
        (m.type === 'pump'
          ? ![1, 2].includes(waterAt(q))
          : m.type === 'well'
            ? waterAt(q) !== 3
            : [1, 2].includes(waterAt(q)))
      )
        return null;
      occupied.add(q);
    }
    if (extract(m)) {
      let ids = availableDeposits(j, m.type, m.dir, m.flip, old, deps);
      if (!ids.length) return null;
      let id = ids.includes(m.depositId) ? m.depositId : ids[0];
      deps.add(id);
      map.extraction ??= new Map();
      map.extraction.set(i, id);
    }
  }
  return map;
}
function installGroupMember(i, m, map) {
  if (['tunnel', 'underpipe'].includes(m.type)) m.link = map.get(m.link);
  if (extract(m)) m.depositId = map.extraction.get(i);
  install(map.get(i), m);
}
function finishGroupChange() {
  tool = 'area';
  preview = -1;
  sel = -1;
  refresh();
  inspect();
  draw();
}
function copyGroup(target) {
  let map = groupPlan(target, true);
  if (!map) return msg('O grupo não cabe neste local', true);
  let counts = {};
  for (let i of group) {
    let k = grid[i].type;
    counts[k] = (counts[k] || 0) + 1;
  }
  let savedInv = { ...inv },
    savedKit = { ...kit };
  for (let [k, n] of Object.entries(counts)) {
    if (!acquire(k, n)) {
      inv = savedInv;
      kit = savedKit;
      refresh();
      return;
    }
  }
  for (let i of group) {
    let m = grid[i],
      n = make(m.type, m.dir, m.flip);
    n.recipe = m.recipe;
    if (m.fluidPorts) n.fluidPorts = [...m.fluidPorts];
    n.export = m.export;
    n.filter = m.filter;
    n.filters = [...(m.filters || ['all', 'all'])];
    n.role = m.role;
    if (['tunnel', 'underpipe'].includes(m.type)) n.link = m.link;
    installGroupMember(i, n, map);
  }
  finishGroupChange();
  msg(group.length + ' estruturas copiadas');
}
function moveGroup(target) {
  let map = groupPlan(target);
  if (!map) return msg('O grupo não cabe neste local', true);
  let ms = group.map((i) => [i, grid[i]]);
  ms.forEach(([i, m]) => detach(i, m));
  ms.forEach(([i, m]) => installGroupMember(i, m, map));
  group = [...map.values()];
  finishGroupChange();
}
function drawGroup(s) {
  if (drag?.mode === 'structure') {
    let m = grid[drag.source],
      j = drag.end;
    if (m) {
      g.fillStyle = valid(m.type, j, m.dir, m.flip, drag.source) ? '#ff555577' : '#63ed8277';
      for (let q of footprint(j, m.type, m.dir, m.flip))
        if (q >= 0) g.fillRect(((q % W) - vx) * s, (Math.floor(q / W) - vy) * s, s, s);
    }
  }
  if (boxStart >= 0 && boxEnd >= 0) {
    let x = Math.min(boxStart % W, boxEnd % W) - vx,
      y = Math.min(Math.floor(boxStart / W), Math.floor(boxEnd / W)) - vy;
    g.fillStyle = '#72c9ff44';
    g.fillRect(
      x * s,
      y * s,
      (Math.abs((boxStart % W) - (boxEnd % W)) + 1) * s,
      (Math.abs(Math.floor(boxStart / W) - Math.floor(boxEnd / W)) + 1) * s
    );
  }
  if ((tool === 'groupmove' || tool === 'groupcopy') && preview >= 0 && group.length) {
    let base = group[0],
      dx = (preview % W) - (base % W),
      dy = Math.floor(preview / W) - Math.floor(base / W);
    g.fillStyle = groupPlan(preview, tool === 'groupcopy') ? '#63ed8277' : '#ff555577';
    for (let i of group) {
      let m = grid[i];
      for (let q of footprint(i, m?.type, m?.dir, m?.flip))
        g.fillRect(((q % W) + dx - vx) * s, (Math.floor(q / W) + dy - vy) * s, s, s);
    }
  }
}
$('regions').onclick = (e) => {
  let b = e.target.closest('[data-region]');
  if (!b) return;
  let j = +b.dataset.region;
  vx = (j % 4) * 32;
  vy = Math.floor(j / 4) * 32;
  clamp();
  draw();
};
$('groupCopyAction').onclick = () => {
  if (group.length) {
    choose('groupcopy');
    msg('Escolha onde copiar o grupo');
  }
};
async function deleteSelectedGroup() {
  const targets = [...new Set(group.map(anchor))].filter(
    (i) => grid[i] && grid[i].type !== 'shop' && grid[i].type !== 'projectsite' && !isShip(grid[i].type)
  );
  if (!targets.length) {
    msg('Nenhuma estrutura removível selecionada', true);
    return;
  }
  if (!(await fabConfirm('Remover ' + targets.length + ' estruturas?'))) return;
  targets.forEach((i) => remove(i));
  group = [];
  sel = preview = moving = -1;
  refresh();
  inspect();
  dockSync();
  draw();
  autosave();
  msg('Grupo removido');
}

