import asyncio, json, re, sys
from playwright.async_api import async_playwright
import run
driver0 = re.sub(r"  // Save/load round-trip.*?catch \(e\) \{ roundTrip = 'error:' \+ String\(e && e\.message \|\| e\); \}\n", "", run.DRIVER, flags=re.S)
driver = driver0.replace(", roundTrip }", " }")
assert "load(" not in driver
PROBE = """
() => {
  const b0 = snapshot();
  let err = null;
  try { load(JSON.parse(b0)); } catch (e) { err = String(e.message||e); }
  const a0 = snapshot();
  let i = 0; while (i < b0.length && b0[i] === a0[i]) i++;
  const B = JSON.parse(b0), A = JSON.parse(a0);
  const toMap = arr => Object.fromEntries(arr.map(([i, v]) => [i, v]));
  const gB = toMap(B.grid), gA = toMap(A.grid);
  const cellDiffs = [];
  for (const i of new Set([...Object.keys(gB), ...Object.keys(gA)])) {
    if (JSON.stringify(gB[i]) !== JSON.stringify(gA[i])) cellDiffs.push({cell: Number(i), before: gB[i] ? (gB[i].type + (gB[i].owner!==undefined?'->'+gB[i].owner:'')) : null, after: gA[i] ? (gA[i].type + (gA[i].owner!==undefined?'->'+gA[i].owner:'')) : null});
  }
  const sortedDiffs = cellDiffs.sort((a,b)=>a.cell-b.cell).slice(0, 15);
  return {cellDiffCount: cellDiffs.length, cellDiffs: sortedDiffs, W, H};
  const diffs = [];
  const walk = (a, b, path) => {
    if (a && typeof a === 'object' && b && typeof b === 'object') {
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], path + '.' + k);
    } else if (JSON.stringify(a) !== JSON.stringify(b)) diffs.push([path, JSON.stringify(a)?.slice(0,80), JSON.stringify(b)?.slice(0,80)]);
  };
  walk(B, A, '');
  return {err, firstDiff: i, len: [b0.length, a0.length], semanticDiffs: diffs.slice(0, 12)};
}
"""
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context()
        await ctx.add_init_script(run.INIT.replace('__SEED__', sys.argv[1] if len(sys.argv)>1 else '3'))
        page = await ctx.new_page()
        await page.goto(run.GAME)
        await page.wait_for_function('typeof grid !== "undefined" && typeof tick === "function"', timeout=30000)
        await page.evaluate(driver, {'ticks': run.TICKS, 'every': run.EVERY, 'actionsPerTick': run.ACTIONS_PER_TICK})
        print(json.dumps(await page.evaluate(PROBE), ensure_ascii=False))
        await b.close()
asyncio.run(main())
