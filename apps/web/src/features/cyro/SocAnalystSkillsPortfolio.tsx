import{useEffect,useState}from"react";
import{BriefcaseBusiness,GraduationCap}from"lucide-react";
import{skillStageLabels,skillStages,socSkills,type SkillStage}from"./socSkillsPortfolio";
export default function SocAnalystSkillsPortfolio(){
 const[stages,setStages]=useState<Record<string,SkillStage>>({});
 const[reflections,setReflections]=useState<Record<string,string>>({});
 const[open,setOpen]=useState("triage");
 useEffect(()=>{setStages({});setReflections({});setOpen("triage");},[]);
 const reviewed=socSkills.filter(s=>stages[s.id]).length;
 return <section className="soc-skills-portfolio" aria-labelledby="soc-skills-title">
 <div className="soc-skills-heading"><div><span className="eyebrow"><BriefcaseBusiness size={13}/> 23 / SOC ANALYST SKILLS PORTFOLIO</span><h3 id="soc-skills-title">Make your learning evidence visible.</h3></div><span className="adaptive-account-state">{reviewed}/{socSkills.length} REFLECTED</span></div>
 <p>Build a private practice portfolio by reflecting on the skills demonstrated across the Guardian exercises. These are self-assessments, not certifications, grades or proof of workplace experience.</p>
 <div className="soc-skills-list">{socSkills.map(skill=><article key={skill.id}><button type="button" className="soc-skills-toggle" aria-expanded={open===skill.id} onClick={()=>setOpen(open===skill.id?"":skill.id)}><span><small>{skill.domain.toUpperCase()}</small><strong>{skill.name}</strong></span><span>{stages[skill.id]?skillStageLabels[stages[skill.id]]:"NOT REVIEWED"}</span></button>{open===skill.id&&<div className="soc-skills-detail"><p>{skill.description}</p><div><b>PRACTICE EVIDENCE</b><p>{skill.practiceEvidence}</p></div><div><b>REFLECTION PROMPT</b><p>{skill.reflectionPrompt}</p></div><label>SELF-ASSESSMENT<select value={stages[skill.id]??""} onChange={e=>setStages(old=>({...old,[skill.id]:e.target.value as SkillStage}))}><option value="">Choose a learning stage</option>{skillStages.map(s=><option key={s} value={s}>{skillStageLabels[s]}</option>)}</select></label><label>PRIVATE REFLECTION<textarea rows={2} maxLength={220} value={reflections[skill.id]??""} onChange={e=>setReflections(old=>({...old,[skill.id]:e.target.value}))} placeholder="What can you explain or practise next?"/></label></div>}</article>)}</div>
 <div className="soc-skills-note"><GraduationCap size={13}/><p>Use this portfolio to prepare examples for a CV or interview, but describe only work you genuinely completed. Self-assessments and reflections stay in this page session and are not saved, exported, scored or shared.</p></div>
 </section>;
}
