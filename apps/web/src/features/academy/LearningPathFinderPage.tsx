import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, Flag, FlaskConical, GraduationCap, LockKeyhole, Route, ShieldCheck, Target, Timer } from "lucide-react";
import { Link } from "react-router-dom";
import { buildLearningPlan, learningGoals, type LearningExperience, type LearningGoal, type WeeklyTime } from "./learningPaths";
import { useAuth } from "../auth/AuthProvider";
import { usePlayerProgress } from "../progression/progressionService";
import { getChallengesForCategory } from "../ctf/challengeCatalog";

type Step=1|2|3|4;
const experienceOptions:Array<{id:LearningExperience;title:string;description:string}>=[
 {id:"new",title:"I'm completely new",description:"I have little or no cybersecurity or IT experience."},
 {id:"some",title:"I know a few basics",description:"I understand some IT concepts and have tried a few tools."},
 {id:"experienced",title:"I already have experience",description:"I have studied or worked with technology and want to specialize."},
];
const timeOptions:Array<{id:WeeklyTime;title:string;description:string}>=[
 {id:"2",title:"About 2 hours",description:"A relaxed pace"},
 {id:"4",title:"About 4 hours",description:"A steady weekly routine"},
 {id:"7",title:"7+ hours",description:"A focused learning schedule"},
];

