"""
Real saves from an older version must load in the current one.
Usage: python3 tests/test_cross_version_load.py <old_index_html_path>
"""
import asyncio, json, sys
from playwright.async_api import async_playwright
import run

async def main():
    old_url = sys.argv[1]
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        async def open_page(url, seed):
            ctx = await b.new_context()
            await ctx.add_init_script(run.INIT.replace('__SEED__', str(seed)))
            p = await ctx.new_page(); await p.goto(url)
            await p.wait_for_function('typeof grid !== "undefined" && typeof tick === "function"', timeout=30000)
            return p
        old = await open_page(old_url, 3)
        await old.evaluate(run.DRIVER, {'ticks': 800, 'every': 400, 'actionsPerTick': 3})
        saved = await old.evaluate("() => snapshot()")
        new = await open_page(run.GAME, 3)
        r = await new.evaluate("""(s) => { try { load(JSON.parse(s)); const per = Array(16).fill(0);
            grid.forEach((m,j)=>{ if(m&&m.type==='shiplarge'){ const x=j%W,y=Math.floor(j/W); per[Math.floor(y/32)*4+Math.floor(x/32)]++; } });
            return {ok: true, legacyShipsLeft: grid.filter(m=>m&&m.type==='ship').length, kitShipKey: 'ship' in kit, everyRegionExactlyOne: per.every(v=>v===1)}; }
            catch (e) { return {ok:false, error:String(e.message||e)}; } }""", saved)
        print(json.dumps(r, ensure_ascii=False))
        print('CROSS-VERSION OK' if r.get('ok') and r['legacyShipsLeft']==0 and not r['kitShipKey'] and r['everyRegionExactlyOne'] else 'CROSS-VERSION FAILED')
        await b.close()
asyncio.run(main())
