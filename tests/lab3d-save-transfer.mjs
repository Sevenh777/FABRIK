import assert from 'node:assert/strict';
import {createFabrik3DCore as create} from '../laboratorio-3d/fabrik-regiao-043.js';
import {buildSaveFile, serializeSaveFile, parseSaveFile, SAVE_FILE_MAX_BYTES} from '../laboratorio-3d/save-transfer-001.js';

const TRAINING_TASKS = 20;
const opts = {trainingTaskCount: TRAINING_TASKS, createCore: create};

function makeState(core, overrides = {}) {
  return {
    schema: 1,
    savedAt: 1700000000000,
    core: core.exportState(),
    trainingStep: 3,
    trainingPan: true,
    trainingZoom: false,
    camera: {position: [40, 30, 40], target: [20, 0, 20]},
    ...overrides,
  };
}

// 1. Ciclo completo: exporta, serializa, interpreta e restaura; o estado restaurado deve ser idêntico.
{
  const original = create({empty: true, size: 192});
  for (let i = 0; i < 30; i++) original.tick();
  const state = makeState(original);
  const text = serializeSaveFile(buildSaveFile(state, {labVersion: '0.3.30', now: new Date('2026-12-17T12:00:00Z')}));

  const parsed = parseSaveFile(text, opts);
  assert.equal(parsed.ok, true, parsed.error);
  assert.equal(parsed.file.format, 'fabrik-lab3d-save');
  assert.equal(parsed.file.formatVersion, 1);
  assert.equal(parsed.file.labVersion, '0.3.30');
  assert.equal(parsed.file.exportedAt, '2026-12-17T12:00:00.000Z');

  const restored = create({empty: true, size: 192, state: parsed.file.state.core});
  assert.deepEqual(
    JSON.parse(JSON.stringify(restored.exportState())),
    JSON.parse(JSON.stringify(original.exportState())),
    'estado restaurado difere do original',
  );
  assert.deepEqual(parsed.file.state.camera, state.camera);
  assert.equal(parsed.file.state.trainingStep, 3);
  assert.equal(parsed.file.state.trainingPan, true);
  assert.equal(parsed.file.state.trainingZoom, false);
  console.log('round-trip OK: estado restaurado igual ao original');
}

// 2. New deposits use doubled reserves, and legacy saves migrate exactly once.
{
  const fresh = create({empty: true, size: 192});
  assert.ok(fresh.deposits.every(d => d.max === 13500 || d.max === 27000));
  assert.equal(fresh.exportState().depositReserveVersion, 2);

  const legacyState = JSON.parse(JSON.stringify(fresh.exportState()));
  delete legacyState.depositReserveVersion;
  for (const d of legacyState.deposits) {
    d.max /= 2;
    d.n /= 2;
  }
  legacyState.deposits[0].n = Math.floor(legacyState.deposits[0].max / 3);
  const expected = legacyState.deposits.map(d => ({n: d.n * 2, max: d.max * 2}));

  const migrated = create({empty: true, size: 192, state: legacyState});
  assert.deepEqual(migrated.deposits.map(({n, max}) => ({n, max})), expected);
  const reloaded = create({empty: true, size: 192, state: migrated.exportState()});
  assert.deepEqual(reloaded.deposits.map(({n, max}) => ({n, max})), expected);
  console.log('jazidas novas dobradas e saves legados migrados uma única vez');
}

// 3. Legacy 64x64 saves also double their reserves and synthesized oil.
{
  const legacy64 = create({empty: true, size: 64}).exportState();
  delete legacy64.depositReserveVersion;
  assert.equal(legacy64.deposits.at(-1).k, 'oil');
  legacy64.deposits.pop();
  for (const d of legacy64.deposits) {
    d.max /= 2;
    d.n /= 2;
  }
  const expected = legacy64.deposits.map(({k, n, max}) => ({k, n: n * 2, max: max * 2}));

  const restored = create({empty: true, size: 192, state: legacy64});
  assert.deepEqual(
    restored.deposits.slice(0, 7).map(({k, n, max}) => ({k, n, max})),
    [...expected, {k: 'oil', n: 13500, max: 13500}],
  );
  console.log('save legado 64×64 migrado com jazida de petróleo');
}

