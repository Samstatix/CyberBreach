import init from 'sql.js'
import url from 'sql.js/dist/sql-wasm.wasm?url'
import { fixture, missions, readQuery, sameRows } from './investigation'

self.onmessage=async ({data:{input,index,exportDatabase}})=>{
  try {
    const query=exportDatabase ? "" : readQuery(input)
    const SQL=await init({locateFile:()=>url})
    if(exportDatabase){
      const db=new SQL.Database()
      try {
        db.run(fixture())
        self.postMessage({database:db.export(),message:'Database prepared. Open export-trail.sqlite with a SQLite client.'})
      } finally { db.close() }
      return
    }
    function check(offset:number) {
      const db=new SQL.Database()
      try {
        db.run(fixture(offset)+'PRAGMA query_only=ON; PRAGMA hard_heap_limit=33554432;')
        const expected=db.exec(missions[index][3])[0]
        const result=db.exec(query)[0] ?? {columns:[],values:[]}
        if(result.columns.length>16) throw Error('Select at most 16 columns.')
        return {result,pass:sameRows(result.values,expected.values)}
      } finally { db.close() }
    }
    const {result,pass}=check(0)
    const correct=pass && check(1).pass
    self.postMessage({
      columns:result.columns.map(c=>c.slice(0,80)),
      rows:result.values.slice(0,50).map(row=>row.map(v=>String(v).slice(0,150))),
      correct, message:correct?'Verified on two datasets.':pass?'Check the second dataset. Use conditions that work when IDs and amounts change.':
        result.values.length>50?'First 50 rows shown. Narrow the result.':'Check the requested columns, filters and duplicate rows.'
    })
  } catch(e) { self.postMessage({message:e instanceof Error?e.message.slice(0,200):'Unable to run query.'}) }
}
