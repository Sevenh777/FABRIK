import asyncio, sys
from playwright.async_api import async_playwright
import run
async def main():
    seeds = range(int(sys.argv[1]), int(sys.argv[2])+1)
    fails = []
    async with async_playwright() as pw:
        for s in seeds:
            r = await run.run_seed(pw, s)
            if r['roundTrip'] is not True: fails.append((s, r['roundTrip']))
            print(f"seed {s}: roundTrip={r['roundTrip']} errors={r['errorCount']}", flush=True)
    print('FAILURES:', fails if fails else 'none')
asyncio.run(main())
