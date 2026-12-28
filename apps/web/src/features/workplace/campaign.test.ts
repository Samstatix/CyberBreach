import {it,expect} from 'vitest'
import {weeks,retries,makeBook,parseBook,feedback,practicePoints,validId} from './campaign'
const book={...makeBook(),entries:weeks.map((w,i)=>({alias:'unit',values:w.answers,decision:w.correct,memo:'A detailed explanation and a record reference.',attempts:i+1,retry:i?retries[i][1]:undefined}))}
it('revalidates every week on import',()=>{
  expect(parseBook(JSON.stringify(book))).toEqual(book)
  expect(practicePoints(book)).toBe(31)
  for(const entries of [book.entries.slice(1),[...book.entries,book.entries[0]],...[{attempts:2,retry:'incorrect'},{attempts:0},{attempts:1.2},{decision:99},{values:[]},{memo:' '},{alias:'<tag>'}].map(change=>[{...book.entries[0],...change}])]){
    expect(()=>parseBook(JSON.stringify({...book,entries}))).toThrow()
  }
})
it('rejects malformed and oversized files',()=>{
  for(const value of ['null','[]','{',' '.repeat(32001)])expect(()=>parseBook(value)).toThrow()
  expect(validId('team_2')).toBe(true)
  expect(validId('a/b')).toBe(false)
})
for(const [i,w] of weeks.entries())it('selects review material for '+w.skill,()=>{
  expect(feedback(i,['',''],0)).toBe(w.coaching[0])
  expect(feedback(i,[w.answers[0],''],0)).toBe(w.coaching[1])
  expect(feedback(i,w.answers,99)).toBeTruthy()
  expect(feedback(i,w.answers,w.correct)).toBe('')
})
