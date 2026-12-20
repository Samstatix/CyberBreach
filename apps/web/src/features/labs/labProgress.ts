type Progress={responses:Record<string,string>;checked:Record<string,boolean>};
export function sanitizeLabProgress(raw:unknown, labId:string, taskIds:string[]):Progress{
  const value=raw && typeof raw==="object"?raw as Record<string,unknown>:{};
  const object=(item:unknown):Record<string,unknown>=>item&&typeof item==="object"&&!Array.isArray(item)?item as Record<string,unknown>:{};
  const notes=object(value.responses),checks=object(value.checked);
  const result:Progress={responses:{},checked:{}};
  for(const task of taskIds){
    const key=labId+":"+task;
    if(Object.hasOwn(notes,key)&&typeof notes[key]==="string")result.responses[key]=(notes[key] as string).slice(0,8000);
    if(Object.hasOwn(checks,key)&&typeof checks[key]==="boolean")result.checked[key]=checks[key] as boolean;
  }
  return result;
}
