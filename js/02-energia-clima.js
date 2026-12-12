Object.assign(N, { solar: 'Painel solar' });
Object.assign(C, { solar: { cuplate: 8, wire: 12, steel: 4 } });
Object.assign(P, { solar: 400 });
const SOLAR_CYCLE_TICKS = 1500,
  SOLAR_DAY_TICKS = 750,
  SOLAR_OUTPUT = 2;
const WEATHER = [
  { name: 'Limpo', icon: '☀', factor: 1 },
  { name: 'Parcialmente nublado', icon: '🌤', factor: 0.8 },
  { name: 'Nublado', icon: '☁', factor: 0.5 },
  { name: 'Chuva', icon: '🌧', factor: 0.25 },
  { name: 'Tempestade', icon: '⛈', factor: 0.1 }
];
const WEATHER_SEQUENCE = [0, 1, 2, 3, 4, 2, 0, 1, 3, 2, 1, 3, 4, 2, 1];
const weatherAt = (t) => WEATHER[WEATHER_SEQUENCE[Math.floor(Math.max(0, t) / 450) % WEATHER_SEQUENCE.length]];
const weatherFactor = () => {
  const t = clock % 450,
    w = weatherAt(clock),
    prev = weatherAt(clock - 450),
    a = Math.min(1, t / 50);
  return Math.round((prev.factor + (w.factor - prev.factor) * a) * 100) / 100;
};
const solarOutput = () => (solarDay() ? SOLAR_OUTPUT * weatherFactor() : 0);
const solarDay = () => clock % SOLAR_CYCLE_TICKS < SOLAR_DAY_TICKS;
const industrialDate = () => {
  const days = Math.floor(clock / SOLAR_CYCLE_TICKS);
  return (
    String((days % 30) + 1).padStart(2, '0') +
    '/' +
    String((Math.floor(days / 30) % 12) + 1).padStart(2, '0') +
    '/' +
    String(Math.floor(days / 360) + 1).padStart(4, '0')
  );
};
const solarPhase = () => {
  const t = clock % SOLAR_CYCLE_TICKS;
  const n = Math.floor((t % SOLAR_DAY_TICKS) * 0.4);
  return (solarDay() ? 'Dia ' : 'Noite ') + Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') + '/5:00';
};
const FLUID = { water: 'Água', hydrogen: 'Hidrogênio', oxygen: 'Oxigênio' },
  FC = { water: '#42b9ee', hydrogen: '#d8efff', oxygen: '#efad63' };
