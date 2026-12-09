export type UebaSignal={id:string;label:string;baseline:number;observed:number;unit:string;context:string;};
export type UebaEntity={id:string;displayName:string;role:string;signals:UebaSignal[];};
export const uebaEntities:UebaEntity[]=[
{id:"UE-01",displayName:"Demo analyst account",role:"Workforce user",signals:[
{id:"login",label:"Sign-in frequency",baseline:8,observed:10,unit:"events/day",context:"A small increase may reflect schedule or workload changes."},
{id:"data",label:"Data access volume",baseline:100,observed:95,unit:"MB/day",context:"Observed access is close to the illustrative baseline."},
{id:"devices",label:"Distinct managed devices",baseline:2,observed:2,unit:"devices/week",context:"Device count matches the illustrative baseline."}]},
{id:"UE-02",displayName:"Demo service account",role:"Automation identity",signals:[
{id:"login",label:"Sign-in frequency",baseline:20,observed:78,unit:"events/day",context:"A service release or retry loop may explain an increase."},
{id:"data",label:"Data access volume",baseline:250,observed:760,unit:"MB/day",context:"Check scheduled jobs, workload changes and data-owner approval."},
{id:"devices",label:"Distinct managed devices",baseline:1,observed:1,unit:"devices/week",context:"Device count remains within the illustrative baseline."}]},
{id:"UE-03",displayName:"Demo contractor account",role:"External workforce",signals:[
{id:"login",label:"Sign-in frequency",baseline:6,observed:9,unit:"events/day",context:"Review project schedule and expected working pattern."},
{id:"data",label:"Data access volume",baseline:80,observed:184,unit:"MB/day",context:"Confirm the access aligns with the assigned project scope."},
{id:"devices",label:"Distinct managed devices",baseline:1,observed:2,unit:"devices/week",context:"Confirm the second device is approved and managed."}]},
{id:"UE-04",displayName:"Demo administrator account",role:"Privileged workforce user",signals:[
{id:"login",label:"Sign-in frequency",baseline:10,observed:11,unit:"events/day",context:"Sign-in frequency remains close to baseline."},
{id:"data",label:"Data access volume",baseline:150,observed:160,unit:"MB/day",context:"Data access volume remains close to baseline."},
{id:"devices",label:"Distinct managed devices",baseline:1,observed:3,unit:"devices/week",context:"Validate device enrolment and approved administrative workflows."}]}
];
export function assessUeba(entities:UebaEntity[],ratioThreshold:number){
 return entities.map(entity=>{
 const signals=entity.signals.map(signal=>({...signal,ratio:signal.baseline>0?signal.observed/signal.baseline:0,review:signal.baseline>0&&signal.observed/signal.baseline>=ratioThreshold}));
 const flagged=signals.filter(s=>s.review).length;
 return {...entity,signals,flagged,score:Math.round(flagged/signals.length*100),posture:flagged>=2?"Multiple deviations":flagged===1?"Single deviation":"Within selected band"};
 });
}
