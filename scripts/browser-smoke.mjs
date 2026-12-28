import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { missions } from '../apps/web/src/features/labs/investigation.ts'

// Only serve the local production build. Never submit practice answers to live accounts.
const server = await preview({root:'apps/web',preview:{host:'127.0.0.1',port:4199}})
const root = server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',route=>{
    const url = new URL(route.request().url())
    return url.origin===new URL(root).origin ? route.continue() : route.abort()
  })
  page.setDefaultTimeout(12000)
  for(const width of [1366,375]){
    await page.setViewportSize({width,height:810})
    await page.goto(root+'labs')
    await page.evaluate(()=>localStorage.clear())
    if(width===375){
      await page.getByLabel('Toggle navigation').click()
      await page.getByLabel('Close navigation').click()
    }
    await page.locator('a[href="/labs/sql"]').click()
    await page.waitForSelector('#query')
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
    await page.getByText('Work offline with SQLite').click()
    const downloading=page.waitForEvent('download')
    await page.getByText('Download SQLite database').click()
    const file=await downloading
    assert.equal(file.suggestedFilename(),'export-trail.sqlite')
    const db=new DatabaseSync(await file.path(),{readOnly:true})
    try {
      assert.equal(db.prepare('SELECT count(*) AS n FROM events').get().n,12)
      assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
    } finally {db.close()}
    const output=page.locator('.sql-lab [aria-live]')
    await page.fill('#query','SELECT 1; SELECT 2')
    await page.click('.sql-run')
    await output.filter({hasText:/Enter one SELECT/}).waitFor()
    for(const [i,mission] of missions.entries()){
      if(i) await page.getByText('Next mission →').click()
      await page.fill('#query',mission[3])
      await page.click('.sql-run')
      await page.getByText('Verified on two datasets.').waitFor()
    }
    await page.reload()
    await page.getByText('8/8 verified',{exact:false}).waitFor()
    await page.goto(root+'last-share.html')
    for(const [i,index] of [4,2,3,4,2].entries())
      await page.locator('#questions select').nth(i).selectOption({index})
    await page.click('#report button:first-of-type')
    await page.selectOption('#action','scope')
    for(const index of [1,2,0,2,1])
      await page.locator('#tickets article:last-child button').nth(index).click()
    await page.reload()
    assert.match(await page.innerText('#progress'),/6\/6/)
    assert.match(decodeURIComponent(await page.getAttribute('#download','href')),/four minutes/)
    await page.click('[type=reset]')
    assert.match(await page.innerText('#progress'),/0\/6/)
    assert.deepEqual(errors,[])
    console.log(width+'px: SQL missions, SOC shifts, reload, report and reset passed')
  }
} finally {
  await browser?.close()
  await server.close()
}
