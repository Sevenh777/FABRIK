// Exportação e importação de partidas do LAB 3D.
// Funções puras: não tocam DOM, localStorage ou cena. A validação espelha as regras de
// readSavedCore (construcao-01.html) e termina pelo mesmo carregador do núcleo.

export const SAVE_FILE_FORMAT = 'fabrik-lab3d-save';
export const SAVE_FILE_VERSION = 1;
export const SAVE_FILE_MAX_BYTES = 20 * 1024 * 1024;
export const SAVE_STATE_SCHEMA = 1;

// Envelope versionado em torno do estado que o autosave já grava.
export function buildSaveFile(state, {labVersion, now = new Date()} = {}) {
  return {
    format: SAVE_FILE_FORMAT,
    formatVersion: SAVE_FILE_VERSION,
    labVersion: String(labVersion ?? ''),
    exportedAt: now.toISOString(),
    state,
  };
}

export function serializeSaveFile(file) {
  return JSON.stringify(file, null, 1);
}

function checkState(s, {trainingTaskCount, createCore}) {
  const vec = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
  if (!s || typeof s !== 'object') return 'Estado ausente.';
  if (s.schema !== SAVE_STATE_SCHEMA) return 'Versão de estado não suportada.';
  if (!s.core || typeof s.core !== 'object') return 'Dados da fábrica ausentes.';
  if (!Number.isInteger(s.trainingStep) || s.trainingStep < 0 || s.trainingStep > trainingTaskCount) return 'Progresso de treinamento inválido.';
  if (typeof s.trainingPan !== 'boolean' || typeof s.trainingZoom !== 'boolean') return 'Preferências de treinamento inválidas.';
  if (!vec(s.camera?.position) || !vec(s.camera?.target)) return 'Câmera inválida.';
  if (s.camera.target[0] < 0 || s.camera.target[0] > s.core.W - 1 || s.camera.target[2] < 0 || s.camera.target[2] > s.core.H - 1) return 'Câmera fora do mapa.';
  if (Math.hypot(...s.camera.position.map((v, i) => v - s.camera.target[i])) < .1) return 'Câmera inválida.';
  try {
    createCore({empty: true, size: 192, state: s.core});
  } catch (e) {
    return 'A fábrica do arquivo não pôde ser carregada.';
  }
  return null;
}

// Retorna {ok: true, file} ou {ok: false, error}. Nunca altera o estado atual.
export function parseSaveFile(text, {trainingTaskCount, createCore}) {
  if (typeof text !== 'string' || text.length === 0) return {ok: false, error: 'Arquivo vazio.'};
  if (text.length > SAVE_FILE_MAX_BYTES) return {ok: false, error: 'Arquivo grande demais para ser um save.'};
  let file;
  try {
    file = JSON.parse(text);
  } catch (e) {
    return {ok: false, error: 'O arquivo não é um save do FABRIK 3D (JSON inválido).'};
  }
  if (!file || file.format !== SAVE_FILE_FORMAT) return {ok: false, error: 'O arquivo não é um save do FABRIK 3D.'};
  if (!Number.isInteger(file.formatVersion) || file.formatVersion < 1) return {ok: false, error: 'Versão do arquivo inválida.'};
  if (file.formatVersion > SAVE_FILE_VERSION) return {ok: false, error: 'Este save foi criado por uma versão mais nova do LAB. Atualize o laboratório antes de importar.'};
  const problem = checkState(file.state, {trainingTaskCount, createCore});
  if (problem) return {ok: false, error: problem};
  return {ok: true, file};
}
