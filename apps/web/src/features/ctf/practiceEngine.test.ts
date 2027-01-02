import { describe, expect, it } from "vitest";
import { checkPractice, makePractice, practiceFamilies, variantsPerFamily } from "./practiceEngine";
describe("generated offline practice",()=>{
  it("generates 10,000 reproducible, distinct identifiers and valid answers",()=>{
    const ids=new Set<string>();
    for(const family of practiceFamilies) {
      for(let index=1;index<=variantsPerFamily;index++){
        const exercise=makePractice(family.id,index);
        if(ids.has(exercise.id)||!exercise.evidence||!exercise.answer||exercise.hints.some(h=>!h)||!checkPractice(exercise," "+exercise.answer+" ")||checkPractice(exercise,"not-a-valid-answer")) throw new Error("Invalid instance: "+exercise.id);
        ids.add(exercise.id);
      }
    }
    expect(ids.size).toBe(10000);
    expect(makePractice("login",517)).toEqual(makePractice("login",517));
  });
  it("matches independently derived representative answers",()=>{
    expect(makePractice("timeline",1).answer).toBe("alpha.log");
    expect(makePractice("login",1).answer).toBe("alpha");
    expect(makePractice("permissions",8).answer).toBe("rwx");
    expect(makePractice("subnet",1).answer).toBe("192.0.2.0");
    expect(makePractice("dns",1).answer).toBe("alpha-0-0.example");
    expect(makePractice("bytes",2).answer).toBe("11");
    expect(makePractice("http",1).answer).toBe("/reports/alpha-1");
    expect(makePractice("capacity",1000).answer).toBe((101n**10n).toString());
    expect(makePractice("integrity",1).answer).toBe("alpha");
    expect(makePractice("retention",1000).answer).toBe("10");
  });
  it("rejects invalid variant numbers",()=>{
    for(const n of [0,1001,1.5,NaN]) expect(()=>makePractice("dns",n)).toThrow(RangeError);
  });
});
