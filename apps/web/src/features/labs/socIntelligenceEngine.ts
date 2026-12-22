import { correlateAlerts, type CorrelationAlert, type CorrelationResult, type AlertCluster } from "./alertCorrelationEngine";

export type IntelligenceNode = {
  id: string;
  kind: "alert" | "actor" | "asset" | "source";
  label: string;
  alertIds: string[];
};
export type IntelligenceEdge = {
  id: string;
  from: string;
  to: string;
  relation: "same_actor" | "same_asset" | "same_asset_and_actor" | "observed_by" | "involves";
  explanation: string;
  intervalMinutes?: number;
};
export type IntelligenceGraph = {
  nodes: IntelligenceNode[];
  edges: IntelligenceEdge[];
  cluster: AlertCluster;
  caveats: string[];
};
export type EvidenceRequest = {
  id: string;
  source: string;
  question: string;
  purpose: string;
};
export type InvestigationBundle = {
  schemaVersion: 1;
  practiceOnly: true;
  caseId: string;
  title: string;
  createdAt: string;
  clusterId: string;
  alertIds: string[];
  graph: IntelligenceGraph;
  analystAssessment: string;
  alternativeExplanations: string;
  evidenceRequests: EvidenceRequest[];
  conclusion: "inconclusive" | "needs_review" | "hypothesis_supported";
  disclaimer: string;
};

const validIso=(value:string)=>/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)&&Number.isFinite(Date.parse(value));
export function buildIntelligenceGraph(alerts:CorrelationAlert[],clusterId:string,windowMinutes=30):IntelligenceGraph {
  const result:CorrelationResult=correlateAlerts(alerts,windowMinutes);
  const cluster=result.clusters.find(item=>item.id===clusterId);
  if(!cluster) throw new Error("Select a valid correlated alert cluster.");
  const selected=alerts.filter(alert=>cluster.alertIds.includes(alert.id));
  const nodes=new Map<string,IntelligenceNode>();
  const edges:IntelligenceEdge[]=[];
  const addNode=(node:IntelligenceNode)=>{const current=nodes.get(node.id);if(current){current.alertIds=[...new Set([...current.alertIds,...node.alertIds])];}else nodes.set(node.id,node);};
  for(const alert of selected){
    const alertNode="alert:"+alert.id;
    addNode({id:alertNode,kind:"alert",label:alert.title,alertIds:[alert.id]});
    const assetNode="asset:"+alert.assetId;
    addNode({id:assetNode,kind:"asset",label:alert.assetId,alertIds:[alert.id]});
    edges.push({id:alertNode+"->"+assetNode,from:alertNode,to:assetNode,relation:"involves",explanation:"Alert metadata identifies this asset."});
    const sourceNode="source:"+alert.source;
    addNode({id:sourceNode,kind:"source",label:alert.source,alertIds:[alert.id]});
    edges.push({id:alertNode+"->"+sourceNode,from:alertNode,to:sourceNode,relation:"observed_by",explanation:"Alert metadata identifies this telemetry source."});
    if(alert.actorId){
      const actorNode="actor:"+alert.actorId;
      addNode({id:actorNode,kind:"actor",label:alert.actorId,alertIds:[alert.id]});
      edges.push({id:alertNode+"->"+actorNode,from:alertNode,to:actorNode,relation:"involves",explanation:"Alert metadata identifies this actor."});
    }
  }
  for(const link of cluster.links) edges.push({
    id:"correlation:"+link.leftAlertId+":"+link.rightAlertId,
    from:"alert:"+link.leftAlertId,to:"alert:"+link.rightAlertId,
    relation:link.relation,explanation:link.explanation,intervalMinutes:link.intervalMinutes
  });
  return {
    nodes:[...nodes.values()].sort((a,b)=>a.kind.localeCompare(b.kind)||a.label.localeCompare(b.label)),
    edges,
    cluster,
    caveats:[
      "Graph edges are derived only from supplied alert metadata and the selected time window.",
      "Shared actor or asset relationships do not prove common cause, compromise or malicious intent.",
      "A connected component may include transitive relationships; inspect each pairwise edge.",
      "Actor identifiers and asset labels have not been independently authenticated."
    ]
  };
}
export function createInvestigationBundle(input:{
  caseId:string;title:string;createdAt:string;alerts:CorrelationAlert[];clusterId:string;windowMinutes:number;
  analystAssessment:string;alternativeExplanations:string;evidenceRequests:EvidenceRequest[];
  conclusion:InvestigationBundle["conclusion"];
}):InvestigationBundle {
  if(!input.caseId.trim()||!input.title.trim())throw new Error("Case ID and title are required.");
  if(!validIso(input.createdAt))throw new Error("Creation time must be a UTC ISO timestamp.");
  if(input.analystAssessment.trim().length<20)throw new Error("Record an analyst assessment of at least 20 characters.");
  if(input.alternativeExplanations.trim().length<10)throw new Error("Record at least one alternative explanation.");
  if(!Array.isArray(input.evidenceRequests)||input.evidenceRequests.length===0)throw new Error("Add at least one evidence request.");
  const ids=new Set<string>();
  for(const request of input.evidenceRequests){
    if(!request.id.trim()||!request.source.trim()||!request.question.trim()||!request.purpose.trim()||ids.has(request.id))throw new Error("Evidence requests must have unique IDs and complete details.");
    ids.add(request.id);
  }
  const graph=buildIntelligenceGraph(input.alerts,input.clusterId,input.windowMinutes);
  return {
    schemaVersion:1,practiceOnly:true,caseId:input.caseId.trim(),title:input.title.trim(),createdAt:input.createdAt,
    clusterId:input.clusterId,alertIds:graph.cluster.alertIds,graph,
    analystAssessment:input.analystAssessment.trim(),alternativeExplanations:input.alternativeExplanations.trim(),
    evidenceRequests:input.evidenceRequests,conclusion:input.conclusion,
    disclaimer:"Training-only output based on synthetic alert metadata. It is not a confirmed incident finding or a production response instruction."
  };
}
