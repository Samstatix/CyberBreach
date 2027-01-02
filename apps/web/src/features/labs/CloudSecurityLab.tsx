import { useState } from "react";
import { Cloud, Database, KeyRound, Network, ShieldCheck } from "lucide-react";
import { assessBucketExposure, assessContainerBaseline, evaluateCloudIam, evaluateSecurityGroup, type CloudAction, type CloudPrincipal, type CloudResource } from "./cloudSecurityLabLogic";

export default function CloudSecurityLab() {
  const [principal, setPrincipal] = useState<CloudPrincipal>("analyst");
  const [action, setAction] = useState<CloudAction>("storage:read");
  const [resource, setResource] = useState<CloudResource>("reports-bucket");
  const [leastPrivilege, setLeastPrivilege] = useState(true);
  const iam = evaluateCloudIam(principal, action, resource, leastPrivilege);
  const [bucket, setBucket] = useState({ blockPublicAcls: true, ignorePublicAcls: true, blockPublicPolicy: true, restrictPublicBuckets: true, publicAcl: false, publicPolicy: false });
  const bucketResult = assessBucketExposure(bucket);
  const [source, setSource] = useState("198.51.100.0/24");
  const [port, setPort] = useState(443);
  const [broadIngress, setBroadIngress] = useState(false);
  const network = evaluateSecurityGroup(source, port, broadIngress);
  const [container, setContainer] = useState({ runsAsRoot: true, usesLatestTag: true, privileged: false, writableRootFs: true, containsSecrets: false });
  const containerResult = assessContainerBaseline(container);
  const toggle = (key: keyof typeof bucket, value: boolean) => setBucket(current => ({ ...current, [key]: value }));
  const toggleContainer = (key: keyof typeof container, value: boolean) => setContainer(current => ({ ...current, [key]: value }));
  return <div className="workbench-module">
    <div className="workbench-module-heading"><span className="eyebrow">CLOUD & CONTAINER SECURITY / CONTROLLED PRACTICE</span><h2>Reduce cloud exposure. Enforce least privilege. Harden workloads.</h2><p>Review fictional cloud IAM, object-storage controls, network ingress and container settings. Every result is calculated locally from fixed training rules.</p></div>
    <div className="workbench-safety-note"><ShieldCheck size={17}/><span>Simulation only: no cloud account, storage bucket, container registry, host or network endpoint is contacted. Never paste real credentials or secrets into training exercises.</span></div>
    <div className="workbench-grid">
      <div className="workbench-control-card"><span className="eyebrow"><KeyRound size={14}/> IAM POLICY SIMULATOR</span>
        <label>Training identity<select value={principal} onChange={e=>setPrincipal(e.target.value as CloudPrincipal)}><option value="analyst">analyst</option><option value="developer">developer</option><option value="platform-admin">platform-admin</option></select></label>
        <label>Requested action<select value={action} onChange={e=>setAction(e.target.value as CloudAction)}><option value="storage:read">Read storage</option><option value="storage:write">Write storage</option><option value="compute:admin">Administer compute</option></select></label>
        <label>Resource<select value={resource} onChange={e=>setResource(e.target.value as CloudResource)}><option value="reports-bucket">reports-bucket</option><option value="app-artifacts">app-artifacts</option><option value="production-account">production-account</option></select></label>
        <label className="web-security-toggle"><input type="checkbox" checked={leastPrivilege} onChange={e=>setLeastPrivilege(e.target.checked)}/> Enforce explicit least-privilege grants</label>
      </div>
      <div className="workbench-result-card"><span className="eyebrow">AUTHORIZATION DECISION</span><strong className={iam.allowed ? "web-status-ok" : "web-status-error"}>{iam.allowed ? "ALLOW" : "DENY"}</strong><p>{iam.reason}</p><p className="workbench-hint">{iam.risk}</p><small>Principle: grant only the actions and resources required for the role.</small></div>
    </div>
    <div className="workbench-grid">
      <div className="workbench-control-card"><span className="eyebrow"><Database size={14}/> OBJECT STORAGE EXPOSURE</span><p className="workbench-hint">Toggle controls on a fictional object-storage bucket. A public ACL or anonymous policy can expose data even when other controls are enabled.</p>
        {(["blockPublicAcls","ignorePublicAcls","blockPublicPolicy","restrictPublicBuckets","publicAcl","publicPolicy"] as const).map(key=><label className="web-security-toggle" key={key}><input type="checkbox" checked={bucket[key]} onChange={e=>toggle(key,e.target.checked)}/>{({blockPublicAcls:"Block public ACLs",ignorePublicAcls:"Ignore public ACLs",blockPublicPolicy:"Block public bucket policies",restrictPublicBuckets:"Restrict public buckets",publicAcl:"Public ACL attached",publicPolicy:"Anonymous public policy"} as const)[key]}</label>)}
      </div>
      <div className="workbench-result-card"><span className="eyebrow">BUCKET REVIEW</span><strong className={bucketResult.exposed ? "web-status-error" : "web-status-ok"}>{bucketResult.exposed ? "EXPOSURE FOUND" : "NO PUBLIC EXPOSURE IN THIS MODEL"}</strong>{bucketResult.findings.length ? bucketResult.findings.map(item=><p key={item}>{item}</p>) : <p>All modeled public-access controls are enabled and no public grant is attached.</p>}<small>Also review encryption, access logging, retention and data classification.</small></div>
    </div>
    <div className="workbench-grid">
      <div className="workbench-control-card"><span className="eyebrow"><Network size={14}/> NETWORK INGRESS POLICY</span>
        <label>Source CIDR<select value={source} onChange={e=>setSource(e.target.value)}><option value="198.51.100.0/24">198.51.100.0/24 · training office</option><option value="203.0.113.0/24">203.0.113.0/24 · training VPN</option><option value="0.0.0.0/0">0.0.0.0/0 · anywhere</option></select></label>
        <label>Destination port<select value={port} onChange={e=>setPort(Number(e.target.value))}><option value={22}>22 · SSH</option><option value={80}>80 · HTTP</option><option value={443}>443 · HTTPS</option><option value={3389}>3389 · RDP</option><option value={5432}>5432 · Database</option></select></label>
        <label className="web-security-toggle"><input type="checkbox" checked={broadIngress} onChange={e=>setBroadIngress(e.target.checked)}/> Use deliberately broad ingress rule</label>
      </div>
      <div className="workbench-result-card"><span className="eyebrow">SECURITY GROUP DECISION</span><strong className={network.allowed && network.broad ? "web-status-error" : network.allowed ? "web-status-ok" : "web-status-error"}>{network.allowed ? "ALLOW" : "DENY"}</strong><p>{network.message}</p><small>Prefer narrow source ranges and only the ports required by the workload.</small></div>
    </div>
    <div className="workbench-grid">
      <div className="workbench-control-card"><span className="eyebrow"><Cloud size={14}/> CONTAINER BASELINE</span><p className="workbench-hint">Review the fictional workload configuration. Toggle off each unsafe setting to build a hardened baseline.</p>
        {(["runsAsRoot","usesLatestTag","privileged","writableRootFs","containsSecrets"] as const).map(key=><label className="web-security-toggle" key={key}><input type="checkbox" checked={container[key]} onChange={e=>toggleContainer(key,e.target.checked)}/>{({runsAsRoot:"Runs as root",usesLatestTag:"Uses mutable latest tag",privileged:"Privileged container",writableRootFs:"Writable root filesystem",containsSecrets:"Secret embedded in image"} as const)[key]}</label>)}
      </div>
      <div className="workbench-result-card"><span className="eyebrow">WORKLOAD HARDENING</span><strong className={containerResult.findings.length ? "web-status-error" : "web-status-ok"}>{containerResult.status} · {containerResult.score}/5</strong>{containerResult.findings.length ? containerResult.findings.map(item=><p key={item}>{item}</p>) : <p>No modeled baseline findings remain.</p>}<p className="workbench-hint">Use a non-root user, pin trusted image digests, drop unnecessary capabilities, use a read-only filesystem and inject secrets at runtime.</p></div>
    </div>
  </div>;
}
