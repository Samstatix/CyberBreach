import {checkWorkplace} from "./workplace-smoke.mjs"
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { cases } from '../apps/web/src/features/labs/dnsCases.ts'
import evidence from '../apps/web/src/features/labs/dnsEvidence.json' with {type:'json'}
import {readFile} from 'node:fs/promises'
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
    await page.goto(root+'labs')
    await page.locator('a[href="/labs/dns"]').click()
    await page.waitForSelector('.dns-lab')
    await page.locator('.cb-route-scene').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
    for(const [i,c] of cases.entries()){
      if(i) await page.getByText('Next case →').click()
      const pc=page.waitForEvent('download')
      await page.getByText('Download PCAP').click()
      const download=await pc
      assert.equal(download.suggestedFilename(),c.id+'.pcap')
      assert.equal((await readFile(await download.path())).toString('base64'),evidence[c.id].pcap)
      for(const frame of c.frames) await page.getByLabel('Frame '+frame,{exact:true}).check()
      await page.getByLabel('Filter visible records').fill('no-such-record')
      await page.getByLabel('Evidence value').fill(c.answer)
      await page.getByText(c.choices[c.correct],{exact:true}).click()
      await page.getByText('Check evidence').click()
      await page.getByText('Verified. '+c.reason,{exact:true}).waitFor()
    }
    await page.reload()
    await page.getByText('6/6 cases verified',{exact:false}).waitFor()
    const findings=page.waitForEvent('download')
    await page.getByText('Download verified findings').click()
    const report=await readFile(await (await findings).path(),'utf8')
    assert.ok(cases.every(c=>report.includes(c.reason)))
    await page.goto(root+'academy')
    await page.locator('a[href="/labs/dns"]').waitFor()
    assert.equal(await page.locator('main a a').count(),0)
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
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
    await checkWorkplace(page,root)
    assert.deepEqual(errors,[])
    console.log(width+'px: SQL missions, DNS traces and findings, SOC shifts, workplace and instructor review, reload, report and reset passed')
  }
} finally {
  await browser?.close()
  await server.close()
}
