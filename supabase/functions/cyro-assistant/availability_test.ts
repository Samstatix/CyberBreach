import {available,maxModelBytes,readModelResponse} from "./availability.ts";
function check(value:unknown){if(!value)throw Error("Assertion failed")}
Deno.test("requires explicit opt in and a single clean HTTPS origin",()=>{
  check(available("true","https://learn.example.org"));
  for(const flag of [undefined,"false","TRUE","1"])check(!available(flag,"https://learn.example.org"));
  for(const origin of ["","*","http://example.org","https://example.org/extra","https://x@example.org"])
    check(!available("true",origin));
});
Deno.test("model JSON must be bounded and valid even without a declared length",async()=>{
  const raw=JSON.stringify({message:{content:"বাংলা"}});
  const valid=await readModelResponse(new Response(raw+" ".repeat(maxModelBytes-new TextEncoder().encode(raw).length))) as {message:{content:string}};
  check(valid.message.content==="বাংলা");
  let cancelled=false;
  const stream=new ReadableStream<Uint8Array>({
    start(c){c.enqueue(new Uint8Array(maxModelBytes));c.enqueue(new Uint8Array(1))},
    cancel(){cancelled=true}
  });
  for(const response of [new Response(stream),new Response("{}",{headers:{"Content-Length":String(maxModelBytes+1)}}),
    new Response(new Uint8Array([34,255,34])),new Response("{"),new Response(null)]){
    let failed=false;
    try{await readModelResponse(response)}catch{failed=true}
    check(failed);
  }
  check(cancelled);
});
