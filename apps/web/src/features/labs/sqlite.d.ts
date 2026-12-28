declare module 'sql.js' {
  type Result = {columns:string[],values:(string|number|null)[][]}
  export default function init(options?:{locateFile:(name:string)=>string}):Promise<{
    Database:new()=>{run:(sql:string)=>void,exec:(sql:string)=>Result[],export:()=>Uint8Array<ArrayBuffer>,close:()=>void}
  }>
}
declare module 'sql.js/dist/sql-wasm.wasm?url' {
  const url:string
  export default url
}
