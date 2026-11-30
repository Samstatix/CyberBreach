import { academyCourses, findCourse, type AcademyCourse } from "./academyContent";

export type LearningExperience = "new" | "some" | "experienced";
export type LearningGoal = "defense" | "web" | "offensive" | "investigation" | "engineering";
export type WeeklyTime = "2" | "4" | "7";

export const learningGoals: Array<{id:LearningGoal;title:string;description:string}> = [
 {id:"defense",title:"Defend systems",description:"Understand alerts, investigate incidents and help organizations stay secure."},
 {id:"web",title:"Secure websites and APIs",description:"Learn how web applications work and how to find and fix common weaknesses."},
 {id:"offensive",title:"Ethical security testing",description:"Learn structured, authorized assessment methods and how to report findings responsibly."},
 {id:"investigation",title:"Investigate digital evidence",description:"Explore forensics, OSINT, threat research and evidence-based investigations."},
 {id:"engineering",title:"Build security engineering skills",description:"Develop technical foundations for automation, reverse engineering and emerging security."},
];

const foundationIds=["cybersecurity-fundamentals","networking-essentials","linux-foundations"];
const goalCourseIds:Record<LearningGoal,string[]> = {
 defense:["digital-forensics-foundations","malware-threat-intelligence","soc-siem-operations","purple-team-operations","professional-capstone"],
 web:["web-security-foundations","professional-bug-bounty","purple-team-operations","professional-capstone"],
 offensive:["web-security-foundations","reverse-engineering-foundations","binary-exploitation-foundations","professional-bug-bounty","professional-capstone"],
 investigation:["osint-foundations","digital-forensics-foundations","malware-threat-intelligence","professional-capstone"],
 engineering:["cryptography-foundations","reverse-engineering-foundations","binary-exploitation-foundations","reverse-engineering-research","ai-security-foundations","professional-capstone"],
};

export type RecommendedLearningPlan = {
 title:string;
 summary:string;
 courses:AcademyCourse[];
 optionalFoundations:AcademyCourse[];
 totalLessons:number;
 totalMinutes:number;
 estimatedWeeks:number;
};

function resolveCourses(ids:string[]):AcademyCourse[]{
 return ids.map(id=>findCourse(id)).filter((course):course is AcademyCourse=>Boolean(course));
}

export function buildLearningPlan(goal:LearningGoal,experience:LearningExperience,weeklyTime:WeeklyTime):RecommendedLearningPlan{
 const ids=experience==="new"?[...foundationIds,...goalCourseIds[goal]]:goalCourseIds[goal];
 const courses=resolveCourses(ids);
 const optionalFoundations=experience==="new"?[]:resolveCourses(foundationIds.filter(id=>!ids.includes(id)));
 const totalLessons=courses.reduce((sum,course)=>sum+course.lessons.length,0);
 const totalMinutes=courses.reduce((sum,course)=>sum+course.lessons.reduce((lessonSum,lesson)=>lessonSum+(Number.parseInt(lesson.duration,10)||10),0),0);
 const weeklyMinutes=Number(weeklyTime)*60;
 const estimatedWeeks=Math.max(1,Math.ceil(totalMinutes/weeklyMinutes));
 const goalTitle=learningGoals.find(item=>item.id===goal)?.title??"Cybersecurity";
 const title=experience==="new"?"Your beginner-to-specialist learning path":`Your ${goalTitle.toLowerCase()} learning path`;
 const summary=experience==="new"
  ?"Start with the core ideas, networking and Linux. Then move into the specialist area you chose. No previous technical experience is expected."
  :experience==="some"
   ?"Build on what you already know, then follow a focused sequence for your chosen area. Revisit the optional foundations if a topic feels unfamiliar."
   :"Move into the specialist sequence. Use the optional foundation courses to refresh any areas where you want more confidence.";
 return {title,summary,courses,optionalFoundations,totalLessons,totalMinutes,estimatedWeeks};
}

export function getLearningCourseCount():number{return academyCourses.length;}
