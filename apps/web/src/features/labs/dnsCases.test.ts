import {expect,it} from 'vitest'
import {cases,assess} from './dnsCases'
import data from './dnsEvidence.json'

it('assigns one task to every distinct trace',()=>{
  expect(cases.map(c=>c.id).sort()).toEqual(Object.keys(data).sort())
  expect(new Set(Object.values(data).map(c=>c.pcap)).size).toBe(6)
})
for(const c of cases) it('requires both evidence and conclusion for '+c.id,()=>{
  const {rows}=data[c.id]
  expect(c.frames.every(n=>n>0&&n<=rows.length)).toBe(true)
  expect(assess(c,[...c.frames].reverse(),c.answer,c.correct)).toBe('')
  expect(assess(c,[c.frames[0],c.frames[0]],c.answer,c.correct)).toBeTruthy()
  expect(assess(c,c.frames,'unrelated',c.correct)).toBeTruthy()
  expect(assess(c,c.frames,c.answer,(c.correct+1)%3)).toBeTruthy()
})
it('preserves the latency and TTL calculations',()=>{
  const {delay,ttl}=data
  expect(Number(delay.rows[3][0])-Number(delay.rows[2][0])).toBe(850)
  expect((Number(ttl.rows[7][0])-Number(ttl.rows[1][0]))/1000-Number(ttl.rows[1][7])).toBe(5)
})
