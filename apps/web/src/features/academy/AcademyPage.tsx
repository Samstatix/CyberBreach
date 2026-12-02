import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, BrainCircuit, GraduationCap, Globe, KeyRound, Network, ScanSearch, Shield, ShieldAlert, ShieldCheck, Code2, Monitor, Terminal, FileSearch, Bug, Activity, Swords, Award, Route } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { academyCourses } from "./academyContent";
import { getCompletedLessonIds, loadCompletedLessonIds } from "../../lib/academyProgress";
import { useAuth } from "../auth/AuthProvider";

const courseIcons:Record<string,LucideIcon>={"cybersecurity-fundamentals":Shield,"networking-essentials":Network,"linux-foundations":Terminal,
  "web-security-foundations":Globe,
  "cryptography-foundations":KeyRound,
  "digital-forensics-foundations":ScanSearch,
  "ai-security-foundations":BrainCircuit,"security-assessment-methodology":ShieldCheck,"python-for-security-automation":Code2,
  "reverse-engineering-research":FileSearch,"malware-threat-intelligence":ShieldCheck,"soc-siem-operations":Activity,"professional-bug-bounty":Bug,"purple-team-operations":Swords,"professional-capstone":Award};

export default function AcademyPage(){
 const {user}=useAuth();
 const [completedIds,setCompletedIds]=useState<string[]>(()=>getCompletedLessonIds(user?.id));
 useEffect(()=>{let active=true;void loadCompletedLessonIds(user?.id).then(ids=>{if(active)setCompletedIds(ids);});return()=>{active=false;};},[user?.id]);
 return <section className="section-page">
  <div className="eyebrow">LEARN / CYBER ACADEMY</div><h1>Build understanding, not just vocabulary.</h1>
  <p className="section-description">Start from zero. Every lesson explains the idea in plain language, introduces the correct technical terms, walks through an example and checks whether you understood it.</p>
  <div className="academy-promise"><BookOpen size={21}/><div><strong>How every lesson is taught</strong><p>Why it matters → simple explanation → technical detail → worked example → glossary → knowledge check.</p></div></div>
  <Link className="learning-path-finder-promo" to="/academy/starting-point"><span><Route size={21}/></span><div><small>NEW LEARNER? START HERE</small><strong>Find your personal learning path</strong><p>Tell us what you know, what interests you and how much time you have. Get a free course sequence built around your goals.</p></div><ArrowRight size={19}/></Link>
  <div className="section-heading"><div><span className="eyebrow">AVAILABLE LEARNING PATHS</span><h2>Choose your starting point</h2></div><span className="section-note">{academyCourses.length} COURSES · FREE</span></div>
  <div className="academy-grid">{academyCourses.map(course=>{const Icon=courseIcons[course.id]??GraduationCap;const completeCount=course.lessons.filter(lesson=>completedIds.includes(lesson.id)).length;const progress=Math.round(completeCount/course.lessons.length*100);return <article className="academy-card" key={course.id}><div className="academy-card-head"><span className="area-icon"><Icon size={20}/></span><span className="area-tag">{course.level}</span></div><h3>{course.title}</h3><p>{course.description}</p><div className="topic-list">{course.outcomes.map(outcome=><span key={outcome}>{outcome}</span>)}</div><div className="course-mini-progress"><span>{completeCount}/{course.lessons.length} lessons completed</span><strong>{progress}%</strong><div><i style={{width:`${progress}%`}}/></div></div><Link to={`/academy/courses/${course.id}`}>{progress>0?"CONTINUE LEARNING":"OPEN LEARNING PATH"} <ArrowRight size={14}/></Link></article>;})}</div>
  <div className="section-heading"><div><span className="eyebrow">OPERATING SYSTEM FOUNDATIONS</span><h2>Learn Linux by exploring</h2></div><span className="section-note">INTERACTIVE LAB</span></div>
  <Link className="practice-feature-card" to="/labs/linux-foundations"><span className="practice-feature-icon"><Terminal size={22}/></span><div><strong>Linux Foundations Learning Environment</strong><p>Explore directories, understand file permissions, inspect running processes and investigate fictional system logs. Designed for complete beginners.</p><small>FILESYSTEM · PERMISSIONS · PROCESSES · LOGS</small></div><ArrowRight size={18}/></Link>
  <div className="section-heading"><div><span className="eyebrow">SYSTEM ADMINISTRATION &amp; SECURITY</span><h2>Secure a Linux server</h2></div><span className="section-note">PRACTICAL LAB</span></div>
  <Link className="practice-feature-card" to="/labs/linux-administration"><span className="practice-feature-icon"><Shield size={22}/></span><div><strong>Practical Linux Administration &amp; Security</strong><p>Manage synthetic users, review file permissions, harden services, configure a firewall and complete a server security audit.</p><small>IDENTITY · FILE SECURITY · SERVICES · FIREWALL · AUDIT</small></div><ArrowRight size={18}/></Link>
  <div className="section-heading"><div><span className="eyebrow">LINUX DEFENSIVE SECURITY</span><h2>Investigate privilege risks</h2></div><span className="section-note">DEFENSIVE LAB</span></div>
  <Link className="practice-feature-card" to="/labs/linux-privilege-defense"><span className="practice-feature-icon"><ShieldCheck size={22}/></span><div><strong>Linux Privilege Escalation &amp; Defensive Investigation</strong><p>Review synthetic SUID, sudo, cron, capabilities, PATH and SSH evidence. Prioritise risk and document defensive fixes.</p><small>PRIVILEGE REVIEW · PERSISTENCE INDICATORS · REMEDIATION</small></div><ArrowRight size={18}/></Link>
  <div className="section-heading"><div><span className="eyebrow">INCIDENT RESPONSE &amp; FORENSICS</span><h2>Investigate a Linux security incident</h2></div><span className="section-note">FORENSIC LAB</span></div>
  <Link className="practice-feature-card" to="/labs/linux-incident-response"><span className="practice-feature-icon"><ShieldAlert size={22}/></span><div><strong>Linux Incident Response &amp; Log Forensics</strong><p>Correlate authentication, sudo and system logs, reconstruct an incident timeline and prepare a defensible analyst handover.</p><small>LOG ANALYSIS · TIMELINE · CONTAINMENT · REPORTING</small></div><ArrowRight size={18}/></Link>
  <div className="section-heading"><div><span className="eyebrow">WINDOWS OPERATING SYSTEM FOUNDATIONS</span><h2>Secure a Windows endpoint</h2></div><span className="section-note">INTERACTIVE LAB</span></div>
  <Link className="practice-feature-card" to="/labs/windows-foundations"><span className="practice-feature-icon"><Monitor size={22}/></span><div><strong>Windows Foundations &amp; Endpoint Security</strong><p>Explore local identities, review endpoint security settings, interpret Windows event IDs and complete a defensive hardening assessment.</p><small>WINDOWS IDENTITY · DEFENDER · FIREWALL · EVENT VIEWER</small></div><ArrowRight size={18}/></Link>
  <Link className="practice-feature-card" to="/labs/powershell-defensive"><span className="practice-feature-icon"><Terminal size={22}/></span><div><strong>PowerShell Defensive Workbench</strong><p>Practise safe PowerShell inspection commands for Windows accounts, services, firewall, Defender and event records.</p><small>POWERSHELL BASICS · SYSTEM INVENTORY · DEFENSIVE TRIAGE</small></div><ArrowRight size={18}/></Link>
  <div className="section-heading"><div><span className="eyebrow">FOUNDATIONAL PRACTICE</span><h2>Experiment with networking</h2></div><span className="section-note">INTERACTIVE LAB</span></div>
  <Link className="practice-feature-card" to="/labs/networking-foundations"><span className="practice-feature-icon"><Network size={22}/></span><div><strong>Networking Foundations Laboratory</strong><p>Follow a website request, resolve fictional DNS records, explore ports and inspect HTTP responses. No prior technical experience required.</p><small>DNS · TCP / UDP · IP · HTTP · SAFE SIMULATION</small></div><ArrowRight size={18}/></Link>
  <div className="section-heading"><div><span className="eyebrow">GUIDED PRACTICE</span><h2>Learn by investigating</h2></div><span className="section-note">PRACTICE MODE</span></div>
  <Link className="practice-feature-card" to="/academy/phishing-hunter"><span className="practice-feature-icon"><GraduationCap size={22}/></span><div><strong>Phishing Hunter</strong><p>Inspect five fictional emails. Look at sender details, reply-to addresses, message pressure and suspicious requests. Get explanations after each decision.</p><small>EMAIL SECURITY · GUIDED PRACTICE · NO COMPETITIVE POINTS</small></div><ArrowRight size={18}/></Link>
  <p className="content-disclaimer">{user?"Your signed-in lesson progress is synced to your account.":"Guest lesson progress is stored in this browser only."} Lesson completion is separate from competitive CTF scoring.</p>
 </section>;
}
