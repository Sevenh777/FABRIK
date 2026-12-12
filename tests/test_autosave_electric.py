import asyncio, json, sys
from playwright.async_api import async_playwright
import run
URL = sys.argv[1] if len(sys.argv) > 1 else run.GAME
REPRO = """
() => {
  for (const k of Object.keys(I)) inv[k] = (inv[k]||0) + 500;
  let i = 0; while (grid[i] !== null && grid[i] !== undefined) i++;
  const m = make('electricassembler', 0, false); install(i, m);
  m.electricOn = true;
  for (let c = 0; c < 5; c++) {
    for (const [k,n] of Object.entries(recipeInputs(m))) m.buf[k] = n*10;
    productionTick([i]);
  }
  const t = m.t;
  let err = null;
  try { snapshot(); validateSave(JSON.parse(snapshot())); } catch (e) { err = String(e.message || e); }
  return {progress_t: t, autosaveValidation: err || 'ok'};
}
"""
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(); page = await ctx.new_page()
        await page.goto(URL)
        await page.wait_for_function('typeof grid !== "undefined" && typeof tick === "function"', timeout=30000)
        print(json.dumps(await page.evaluate(REPRO), ensure_ascii=False))
        await b.close()
asyncio.run(main())
