import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, CheckCircle2, Clock3, ExternalLink, GraduationCap, Search, ShieldCheck, Wrench } from "lucide-react";
import { learningBlueprints, learningBlueprintCategories, securityKnowledgeCategories, securityKnowledgeResources, securityTools } from "./securityResourceCatalog";

type View = "tools" | "pathways" | "knowledge";
const toolCategories = [
  { id:"all",label:"All tools" },
  { id:"network",label:"Network" },
  { id:"application-security",label:"Application security" },
  { id:"detection",label:"Detection & SOC" },
  { id:"forensics",label:"Forensics & reverse engineering" },
  { id:"threat-intelligence",label:"Threat intelligence" },
  { id:"cloud-devsecops",label:"Cloud & DevSecOps" },
  { id:"ai-security",label:"AI & LLM security" },
  { id:"learning",label:"Learning utilities" },
] as const;

export default function PublicResourceCentre() {
  const [view, setView] = useState<View>("tools");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const tools = useMemo(() => securityTools.filter((item) => {
    const term = query.trim().toLowerCase();
    return (category === "all" || item.category === category)
      && (!term || [item.name,item.summary,item.category,...item.learnerTasks].join(" ").toLowerCase().includes(term));
  }), [category,query]);
  const pathways = useMemo(() => learningBlueprints.filter((item) => {
    const term = query.trim().toLowerCase();
    return (category === "all" || item.level.toLowerCase() === category)
      && (!term || [item.title,item.objective,item.deliverable,...item.tools,...item.data].join(" ").toLowerCase().includes(term));
  }), [category,query]);
  const knowledge = useMemo(() => securityKnowledgeResources.filter((item) => {
    const term = query.trim().toLowerCase();
    return (category === "all" || item.category === category)
      && (!term || [item.title,item.publisher,item.summary,item.category,...item.learnerUses].join(" ").toLowerCase().includes(term));
  }), [category,query]);

  function changeView(next: View) {
    setView(next);
    setCategory("all");
    setQuery("");
    setExpanded(null);
  }

  const filters = view === "tools" ? toolCategories : view === "pathways" ? learningBlueprintCategories : securityKnowledgeCategories;

  return (
    <section className="cb-resource-centre" aria-labelledby="cb-resource-title">
      <div className="cb-resource-heading">
        <div><span className="cb-error-code">OPEN-SOURCE TOOLBOX · PRACTICAL LEARNING</span><h2 id="cb-resource-title">Learn with the tools professionals use.</h2><p>Official project links, public knowledge, beginner-to-advanced learning tasks and guided investigation blueprints. CyberBreach does not redistribute third-party software or protected course material.</p></div>
        <Wrench size={26}/>
      </div>
      <div className="cb-resource-tabs" role="tablist" aria-label="Resource centre views">
        <button type="button" role="tab" aria-selected={view==="tools"} className={view==="tools"?"active":""} onClick={()=>changeView("tools")}><Wrench size={15}/> OPEN-SOURCE TOOLS ({securityTools.length})</button>
        <button type="button" role="tab" aria-selected={view==="pathways"} className={view==="pathways"?"active":""} onClick={()=>changeView("pathways")}><BookOpen size={15}/> GUIDED PATHWAYS ({learningBlueprints.length})</button>
        <button type="button" role="tab" aria-selected={view==="knowledge"} className={view==="knowledge"?"active":""} onClick={()=>changeView("knowledge")}><GraduationCap size={15}/> PUBLIC KNOWLEDGE ({securityKnowledgeResources.length})</button>
      </div>
      <label className="cb-resource-search"><Search size={16}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder={view==="tools"?"Search tools, tasks or categories":view==="pathways"?"Search pathways, datasets or skills":"Search standards, guides, frameworks or publishers"}/></label>
      <div className="cb-resource-filters" aria-label="Resource filters">
        {filters.map((item)=><button type="button" key={item.id} className={category===item.id?"active":""} onClick={()=>setCategory(item.id)}>{item.label}</button>)}
      </div>
      {view==="tools" ? <div className="cb-resource-grid">
        {tools.map((item)=><article className="cb-resource-card" key={item.id}>
          <div className="cb-resource-card-meta"><span>{item.category.replace(/-/g," ")}</span><span>{item.level}</span></div>
          <h3>{item.name}</h3><p>{item.summary}</p>
          <strong>Try this</strong><ul>{item.learnerTasks.map((task)=><li key={task}>{task}</li>)}</ul>
          <div className="cb-resource-safety"><ShieldCheck size={15}/><span>{item.safeUse}</span></div>
          <div className="cb-resource-links"><a href={item.officialUrl} target="_blank" rel="noopener noreferrer">OFFICIAL PROJECT <ExternalLink size={13}/></a><a href={item.docsUrl} target="_blank" rel="noopener noreferrer">DOCUMENTATION <ArrowUpRight size={13}/></a></div>
        </article>)}
      </div> : view==="pathways" ? <div className="cb-blueprint-list">
        {pathways.map((item)=><article className="cb-blueprint-card" key={item.id}>
          <button type="button" className="cb-blueprint-toggle" aria-expanded={expanded===item.id} onClick={()=>setExpanded(expanded===item.id?null:item.id)}>
            <span><span className="cb-resource-card-meta"><span>{item.level}</span><span><Clock3 size={12}/> {item.estimatedTime}</span></span><strong>{item.title}</strong><small>{item.objective}</small></span>
            <span className="cb-blueprint-open">{expanded===item.id?"CLOSE":"VIEW PATHWAY"}</span>
          </button>
          {expanded===item.id && <div className="cb-blueprint-detail">
            <div><strong>Tools</strong><p>{item.tools.join(" · ")}</p></div>
            <div><strong>Public / training data</strong><p>{item.data.join(" · ")}</p></div>
            <strong>Learning sequence</strong>
            <ol>{item.steps.map((step)=> <li key={step}>{step}</li>)}</ol>
            <div className="cb-blueprint-output"><CheckCircle2 size={15}/><span><strong>Deliverable:</strong> {item.deliverable}<br/><strong>Assessment:</strong> {item.assessment}</span></div>
          </div>}
        </article>)}
      </div> : <div className="cb-resource-grid cb-knowledge-grid">
        {knowledge.map((item)=><article className="cb-resource-card cb-knowledge-card" key={item.id}>
          <div className="cb-resource-card-meta"><span>{item.category.replace(/-/g," ")}</span><span>{item.publisher}</span></div>
          <h3>{item.title}</h3><p>{item.summary}</p>
          <strong>Use this resource to</strong><ul>{item.learnerUses.map((task)=><li key={task}>{task}</li>)}</ul>
          <div className="cb-resource-safety"><ShieldCheck size={15}/><span>{item.reuseNote}</span></div>
          <div className="cb-knowledge-format"><strong>FORMAT</strong><span>{item.format}</span></div>
          <div className="cb-resource-links"><a href={item.url} target="_blank" rel="noopener noreferrer">OFFICIAL SOURCE <ExternalLink size={13}/></a></div>
        </article>)}
      </div>}
      {((view==="tools" && tools.length===0)||(view==="pathways"&&pathways.length===0)||(view==="knowledge"&&knowledge.length===0))&&<p className="cb-data-empty">No matching resources. Try a different search or filter.</p>}
      <p className="cb-resource-disclaimer">Resources are independently maintained. Check current versions, publication dates, licence and terms before reuse. Use scanning and testing tools only on systems you own or are explicitly authorised to assess. Learning blueprints use public training data and synthetic targets; no real-world target is required.</p>
    </section>
  );
}
