// Deterministic, offline exercises. Answers are deliberately client-visible;
// never use this engine to award competitive points or verified XP.
export const practiceFamilies = [
  {id:"timeline", title:"Forensic timeline"},
  {id:"login", title:"Failed login triage"},
  {id:"permissions", title:"Unix permissions"},
  {id:"subnet", title:"IPv4 network boundary"},
  {id:"dns", title:"DNS response review"},
  {id:"bytes", title:"Hexadecimal arithmetic"},
  {id:"http", title:"HTTP access log review"},
  {id:"capacity", title:"Password policy mathematics"},
  {id:"integrity", title:"Evidence integrity comparison"},
  {id:"retention", title:"Backup retention policy"}
] as const;
export type Family = typeof practiceFamilies[number]["id"];
export const variantsPerFamily = 1000;
export type Exercise = {id:string; title:string; prompt:string; evidence:string; format:string; answer:string; hints:[string,string]; explanation:string};
export function makePractice(family:Family, variant:number):Exercise {
  if (!practiceFamilies.some(f=>f.id===family) || !Number.isInteger(variant) || variant<1 || variant>variantsPerFamily) throw new RangeError("Invalid practice identifier");
  // Integer arithmetic and explicit ranges make every instance reproducible.
  const n=variant-1, a=n%10, b=Math.floor(n/10)%10, c=Math.floor(n/100);
  const id=family+"-"+String(variant).padStart(4,"0");
  const title=practiceFamilies.find(f=>f.id===family)!.title;
  const result=(prompt:string,evidence:string,format:string,answer:string,hints:[string,string],explanation:string):Exercise=>({id,title,prompt,evidence,format,answer,hints,explanation});
  const names=["alpha","bravo","charlie","delta"];
  const target=(a+b+c)%4;
  switch(family) {
    case "timeline": {
      const minutes=names.map((_,i)=> (i===target?40+a: i*10+b));
      const rows=names.map((name,i)=>name+".log,09:"+String(minutes[i]).padStart(2,"0")+",10:"+String((i*13+c)%60).padStart(2,"0"));
      return result("Which file was modified most recently?","file,modified,accessed\n"+rows.join("\n"),"Exact filename",names[target]+".log",["Use the modified column, not accessed.","Compare the minute values."],"The latest modification is at 09:"+String(minutes[target]).padStart(2,"0")+".");
    }
    case "login": {
      const threshold=5+a, counts=names.map((_,i)=>i===target?threshold+b:(i+c)%threshold);
      return result("Which account meets or exceeds the failed-login threshold?","threshold="+threshold+"\n"+names.map((name,i)=>name+","+counts[i]).join("\n"),"Account name",names[target],["The threshold is inclusive.","Compare every account count with the threshold."],names[target]+" has "+counts[target]+" failures, at least "+threshold+".");
    }
    case "permissions": {
      const group=a%8, mode=String(1+b%7)+group+String(c%8);
      const permission=(group&4?"r":"-")+(group&2?"w":"-")+(group&1?"x":"-");
      return result("Decode the group permission bits for this file.","file=asset-"+variant+".txt\nmode="+mode,"Three symbols such as rw-",permission,["The middle digit represents the group.","4=read, 2=write, 1=execute."],"The middle octal digit is "+group+", corresponding to "+permission+".");
    }
    case "subnet": {
      const prefix=25+a%6, block=2**(32-prefix), host=(b*23+c*7+a)%256;
      const addr="192.0."+2+"."+host, network="192.0.2."+Math.floor(host/block)*block;
      return result("Calculate the IPv4 network address for this documentation-only host.","host="+addr+"/"+prefix+"\nasset=training-"+variant,"Dotted IPv4 address",network,["Find the block size using 2^(32-prefix).","Round the last octet down to the nearest block boundary."],"The block size is "+block+"; rounding "+host+" down gives "+network+".");
    }
    case "dns": {
      return result("Which query returned NXDOMAIN?","qname,rcode\n"+names.map((name,i)=>name+"-"+(b*10+c)+"-"+a+".example,"+(i===target?"NXDOMAIN":"NOERROR")).join("\n"),"Full query name",names[target]+"-"+(b*10+c)+"-"+a+".example",["NXDOMAIN means the queried domain does not exist in this response.","Find the only row with NXDOMAIN."],"Only the "+names[target]+" query has NXDOMAIN. This alone does not prove compromise.");
    }
    case "bytes": {
      const x=a*16+b,y=c*16+(a+b)%16;
      const hex=(v:number)=>v.toString(16).padStart(2,"0");
      return result("Compute the sum of these two hexadecimal byte values. Do not wrap at 255.","first=0x"+hex(x)+"\nsecond=0x"+hex(y),"Lowercase hex without 0x",(x+y).toString(16),["Convert each byte to decimal first if needed.","Add the values, then convert the sum to hexadecimal."],x+" + "+y+" = "+(x+y)+" decimal, or 0x"+(x+y).toString(16)+".");
    }
    case "http": {
      return result("Identify the request explicitly denied with a 403 response.","request,status\n"+names.map((name,i)=>"/reports/"+name+"-"+variant+","+(i===target?403:[200,404,302,200][i])).join("\n"),"Exact request path","/reports/"+names[target]+"-"+variant,["403 means forbidden.","404 means not found; do not confuse it with 403."],"The request to /reports/"+names[target]+"-"+variant+" received 403.");
    }
    case "capacity": {
      const alphabet=2+a+b*10, length=1+c;
      return result("Calculate the number of possible strings under this simplified policy. Characters may repeat.","alphabet_size="+alphabet+"\nexact_length="+length,"Integer",String(BigInt(alphabet)**BigInt(length)),["Each character position has the same number of choices.","Raise alphabet size to the exact length."],alphabet+"^"+length+" = "+String(BigInt(alphabet)**BigInt(length))+". This is a search-space exercise, not a password-strength guarantee.");
    }
    case "integrity": {
      // Toy checksums, not purported cryptographic hashes.
      const ref=1000+variant;
      return result("Which acquired item has the same toy checksum as the reference?","reference="+ref+"\n"+names.map((name,i)=>name+","+(i===target?ref:ref+i+1)).join("\n"),"Item name",names[target],["Compare exact numeric equality.","A checksum match by itself does not establish authenticity."],names[target]+" matches "+ref+". Real evidence integrity requires cryptographic hashes and chain of custody.");
    }
    case "retention": {
      const keep=10+a+b*10, age=keep+c+1;
      return result("Under the stated retention rule, how many days beyond the limit is the backup?","keep_days="+keep+"\nbackup_age_days="+age+"\nbackup_id=training-"+variant,"Integer days",String(age-keep),["Subtract the retention limit from the backup age.","The answer is a positive number."],age+" - "+keep+" = "+(age-keep)+" days. Confirm legal holds and policy exceptions before removing real backups.");
    }
  }
}
export function checkPractice(exercise:Exercise, input:string):boolean {
  return input.trim().toLowerCase()===exercise.answer.toLowerCase();
}
