"""Regression (rule 0.44.9): after a regional expedition is removed from a region, reloading must leave exactly one in that region, never more."""
import asyncio, json, sys
from playwright.async_api import async_playwright
import run
TEST = """
() => {
  const countShips = () => grid.filter(m => m && m.type === 'shiplarge').length;
  const before0 = countShips();
  // Simulate a ship leaving on expedition: detach it from the grid (as the game does).
  const i = grid.findIndex(m => m && m.type === 'shiplarge');
  if (i < 0) return {error: 'no shiplarge in setup', before0};
  detach(i, grid[i]);
  const beforeLoad = countShips();
  load(JSON.parse(snapshot()));
  const afterLoad = countShips();
  const perBlock = Array(16).fill(0);
  grid.forEach((m, j) => { if (m && m.type === 'shiplarge') { const x = j % W, y = Math.floor(j / W); perBlock[Math.floor(y / 32) * 4 + Math.floor(x / 32)]++; } });
  return {before0, beforeLoad, afterLoad, everyRegionHasExactlyOne: perBlock.every(v => v === 1)};
}
"""
async def main():
    url = sys.argv[1] if len(sys.argv) > 1 else run.GAME
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context()
        await ctx.add_init_script(run.INIT.replace('__SEED__', '1'))
        page = await ctx.new_page()
        await page.goto(url)
        await page.wait_for_function('typeof grid !== "undefined" && typeof tick === "function"', timeout=30000)
        print(json.dumps(await page.evaluate(TEST)))
        await b.close()
asyncio.run(main())
