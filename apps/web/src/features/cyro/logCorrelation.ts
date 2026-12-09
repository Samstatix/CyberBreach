export type CorrelationEvent={id:string;minute:number;source:string;entity:string;eventType:string;summary:string;};
export type CorrelationRule={id:string;name:string;description:string;windowMinutes:number;threshold:number;requiredTypes:string[];};
export const correlationEvents:CorrelationEvent[]=[
{id:"LOG-01",minute:1,source:"Identity",entity:"user-demo-01",eventType:"auth.failed",summary:"Synthetic failed sign-in."},
{id:"LOG-02",minute:2,source:"Identity",entity:"user-demo-01",eventType:"auth.failed",summary:"Second synthetic failed sign-in."},
{id:"LOG-03",minute:3,source:"Identity",entity:"user-demo-01",eventType:"auth.failed",summary:"Third synthetic failed sign-in."},
{id:"LOG-04",minute:4,source:"Identity",entity:"user-demo-02",eventType:"auth.failed",summary:"Single failed sign-in from a different test identity."},
{id:"LOG-05",minute:8,source:"Cloud Audit",entity:"service-demo-a",eventType:"role.assigned",summary:"Synthetic role assignment recorded."},
{id:"LOG-06",minute:9,source:"Change Register",entity:"service-demo-a",eventType:"approval.missing",summary:"No matching approval is present in the training fixture."},
{id:"LOG-07",minute:10,source:"Cloud Audit",entity:"service-demo-b",eventType:"role.assigned",summary:"Role assignment associated with a second synthetic service."},
{id:"LOG-08",minute:11,source:"Change Register",entity:"service-demo-b",eventType:"approval.present",summary:"A matching approval is present in the training fixture."},
{id:"LOG-09",minute:15,source:"Data Platform",entity:"export-demo-a",eventType:"export.scope_mismatch",summary:"Manifest differs from the approved synthetic scope."},
{id:"LOG-10",minute:16,source:"Data Registry",entity:"export-demo-a",eventType:"destination.unverified",summary:"Destination owner is unverified in the fixture."},
{id:"LOG-11",minute:18,source:"Data Platform",entity:"export-demo-b",eventType:"export.scope_mismatch",summary:"A second manifest differs from its approved scope."},
{id:"LOG-12",minute:19,source:"Data Registry",entity:"export-demo-b",eventType:"destination.verified",summary:"Destination ownership is verified in the fixture."}
];
export const correlationRules:CorrelationRule[]=[
{id:"auth-cluster",name:"Repeated authentication failures",description:"Group three or more failed sign-ins for the same synthetic identity within five minutes.",windowMinutes:5,threshold:3,requiredTypes:["auth.failed"]},
{id:"role-approval",name:"Role assignment without approval",description:"Correlate a role assignment with a missing approval record for the same service within ten minutes.",windowMinutes:10,threshold:1,requiredTypes:["role.assigned","approval.missing"]},
{id:"export-destination",name:"Export scope and destination concern",description:"Correlate a scope mismatch with an unverified destination for the same export job within ten minutes.",windowMinutes:10,threshold:1,requiredTypes:["export.scope_mismatch","destination.unverified"]}
];
export function correlateEvents(events:CorrelationEvent[],rule:CorrelationRule){
 const groups=new Map<string,CorrelationEvent[]>();
 for(const event of events){const list=groups.get(event.entity)??[];list.push(event);groups.set(event.entity,list);}
 return [...groups.entries()].flatMap(([entity,items])=>{
 const sorted=[...items].sort((a,b)=>a.minute-b.minute);
 const matches:CorrelationEvent[][]=[];
 for(let i=0;i<sorted.length;i++){const window=sorted.filter(e=>e.minute>=sorted[i].minute&&e.minute<=sorted[i].minute+rule.windowMinutes);const types=new Set(window.map(e=>e.eventType));const count=window.filter(e=>e.eventType===rule.requiredTypes[0]).length;if(count>=rule.threshold&&rule.requiredTypes.every(t=>types.has(t))){const signature=window.map(e=>e.id).join("|");if(!matches.some(m=>m.map(x=>x.id).join("|")===signature))matches.push(window);}}
 return matches.map(records=>({entity,records,firstMinute:records[0].minute,lastMinute:records[records.length-1].minute}));
 });
}
