import {expect,it} from 'vitest'
import init from 'sql.js'
import {fixture,missions,readQuery,sameRows} from './investigation'
it('compares unordered rows without dropping duplicates or coercing types',()=>{
  expect(sameRows([[1],[2]],[[2],[1]])).toBe(true)
  expect(sameRows([[1],[1]],[[1]])).toBe(false)
  expect(sameRows([[1]],[['1']])).toBe(false)
})
it('limits results and rejects multiple statements',()=>{
  expect(()=>readQuery('SELECT 1; SELECT 2')).toThrow()
  expect(()=>readQuery('DELETE FROM events')).toThrow()
  expect(readQuery('SELECT 1;')).toContain('LIMIT 51')
})
it('runs all missions on both fixtures and checks permit boundaries',async()=>{
  const SQL=await init()
  for(const offset of [0,1]){
    const db=new SQL.Database()
    try {
      db.run(fixture(offset))
      const results=missions.map(m=>db.exec(readQuery(m[3]))[0].values)
      expect(results.every(rows=>rows.length>0)).toBe(true)
      expect(results[5].map(row=>row[0])).toEqual(offset?[106,110,112,114]:[6,10,12])
    } finally {db.close()}
  }
})