export default function LearningPathFinderPage(){
 const {user}=useAuth();
 const {progress,loading:progressLoading}=usePlayerProgress(user?.id);
 const [step,setStep]=useState<Step>(1);
 const [experience,setExperience]=useState<LearningExperience>("new");
 const [goal,setGoal]=useState<LearningGoal>("defense");
 const [weeklyTime,setWeeklyTime]=useState<WeeklyTime>("4");
 const plan=useMemo(()=>buildLearningPlan(goal,experience,weeklyTime),[goal,experience,weeklyTime]);
 const selectedGoal=learningGoals.find(item=>item.id===goal)!;
 const completedCourseLessons=plan.courses.reduce((sum,course)=>sum+course.lessons.filter(lesson=>progress.completedLessonIds.includes(lesson.id)).length,0);
 const courseSequenceComplete=completedCourseLessons===plan.totalLessons;
 const practiceComplete=progress.completedInteractiveMissionIds.includes(plan.practiceRoom.id);
 const challengeUnlocked=!progressLoading&&courseSequenceComplete&&practiceComplete;
 const canContinue=step===1?Boolean(experience):step===2?Boolean(goal):step===3?Boolean(weeklyTime):true;
 return <section className="section-page path-finder-page">
  <Link className="back-link" to="/academy"><ArrowLeft size={14}/> BACK TO CYBER ACADEMY</Link>
  <div className="eyebrow">CYBER ACADEMY / YOUR STARTING POINT</div>
  <div className="path-finder-hero"><span className="path-finder-icon"><Route size={22}/></span><div><h1>Find your way into cybersecurity.</h1><p className="section-description">Answer three quick questions. We'll connect a free Academy course sequence to a guided practice room and recommended CTF challenges.</p></div></div>
  <div className="path-finder-progress" aria-label={`Step ${Math.min(step,3)} of 3`}><div><span>YOUR LEARNING PLAN</span><strong>{step===4?"READY":`STEP ${step} OF 3`}</strong></div><div className="path-finder-track"><i style={{width:`${step===4?100:step/3*100}%`}}/></div></div>
  {step===1&&<article className="path-question"><span className="eyebrow">01 / EXPERIENCE</span><h2>Where are you starting from?</h2><p>There is no wrong answer. This only helps us choose a comfortable starting point.</p><div className="path-choice-grid">{experienceOptions.map(option=><button type="button" key={option.id} className={experience===option.id?"path-choice selected":"path-choice"} onClick={()=>setExperience(option.id)} aria-pressed={experience===option.id}><span className="path-choice-check">{experience===option.id?<CheckCircle2 size={17}/>:<span/>}</span><strong>{option.title}</strong><small>{option.description}</small></button>)}</div></article>}
  {step===2&&<article className="path-question"><span className="eyebrow">02 / YOUR INTEREST</span><h2>What would you most like to learn?</h2><p>You can explore other subjects later. Pick the area that sounds most interesting today.</p><div className="path-goal-grid">{learningGoals.map(option=><button type="button" key={option.id} className={goal===option.id?"path-goal selected":"path-goal"} onClick={()=>setGoal(option.id)} aria-pressed={goal===option.id}><span>{option.id==="defense"?"DEFENSE":option.id==="web"?"WEB & API":option.id==="offensive"?"ETHICAL TESTING":option.id==="investigation"?"INVESTIGATION":"ENGINEERING"}</span><strong>{option.title}</strong><small>{option.description}</small></button>)}</div></article>}
  {step===3&&<article className="path-question"><span className="eyebrow">03 / WEEKLY TIME</span><h2>How much time can you set aside?</h2><p>Consistency matters more than speed. You can change your pace whenever you want.</p><div className="path-choice-grid">{timeOptions.map(option=><button type="button" key={option.id} className={weeklyTime===option.id?"path-choice selected":"path-choice"} onClick={()=>setWeeklyTime(option.id)} aria-pressed={weeklyTime===option.id}><span className="path-choice-check">{weeklyTime===option.id?<CheckCircle2 size={17}/>:<span/>}</span><strong>{option.title}</strong><small>{option.description}</small></button>)}</div></article>}
  {step===4&&<article className="path-result">
   <span className="eyebrow">YOUR PERSONAL LEARNING PLAN</span><h2>{plan.title}</h2><p>{plan.summary}</p>
   <div className="path-result-stats"><div><BookOpen size={17}/><strong>{plan.courses.length}</strong><span>COURSES</span></div><div><GraduationCap size={17}/><strong>{plan.totalLessons}</strong><span>LESSONS</span></div><div><Clock3 size={17}/><strong>{plan.estimatedWeeks}</strong><span>ESTIMATED WEEKS</span></div></div>
   <div className="path-result-focus"><Target size={17}/><span>Your chosen area: <strong>{selectedGoal.title}</strong> · {weeklyTime} hours/week</span></div>
   <div className="path-course-list">{plan.courses.map((course,index)=><article className="path-course-card" key={course.id}><span className="path-course-number">{String(index+1).padStart(2,"0")}</span><div><small>{course.level} · {course.lessons.length} LESSONS</small><strong>{course.title}</strong><p>{course.description}</p><Link to={`/academy/courses/${course.id}`}>{index===0?"START THIS COURSE":"VIEW COURSE"} <ArrowRight size={14}/></Link></div></article>)}</div>
   <div className="path-course-progress-summary">
    <div><span className="eyebrow">LEARNING PROGRESS</span><strong>{completedCourseLessons} / {plan.totalLessons} LESSONS</strong></div>
    <div className="course-progress-track"><span style={{width:`${plan.totalLessons?completedCourseLessons/plan.totalLessons*100:0}%`}}/></div>
    <small>{courseSequenceComplete?"All recommended Academy lessons are complete.":"Complete the recommended lessons to finish the learning stage. You can still open the practice room at any time."}</small>
   </div>
   <div className="pathway-bridge">
    <div className="pathway-bridge-heading"><span className="eyebrow">STEP 02 / APPLY WHAT YOU LEARNED</span><span className={practiceComplete?"pathway-state complete":"pathway-state"}>{practiceComplete?"COMPLETED":"PRACTICE"}</span></div>
    <article className="pathway-bridge-card">
     <div className="pathway-bridge-icon"><FlaskConical size={19}/></div>
     <div className="pathway-bridge-copy"><small>{plan.practiceRoom.discipline} · GUIDED INVESTIGATION</small><h3>{plan.practiceRoom.title}</h3><p>{plan.practiceRoom.objective}</p><span>{practiceComplete?"This room has been completed in this browser.":"Use the synthetic evidence and checkpoints to apply your Academy knowledge."}</span></div>
     <Link to={`/labs/missions?mission=${plan.practiceRoom.id}`}>{practiceComplete?"REVISIT ROOM":"START PRACTICE"} <ArrowRight size={14}/></Link>
    </article>
    <div className="pathway-bridge-heading"><span className="eyebrow">STEP 03 / TEST YOUR SKILLS</span><span className={challengeUnlocked?"pathway-state complete":"pathway-state"}>{challengeUnlocked?"UNLOCKED":"LOCKED IN THIS PLAN"}</span></div>
    <p className="pathway-bridge-intro">Your recommended CTF categories are shown below. Complete the recommended Academy lessons and practice room to unlock these shortcuts in this learning plan. The CTF Arena itself remains available from the main navigation.</p>
    <div className="pathway-challenge-grid">{plan.challengeCategories.map(category=>{
     const solvedCount=Math.min(category.publishedChallengeCount,getChallengesForCategory(category.slug).filter(challenge=>progress.solvedChallengeSlugs.includes(challenge.slug)).length);
     return <article className={`pathway-challenge-card ${challengeUnlocked?"ready":"locked"}`} key={category.slug}>
      <div className="pathway-challenge-icon">{challengeUnlocked?<Flag size={18}/>:<LockKeyhole size={18}/>}</div>
      <small>{category.publishedChallengeCount} PUBLISHED CHALLENGES</small>
      <h3>{category.title}</h3>
      <p>{solvedCount} solved · {category.publishedChallengeCount-solvedCount} remaining</p>
      {challengeUnlocked?<Link to={`/ctf/${category.slug}`}>EXPLORE CATEGORY <ArrowRight size={14}/></Link>:<span>Complete the Academy sequence and practice room to unlock this recommended step.</span>}
     </article>;
    })}</div>
    <p className="pathway-progress-note">Practice-room completion is saved in this browser only and does not award XP. Academy lesson and CTF challenge progress follow their existing account-verification rules.</p>
   </div>
   {plan.optionalFoundations.length>0&&<details className="path-optional-foundations"><summary>Optional foundation refreshers ({plan.optionalFoundations.length})</summary><div>{plan.optionalFoundations.map(course=><Link key={course.id} to={`/academy/courses/${course.id}`}>{course.title}<ArrowRight size={13}/></Link>)}</div></details>}
   <p className="path-estimate-note"><Timer size={14}/> Time estimate is based on published lesson durations only. It excludes extra reading, practice, breaks and revision; your actual pace may differ.</p>
   <button type="button" className="text-button path-restart" onClick={()=>setStep(1)}>CHANGE MY ANSWERS</button>
  </article>}
  <div className="path-finder-actions">{step>1&&step<4&&<button type="button" className="secondary-button" onClick={()=>setStep((step-1) as Step)}>BACK</button>}{step<4&&<button type="button" className="primary-button" disabled={!canContinue} onClick={()=>setStep((step+1) as Step)}>{step===3?"BUILD MY LEARNING PLAN":"CONTINUE"} <ArrowRight size={15}/></button>}{step===4&&<Link className="secondary-button" to="/academy"><ShieldCheck size={14}/> EXPLORE ALL COURSES</Link>}</div>
 </section>;
}