// 4. Arquivos inválidos são rejeitados sem exceção e sem efeito colateral.
const base = makeState(create({empty: true, size: 192}));
const file = (patch = {}, state = base) => ({format: 'fabrik-lab3d-save', formatVersion: 1, labVersion: '0.3.30', exportedAt: 'x', state, ...patch});
const futureReserveVersion = {...base, core: {...base.core, depositReserveVersion: 3}};
const overflowingLegacy = JSON.parse(JSON.stringify(base));
delete overflowingLegacy.core.depositReserveVersion;
overflowingLegacy.core.deposits[0].max = Number.MAX_SAFE_INTEGER;
const cases = [
  ['vazio', ''],
  ['JSON inválido', '{not json'],
  ['formato de outro app', JSON.stringify({format: 'outro', formatVersion: 1, state: base})],
  ['sem formato', JSON.stringify({state: base})],
  ['versão do arquivo zero', JSON.stringify(file({formatVersion: 0}))],
  ['versão do arquivo mais nova', JSON.stringify(file({formatVersion: 2}))],
  ['versão do arquivo fracionária', JSON.stringify(file({formatVersion: 1.5}))],
  ['schema de estado desconhecido', JSON.stringify(file({}, {...base, schema: 2}))],
  ['sem dados da fábrica', JSON.stringify(file({}, {...base, core: null}))],
  ['progresso de treinamento fora do intervalo', JSON.stringify(file({}, {...base, trainingStep: TRAINING_TASKS + 5}))],
  ['progresso de treinamento não inteiro', JSON.stringify(file({}, {...base, trainingStep: 1.5}))],
  ['preferência de treinamento inválida', JSON.stringify(file({}, {...base, trainingPan: 'sim'}))],
  ['câmera com valor nulo', JSON.stringify(file({}, {...base, camera: {position: [1, null, 1], target: [1, 0, 1]}}))],
  ['alvo da câmera fora do mapa', JSON.stringify(file({}, {...base, camera: {position: [400, 30, 400], target: [500, 0, 500]}}))],
  ['câmera sobre o próprio alvo', JSON.stringify(file({}, {...base, camera: {position: [20, 0, 20], target: [20, 0, 20]}}))],
  ['fábrica corrompida', JSON.stringify(file({}, {...base, core: {...base.core, W: -7}}))],
  ['versão de reserva desconhecida', JSON.stringify(file({}, futureReserveVersion))],
  ['reserva legada acima do limite seguro', JSON.stringify(file({}, overflowingLegacy))],
];
for (const [name, text] of cases) {
  const result = parseSaveFile(text, opts);
  assert.equal(result.ok, false, `deveria rejeitar: ${name}`);
  assert.equal(typeof result.error, 'string', `erro sem mensagem: ${name}`);
  assert.equal(result.file, undefined, `arquivo exposto apesar da rejeição: ${name}`);
}
console.log(`rejeições OK: ${cases.length} casos inválidos`);

// 5. Arquivo acima do limite é recusado antes de ser interpretado.
{
  const huge = 'a'.repeat(SAVE_FILE_MAX_BYTES + 1);
  const result = parseSaveFile(huge, opts);
  assert.equal(result.ok, false);
  assert.match(result.error, /grande demais/);
  console.log('limite de tamanho OK');
}

// 6. Uma versão mais nova do arquivo com campos extras é aceita (compatibilidade adiante).
{
  const extra = JSON.stringify(file({formatVersion: 1, futureField: {a: 1}}));
  assert.equal(parseSaveFile(extra, opts).ok, true);
  console.log('campos desconhecidos em versão suportada OK');
}

console.log('PASS save export/import: round-trip, validação e limites');
