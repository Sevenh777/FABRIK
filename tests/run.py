"""
Characterization harness for FABRIK (index.html).

Drives the real game code deterministically (seeded Math.random, no
requestAnimationFrame / background timers) through the game's own functions
(valid, install, make, detach, tick, snapshot, load) and records a checksum
of the full save state at fixed checkpoints.

Usage:
  python3 run.py --record   # write baseline.json from the current index.html
  python3 run.py --check    # compare current index.html against baseline.json
"""
import asyncio, json, os, sys, time, pathlib

GAME = os.environ.get('FABRIK_URL', (pathlib.Path(__file__).resolve().parents[1] / 'index.html').as_uri())
HERE = pathlib.Path(__file__).parent
BASELINE = HERE / 'baseline.json'

SEEDS = [1, 2, 3]
TICKS = 2000         # total simulated ticks per seed
EVERY = 200          # checkpoint interval
ACTIONS_PER_TICK = 3

INIT = """
(() => {
  let s = __SEED__ >>> 0;
  Math.random = () => {               // mulberry32, deterministic
    s = (s + 0x6D2B79F5) >>> 0; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.requestAnimationFrame = () => 0;  // no implicit ticks
  window.setInterval = () => 0;            // no background timers (autosave, UI, updater)
})();
"""

DRIVER = """
(cfg) => {
  const fnv = str => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
  const hashState = () => { const s = snapshot(); return { len: s.length, fnv: fnv(s) }; };
  paused = false;
  const skip = new Set(['part', 'projectsite', 'shop', 'underpipe', 'tunnel', 'shiplarge']);  // regional expedition is fixed per region  // paired structures need links
  const types = Object.keys(C).filter(k => !skip.has(k)); types.push('belt', 'generator', 'pole', 'pole');
  for (const k of Object.keys(I)) inv[k] = (inv[k] || 0) + 500;
  const cells = W * H;
  let placed = 0, removed = 0, skipped = 0, errors = [];
  // Feed machines so they actually run (inputs and fuel); without this, electric machines never progress.
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const feed = () => {
    for (let i = 0; i < cells; i++) {
      const m = grid[i];
      if (!m || m.type === 'part' || m.owner !== undefined) continue;
      try {
        if (extract(m)) continue;
        const rec = machineDef(m.type)?.recipes.length ? recipeInputs(m) : {};
        for (const [k, n] of Object.entries(rec)) if (own(I, k) && (m.buf[k] || 0) < n * 4) m.buf[k] = n * 40;
        for (const k of machineFuelKeys(m)) if (own(I, k) && (m.buf[k] || 0) < 5) m.buf[k] = 200;
      } catch (e) { errors.push('feed:' + String(e && e.message || e)); }
    }
  };
  const checkpoints = [];
  for (let t = 1; t <= cfg.ticks; t++) {
    for (let a = 0; a < cfg.actionsPerTick; a++) {
      try {
        const r = Math.random();
        const cell = Math.floor(Math.random() * cells);
        if (r < 0.03 && grid[cell] && grid[cell].type !== 'part') {
          detach(cell, grid[cell]); removed++;
        } else {
          // Try a few random cells/directions until one is valid (deterministic: same PRNG stream).
          const type = types[Math.floor(Math.random() * types.length)];
          let done = false;
          for (let tries = 0; tries < 40 && !done; tries++) {
            const c = tries === 0 ? cell : Math.floor(Math.random() * cells);
            const d = Math.floor(Math.random() * 4);
            if (grid[c] !== null && grid[c] !== undefined) continue;
            if (valid(type, c, d, false)) continue;
            install(c, make(type, d, false)); placed++; done = true;
          }
          if (!done) skipped++;
        }
      } catch (e) { errors.push('action:' + String(e && e.message || e)); }
    }
    if (t % 2 === 0) feed();
    try { tick(); } catch (e) { errors.push('tick@' + t + ':' + String(e && e.message || e)); }
    if (t % cfg.every === 0) checkpoints.push({ tick: t, ...hashState() });
  }
  // Save/load round-trip must reproduce the exact same state.
  let roundTrip = null;
  try { const before = snapshot(); load(JSON.parse(before)); const after = snapshot(); roundTrip = before === after; }
  catch (e) { roundTrip = 'error:' + String(e && e.message || e); }
  return { placed, removed, skipped, errorCount: errors.length, firstErrors: errors.slice(0, 5), checkpoints, roundTrip };
}
"""

async def run_seed(pw, seed):
    browser = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    try:
        ctx = await browser.new_context()           # fresh storage every run
        await ctx.add_init_script(INIT.replace('__SEED__', str(seed)))
        page = await ctx.new_page()
        await page.goto(GAME)
        await page.wait_for_function('typeof grid !== "undefined" && typeof tick === "function"', timeout=30000)
        return await page.evaluate(DRIVER, {'ticks': TICKS, 'every': EVERY, 'actionsPerTick': ACTIONS_PER_TICK})
    finally:
        await browser.close()

async def run_all():
    from playwright.async_api import async_playwright
    out = {}
    async with async_playwright() as pw:
        for seed in SEEDS:
            t0 = time.time()
            out[str(seed)] = await run_seed(pw, seed)
            r = out[str(seed)]
            print(f"seed {seed}: placed={r['placed']} removed={r['removed']} skipped={r['skipped']} "
                  f"errors={r['errorCount']} roundTrip={r['roundTrip']} "
                  f"last={r['checkpoints'][-1]['fnv'] if r['checkpoints'] else None} ({time.time()-t0:.0f}s)", flush=True)
    return out

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else '--check'
    result = asyncio.run(run_all())
    if mode == '--record':
        BASELINE.write_text(json.dumps(result, indent=1, ensure_ascii=False), encoding='utf-8')
        print('baseline written:', BASELINE)
        return 0
    base = json.loads(BASELINE.read_text(encoding='utf-8'))
    ok = True
    for seed in result:
        if result[seed] != base.get(seed):
            ok = False
            print(f'DIVERGENCE seed {seed}')
            for a, b in zip(base[seed]['checkpoints'], result[seed]['checkpoints']):
                if a != b: print('  first differing checkpoint:', a, '->', b); break
    print('MATCH' if ok else 'MISMATCH')
    return 0 if ok else 1

if __name__ == '__main__':
    sys.exit(main())
