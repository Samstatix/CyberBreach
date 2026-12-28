import {weeks,retries} from '../apps/web/src/features/workplace/campaign.ts'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

export async function checkWorkplace(page,root){
  const click=text=>page.getByText(text,{exact:true}).click()
  const upload=(name,buffer)=>({name,mimeType:'application/json',buffer})
  async function getRecord(text){
    const pending=page.waitForEvent('download')
    await click(text)
    return readFile(await (await pending).path())
  }
  await page.goto(root+'operations')
  await page.locator('a[href="/operations/workplace"]').click()
  await click('Start or resume a team')
  await page.getByLabel('Class code').fill('Class1')
  await page.getByLabel('Team code').fill('TeamA')
  await click('Prepare new team')
  await click('Replace workspace')
  await page.getByText('Class1/TeamA',{exact:true}).waitFor()
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  for(const [i,w] of weeks.entries()){
    await page.getByLabel('Analyst alias').fill('Analyst'+i)
    for(const [j,v] of w.answers.entries())await page.getByLabel(w.prompts[j]).fill(v)
    await page.getByLabel(w.decisions[w.correct]).check()
    await page.getByLabel(w.memo).fill('Training handover for review by the next analyst. '+w.skill)
    if(i===0){
      await page.getByLabel(w.prompts[0]).fill('10')
      await click('Submit handover')
      await page.getByText(w.coaching[0],{exact:true}).waitFor()
      await page.getByLabel(w.prompts[0]).fill(w.answers[0])
      await page.getByLabel(retries[i][0]).fill('0')
      await click('Submit handover')
      await page.getByText(retries[i][2],{exact:true}).waitFor()
      await page.getByLabel(retries[i][0]).fill(retries[i][1])
    }
    await click('Submit handover')
    if(i===1){
      const snapshot=await getRecord('Download team record')
      await page.evaluate(()=>localStorage.removeItem('cb.north-quay.v1'))
      await page.reload()
      await click('Start or resume a team')
      const file=page.getByLabel('Resume from team record')
      await file.setInputFiles(upload('bad.json',Buffer.from('null')))
      await page.getByText(/Invalid record/).waitFor()
      await file.setInputFiles(upload('checkpoint.json',snapshot))
      await click('Replace workspace')
    }
  }
  await page.reload()
  await page.getByText('Board briefing delivered').waitFor()
  const record=await getRecord('Download team record')
  assert.equal(JSON.parse(record).entries.length,4)
  await click('Review desk')
  await page.getByLabel('Import team records').setInputFiles([upload('a.json',record),upload('copy.json',record)])
  await page.getByText(/1 added · 1 incomplete/).waitFor()
  await page.getByLabel('Cites a verifiable record').check()
  await page.getByLabel('Reviewer feedback').fill('Please add explicit follow-up owners.')
  await click('Confirm review')
  const results=JSON.parse(await getRecord('Download class reviews'))
  assert.equal(results.length,1)
  assert.equal(results[0].points,42)
  assert.equal(results[0].team,'Class1/TeamA')
}
