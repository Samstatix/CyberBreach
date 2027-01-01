export function available(enabled:string|undefined,origin:string){
  if(enabled!=="true")return false;
  try{
    const url=new URL(origin);
    return url.protocol==="https:" && url.origin===origin;
  }catch{return false}
}

export const maxModelBytes=128*1024;
export async function readModelResponse(response:Response):Promise<unknown>{
  if(!response.body)throw Error("Empty body");
  const reader=response.body.getReader();
  const buffer=new Uint8Array(maxModelBytes);
  let size=0;
  try{
    if(Number(response.headers.get("content-length"))>maxModelBytes)throw Error("Oversize response");
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      if(value.byteLength>maxModelBytes-size)throw Error("Oversize response");
      buffer.set(value,size);
      size+=value.byteLength;
    }
    return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(buffer.subarray(0,size)));
  }catch(err){
    void reader.cancel().catch(()=>{});
    throw err;
  }finally{reader.releaseLock()}
}
