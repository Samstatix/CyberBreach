import { ArrowLeft, Database, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import OpenResourceIntegrationHub from "../cyro/OpenResourceIntegrationHub";
import OpenResourceExpansion from "../cyro/OpenResourceExpansion";
export default function OpenEcosystemPage(){
 return <section className="section-page">
  <Link className="back-link" to="/academy"><ArrowLeft size={14}/> BACK TO ACADEMY</Link>
  <div className="eyebrow">CYBER ACADEMY / OPEN ECOSYSTEM</div>
  <div className="python-workshop-hero"><div><span className="course-level">PUBLIC DATA · UPSTREAM PROJECTS · ORIGINAL CHALLENGES</span><h1>Open Cybersecurity Ecosystem</h1><p className="section-description">A combined discovery and challenge workspace: source-attributed open tools, public training platforms, real datasets, detection rules, guided learning tracks and original evidence-based CyberBreach exercises.</p></div><div className="python-hero-icon"><Database size={34}/></div></div>
  <div className="python-safety-note"><ExternalLink size={18}/><div><strong>Use upstream resources; do not confuse access with ownership</strong><p>Every project retains its own licence, attribution, acceptable-use rules, dataset terms and possible costs. CyberBreach adds original companion challenges and evidence workflows; it does not claim ownership of external material or copy paid challenge answers.</p></div></div>
  <OpenResourceIntegrationHub/>
  <div style={{height:18}}/>
  <OpenResourceExpansion/>
 </section>;
}
