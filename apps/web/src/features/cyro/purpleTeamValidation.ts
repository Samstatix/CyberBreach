import{detectionRules,evaluateDetectionRule,type DetectionRule}from"./detectionEngineering";
export type PurpleTeamCase={id:string;title:string;purpose:string;safeMethod:string;ruleId:string;windowId:string;};
export const purpleTeamCases:PurpleTeamCase[]=[
{id:"PT-A1",title:"Routine sign-in noise",purpose:"Confirm normal sign-in variation does not create an unnecessary alert.",safeMethod:"Review the labelled synthetic identity event window.",ruleId:"auth-burst",windowId:"A1"},
{id:"PT-A2",title:"Synthetic authentication burst",purpose:"Confirm the rule detects a controlled high-volume failure fixture.",safeMethod:"Replay the static labelled training window; no account is accessed.",ruleId:"auth-burst",windowId:"A3"},
{id:"PT-P1",title:"Approved role change",purpose:"Check whether a documented change is distinguishable from an unexplained assignment.",safeMethod:"Compare the synthetic audit event with the approved-change fixture.",ruleId:"privilege-change",windowId:"P1"},
{id:"PT-P2",title:"Unapproved role assignment",purpose:"Confirm an unapproved change fixture is surfaced for review.",safeMethod:"Inspect the pre-labelled training record and its missing approval context.",ruleId:"privilege-change",windowId:"P2"},
{id:"PT-D1",title:"Month-end export increase",purpose:"Check whether a known business-cycle increase is treated as a contextual false positive.",safeMethod:"Compare the static volume window with the approved month-end context.",ruleId:"export-volume",windowId:"D2"},
{id:"PT-D2",title:"Export scope mismatch",purpose:"Confirm an out-of-band export fixture is surfaced for data-owner review.",safeMethod:"Review the synthetic manifest and expected-volume window only.",ruleId:"export-volume",windowId:"D3"}
];
export function evaluatePurpleTeamCase(testCase:PurpleTeamCase,threshold?:number){
 const rule=detectionRules.find(r=>r.id===testCase.ruleId);
 if(!rule)return undefined;
 const window=rule.windows.find(w=>w.id===testCase.windowId);
 if(!window)return undefined;
 const effectiveThreshold=threshold??rule.threshold;
 const alert=window.count>=effectiveThreshold;
 return {alert,expectedSignal:window.expectedSignal,correct:alert===window.expectedSignal,window,rule};
}
export function summarisePurpleTeamValidation(cases:PurpleTeamCase[],thresholds:Record<string,number>={}){
 const results=cases.map(c=>evaluatePurpleTeamCase(c,thresholds[c.ruleId])).filter(Boolean) as NonNullable<ReturnType<typeof evaluatePurpleTeamCase>>[];
 const detected=results.filter(r=>r.alert&&r.expectedSignal).length;
 const expected=results.filter(r=>r.expectedSignal).length;
 const falsePositives=results.filter(r=>r.alert&&!r.expectedSignal).length;
 const missed=results.filter(r=>!r.alert&&r.expectedSignal).length;
 return {total:results.length,correct:results.filter(r=>r.correct).length,detected,expected,falsePositives,missed,coverage:expected?detected/expected:0};
}
