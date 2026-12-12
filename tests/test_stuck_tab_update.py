"""
Regression: a tab still running an older version with an in-memory state that
its own validator rejects must still be able to export, and the exported state
must load in the new version.

The update button validates the *running* code's state (validateSave) before
reloading, so a state the old validator rejects blocks the update.

Usage:
  python3 tests/test_stuck_tab_update.py <old_index_html_path>
  (e.g. git show 40beb4d:index.html > /tmp/old.html)
"""
import asyncio, json, sys, pathlib
from playwright.async_api import async_playwright
import run

SETUP = """
() => {
  for (const k of Object.keys(I)) inv[k] = (inv[k] || 0) + 500;
  let i = 0; while (grid[i] !== null && grid[i] !== undefined) i++;
  const m = make('electricassembler', 0, false); install(i, m);
  m.electricOn = true;
  for (let c = 0; c < 5; c++) {
    for (const [k, n] of Object.entries(recipeInputs(m))) m.buf[k] = n * 10;
    productionTick([i]);
  }
  // Floating-point drift seen in 0.44.5: a tiny negative progress value after completing a cycle.
  m.t = -2.6645352591003757e-15;
  return i;
}
"""

UPDATE_CHECK = "() => { try { validateSave(JSON.parse(snapshot())); return 'ok'; } catch (e) { return String(e.message || e); } }"

async def main():
    old_url = sys.argv[1]
    new_url = run.GAME
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])

        # 1. Old running tab: state is in memory with the drifted progress value.
        old_ctx = await b.new_context()
        old = await old_ctx.new_page()
        await old.goto(old_url)
        await old.wait_for_function('typeof grid !== "undefined" && typeof tick === "function"', timeout=30000)
        await old.evaluate(SETUP)
        old_result = await old.evaluate(UPDATE_CHECK)
        exported = await old.evaluate("() => snapshot()")   # export does not validate

        # 2. New version loads the exported state.
        new_ctx = await b.new_context()
        new = await new_ctx.new_page()
        await new.goto(new_url)
        await new.wait_for_function('typeof grid !== "undefined" && typeof tick === "function"', timeout=30000)
        new_check = await new.evaluate("(s) => { try { validateSave(JSON.parse(s)); return 'ok'; } catch (e) { return String(e.message||e); } }", exported)
        new_load = await new.evaluate("(s) => { try { load(JSON.parse(s)); return snapshot() === s ? 'ok-identical' : 'ok-different'; } catch (e) { return String(e.message||e); } }", exported)

        print(json.dumps({'old_update_validation': old_result, 'new_validates_export': new_check, 'new_loads_export': new_load}, ensure_ascii=False))
        await b.close()

asyncio.run(main())
