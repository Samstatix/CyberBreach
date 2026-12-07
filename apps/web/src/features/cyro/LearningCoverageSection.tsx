import { ArrowUpRight, BookOpen, CheckCircle2, Circle, Map } from "lucide-react";
import { Link } from "react-router-dom";
import { buildLearningCoverageMap } from "./learningCoverage";

type Props = { completedLessonIds: string[] };

export default function LearningCoverageSection({ completedLessonIds }: Props) {
  const coverage = buildLearningCoverageMap(completedLessonIds);

  return (
    <section className="learning-coverage-panel" aria-labelledby="learning-coverage-title">
      <div className="adaptive-panel-heading">
        <div><span className="eyebrow"><Map size={13}/> 03 / YOUR LEARNING COVERAGE</span><h2 id="learning-coverage-title">See what you have explored.</h2></div>
        <span className="adaptive-account-state">ACTIVITY MAP</span>
      </div>
      <p className="adaptive-plan-summary">This map shows which Academy lessons have been recorded as completed across the full curriculum, not just your selected learning path. It measures recorded activity, not skill or mastery.</p>
      <div className="learning-coverage-stats">
        <div><strong>{coverage.completedLessons}/{coverage.totalLessons}</strong><span>LESSONS RECORDED</span></div>
        <div><strong>{coverage.completedCourses}/{coverage.totalCourses}</strong><span>COURSES COMPLETED</span></div>
        <div><strong>{coverage.percentage}%</strong><span>CURRICULUM COVERAGE</span></div>
      </div>
      <div className="learning-coverage-tracks">
        {coverage.tracks.map((track) => <article className="learning-coverage-track" key={track.id}>
          <div className="learning-coverage-track-heading">
            <div><strong>{track.title}</strong><p>{track.description}</p></div>
            <span>{track.completedLessons}/{track.totalLessons} · {track.percentage}%</span>
          </div>
          <div className="learning-coverage-bar"><span style={{ width: track.percentage + "%" }}/></div>
          <div className="learning-coverage-courses">
            {track.courses.map((course) => <Link to={"/academy/courses/" + course.courseId} key={course.courseId} className="learning-coverage-course">
              <span className={"learning-coverage-status" + (course.status === "completed" ? " complete" : "")}>{course.status === "completed" ? <CheckCircle2 size={14}/> : <Circle size={14}/>}</span>
              <span className="learning-coverage-course-copy"><strong>{course.title}</strong><small>{course.completedLessons} of {course.totalLessons} lessons · {course.status === "completed" ? "Completed" : course.status === "in-progress" ? "In progress" : "Not started"}</small></span>
              <ArrowUpRight size={13}/>
            </Link>)}
          </div>
        </article>)}
      </div>
      <p className="adaptive-plan-footnote"><BookOpen size={13}/> Course completion means all recorded lesson checks in that course are complete. It does not certify professional competence or guarantee mastery.</p>
    </section>
  );
}
