export type TelemetrySource={id:string;name:string;description:string;feeds:string[];};
export const telemetrySources:TelemetrySource[]=[
{id:"identity",name:"Identity provider",description:"Authentication and account lifecycle audit events.",feeds:["Authentication","Account changes"]},
{id:"endpoint",name:"Endpoint detection",description:"Managed endpoint health and security telemetry.",feeds:["Endpoint alerts","Device posture"]},
{id:"cloud",name:"Cloud audit",description:"Control-plane changes and cloud activity records.",feeds:["Role changes","Resource activity"]},
{id:"network",name:"Network monitoring",description:"Network flow metadata and service-level observations.",feeds:["Flow metadata","Gateway events"]},
{id:"application",name:"Application logs",description:"Application access and service error records.",feeds:["Access logs","Application errors"]},
{id:"data",name:"Data platform",description:"Data workflow and export metadata.",feeds:["Job manifests","Export metadata"]}
];
export const architectureStages=["Sources","Collection","Normalisation","Correlation","Detection","Case management"] as const;
export function assessArchitecture(selected:string[]){
 const enabled=telemetrySources.filter(s=>selected.includes(s.id));
 const feedCount=enabled.reduce((n,s)=>n+s.feeds.length,0);
 const coverage=Math.round(enabled.length/telemetrySources.length*100);
 const gaps=telemetrySources.filter(s=>!selected.includes(s.id)).map(s=>s.name);
 const maturity=selected.length>=5?"Broad source coverage":selected.length>=3?"Partial source coverage":"Foundational coverage";
 return {enabled,feedCount,coverage,gaps,maturity};
}
