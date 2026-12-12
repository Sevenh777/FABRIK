"""
Rule: each 32x32 region has exactly one regional expedition ('shiplarge').
It cannot be placed by the player, and loading any save enforces the rule.
The common expedition ('ship') no longer exists; old saves that contain it
must load with those structures removed (no refund).

Usage: python3 tests/test_expedition_rule.py [index_html_path]
"""
import asyncio, json, sys
from playwright.async_api import async_playwright
import run

COUNTS = """
() => { const c = Array(16).fill(0);
  grid.forEach((m, i) => { if (m && m.type === 'shiplarge') { const x = i % W, y = Math.floor(i / W); c[Math.floor(y / 32) * 4 + Math.floor(x / 32)]++; } });
  return c; }
"""

SCENARIO = """
() => {
  const out = {};
  for (const k of Object.keys(I)) inv[k] = (inv[k] || 0) + 500;
  out.countsStart = (%(counts)s)();
  // 1. Player placement of a regional expedition must be refused.
  out.playerPlaceRefused = typeof valid('shiplarge', 5000, 0, false) === 'string';
  // 2. Duplicate injected the way old saves / bugs could produce it (bypasses valid()).
  let dupCell = -1;
  for (let i = 0; i < W * H && dupCell < 0; i++) {
    if (grid[i] || land[i] != null) continue;
    if (footprint(i, 'shiplarge', 0, false).every(q => !grid[q] && land[q] == null && ![1, 2].includes(waterAt(q)))) dupCell = i;
  }
  if (dupCell >= 0) install(dupCell, make('shiplarge', 0));
  out.countsWithDuplicate = (%(counts)s)();
  // 3. Load the state: rule must hold afterwards and the reload must be stable.
  const saved = snapshot();
  load(JSON.parse(saved));
  out.countsAfterLoad = (%(counts)s)();
  const once = snapshot();
  load(JSON.parse(once));
  out.stableOnSecondLoad = snapshot() === once;
  // 4. Legacy save with the removed common expedition and kit entries.
  const legacy = JSON.parse(snapshot());
  const used = new Set(legacy.grid.map(e => e[0]));
  let freeIdx = -1;
  for (let i = 0; i < W * H && freeIdx < 0; i++) if (!used.has(i) && land[i] == null && !waterAt(i)) freeIdx = i;
  legacy.grid.push([freeIdx, {type: 'ship', dir: 0, flip: false, buf: {}, out: {}, stock: {}, item: null, heat: 0, t: 0, recipe: null, export: false, filter: 'all', filters: ['all', 'all'], turn: 0, status: 'Em espera', link: -1, role: null, revenue: 0}]);
  legacy.kit = {...(legacy.kit || {}), ship: 2};
  { const {integrity, ...payload} = legacy; legacy.integrity = saveChecksum(payload); }  // a real legacy save carries a valid checksum
  let legacyError = null;
  try { load(legacy); } catch (e) { legacyError = String(e.message || e); }
  out.legacyLoadError = legacyError;
  out.legacyShipsLeft = grid.filter(m => m && m.type === 'ship').length;
  out.legacyKitShip = kit.ship === undefined ? 'removed' : kit.ship;
  out.countsAfterLegacy = (%(counts)s)();
  return out;
}
""" % {'counts': COUNTS.strip()}

async def main():
    url = sys.argv[1] if len(sys.argv) > 1 else run.GAME
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context()
        await ctx.add_init_script(run.INIT.replace('__SEED__', '1'))
        page = await ctx.new_page()
        await page.goto(url)
        await page.wait_for_function('typeof grid !== "undefined" && typeof tick === "function"', timeout=30000)
        res = await page.evaluate(SCENARIO)
        ok = (res['countsAfterLoad'] == [1]*16 if 'countsAfterLoad' in res else False)
        print(json.dumps(res, ensure_ascii=False))
        print('RULE HOLDS' if ok and res['playerPlaceRefused'] and res['legacyLoadError'] is None and res['legacyShipsLeft']==0 else 'RULE VIOLATED')
        await b.close()
asyncio.run(main())
